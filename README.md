# Agents Sync

![Codex reads AGENTS.md. Claude Code follows a relative CLAUDE.md link to the same file.](docs/overview.svg)

Keep instructions for Claude Code and Codex in one file. Each directory owns an `AGENTS.md` and a relative `CLAUDE.md` link to it. A nested package can have its own rules.

## See the proposed changes

Run from this checkout with Node.js 22+ on a filesystem that supports symbolic links.

```sh
demo=$(mktemp -d)
echo 'Run tests before delivery.' > "$demo/AGENTS.md"
node agents-sync.mjs check "$demo"
node agents-sync.mjs fix "$demo"
node agents-sync.mjs check "$demo"
```

The first check exits 1 and reports `missing link`. The fix adds `CLAUDE.md → AGENTS.md`. The next check exits 0. With no directory argument the scan starts in the current folder.

| Result | Action |
| --- | --- |
| ok | The relative link resolves to the local rule file. |
| missing link | Review the proposed folder before running fix. |
| conflict | An existing file or a different link needs manual review. |
| missing or unsafe source | Provide a regular AGENTS.md in that folder. |

## Boundaries

The portable version creates missing links only. It leaves existing files, Git history, home-directory settings and hooks alone. It skips nested Git repositories, symlinked subdirectories, worktree containers and common dependency and build folders. Run it separately in each checkout you want to manage.

Use a trusted, quiet checkout. Read existing instructions first. A link makes their contents visible to another tool. Review changes with Git before committing. Exit 2 signals an operational error. Earlier link creations may have succeeded.

## Test

`node test.mjs` covers a read-only check, safe repair, repeated runs, a conflicting source and a symlink loop.
