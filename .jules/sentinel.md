## 2025-02-18 - Command Injection in Git Utilities
**Vulnerability:** Found `child_process.exec` being used with unsanitized user input in `src/utils/git.ts`, specifically in `searchCommits` and `getCommitInfo`. This allowed for potential command injection via crafted search queries or commit hashes.
**Learning:** `exec` spawns a shell and interpolates arguments into the command string, which is inherently risky when dealing with user input. Even with some sanitization, shell injection is hard to prevent completely.
**Prevention:** Always use `child_process.execFile` (or `spawn`) with the `args` array for executing binaries. This bypasses the shell and treats arguments as data, preventing injection.
