## 2026-01-18 - Command Injection in Git Utilities
**Vulnerability:** The `src/utils/git.ts` file used `child_process.exec` with string interpolation to execute git commands. User inputs (like search queries) were passed directly to the shell, allowing for potential command injection.
**Learning:** Even when wrapping shell commands in helper functions, using `exec` exposes the application to shell injection risks.
**Prevention:** Always use `child_process.execFile` or `spawn` which pass arguments as an array and do not spawn a shell, effectively neutralizing command injection via shell metacharacters.
