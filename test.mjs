import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import {scan} from './agents-sync.mjs';
const root = fs.mkdtempSync(path.join(os.tmpdir(),'rules-'));
try {
  for (const name of ['','src','nested','node_modules']) {
    fs.mkdirSync(path.join(root,name),{recursive:true});
    fs.writeFileSync(path.join(root,name,'AGENTS.md'),'sample');
  }
  fs.mkdirSync(path.join(root,'nested','.git'));
  fs.symlinkSync('.',path.join(root,'loop'));
  const existing = path.join(root,'src','CLAUDE.md');
  fs.writeFileSync(existing,'keep me');
  assert.deepEqual(scan(root).map(x=>x.state),['missing link','conflict']);
  assert.equal(scan(root,true)[0].state,'created');
  assert.equal(fs.readlinkSync(path.join(root,'CLAUDE.md')),'AGENTS.md');
  assert.equal(scan(root,true)[0].state,'ok');
  assert.equal(fs.readFileSync(existing,'utf8'),'keep me');
  assert.throws(()=>scan(path.join(root,'loop'),true));
  console.log('Dry run, boundaries, conflicts and repeat repair passed');
} finally { fs.rmSync(root,{recursive:true}); }
