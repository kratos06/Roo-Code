## 2026-02-01 - Command Injection in Git Utilities

**Vulnerability:** `src/utils/git.ts` used `child_process.exec` to run git commands with user-controlled input (search query, commit hash) concatenated directly into the shell string. This allowed command injection via payloads like `"; malicious_cmd; "`.

**Learning:** The codebase relied on `promisify(exec)` which spawns a shell. While convenient for simple commands, it's dangerous when inputs are dynamic. The assumption was likely that inputs were safe or that `git` commands were simple enough.

**Prevention:** Always use `execFile` (or `spawn`) which takes arguments as an array and bypasses the shell. This treats arguments as data, not code. Specifically for git, ensure arguments like `--grep` are correctly formatted for `execFile` (e.g. `"--grep=" + query` or as separate args depending on git version/behavior, but `execFile` handles the array element as a single argument).
