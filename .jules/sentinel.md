## 2025-02-12 - Command Injection in Git Utils
**Vulnerability:** Found `child_process.exec` usage in `src/utils/git.ts` where user input (search query) was interpolated directly into shell commands. This allowed potential command injection via crafted inputs.
**Learning:** `exec` spawns a shell and is dangerous with user input. Even seemingly safe inputs can be risky if validation fails.
**Prevention:** Always use `execFile` (or `spawn`) with array arguments for executing external binaries. This bypasses the shell and prevents injection.
