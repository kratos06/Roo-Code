## 2025-05-15 - [Critical] Command Injection in Git Utilities
**Vulnerability:** Found `child_process.exec` being used in `src/utils/git.ts` with user-controlled input (search query) directly concatenated into the command string. This allows for command injection if a user inputs a malicious search query.
**Learning:** Using `exec` with shell interpolation is inherently dangerous, especially when arguments are not rigorously sanitized. Even with "internal" tools, if the input comes from a webview or user prompt, it must be treated as untrusted.
**Prevention:** Always use `execFile` (or `spawn`) with an array of arguments instead of `exec`. This prevents the shell from interpreting the arguments as commands.
