## 2025-03-08 - Command Injection in Git Utilities
**Vulnerability:** Found use of `child_process.exec` with string interpolation in `src/utils/git.ts`. This allowed potential command injection if user-controlled input (like search queries) contained shell metacharacters.
**Learning:** Utilities wrapping CLI tools like `git` are prime targets for injection attacks if they construct command strings manually.
**Prevention:** Always use `execFile` or `spawn` with argument arrays. This passes arguments directly to the process, bypassing the shell and neutralizing shell metacharacters.
