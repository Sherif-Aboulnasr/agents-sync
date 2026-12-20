#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import {pathToFileURL} from 'node:url';

const skip = new Set(['.git', '.hg', '.svn', '.venv', '.next', '.build', 'node_modules', 'vendor', 'dist', 'build', 'worktrees']);
const rules = 'AGENTS.md', link = 'CLAUDE.md';

function stat(file) {
  return fs.lstatSync(file, {throwIfNoEntry:false});
}

// No overwrite, even when a second process creates the link during the scan.
export function scan(root, apply=false) {
  if (!stat(root)?.isDirectory()) throw Error('Choose a directory, not a symlink');
  root = fs.realpathSync(root);
  if (root === path.parse(root).root) throw Error('Choose a project, not the filesystem root');
  const report = [];
  function walk(dir) {
    const names = fs.readdirSync(dir, {withFileTypes:true});
    if (dir !== root && names.some(x => x.name === '.git')) return;
    const source = path.join(dir,rules), target = path.join(dir,link);
    const a = stat(source), c = stat(target);
    if (a || c) {
      let state;
      if (!a?.isFile()) state = 'missing or unsafe source';
      else if (!c) {
        if (apply) fs.symlinkSync(rules,target);
        state = apply ? 'created' : 'missing link';
      } else if (c.isSymbolicLink() && [rules,'./'+rules].includes(fs.readlinkSync(target))) state = 'ok';
      else state = 'conflict';
      report.push({directory:path.relative(root,dir)||'.', state});
    }
    for (const item of names) {
      if (item.isDirectory() && !skip.has(item.name)) walk(path.join(dir,item.name));
    }
  }
  walk(root);
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(fs.realpathSync(process.argv[1])).href) {
  const [mode='check', root='.', ...rest] = process.argv.slice(2);
  try {
    if (!['check','fix'].includes(mode) || rest.length) throw Error('Usage: node agents-sync.mjs check|fix [project]');
    const report = scan(root,mode==='fix');
    console.log(JSON.stringify(report,null,2));
    if (report.some(r=>!['ok','created'].includes(r.state))) process.exitCode=1;
  } catch (error) { console.error(error.message); process.exitCode=2; }
}
