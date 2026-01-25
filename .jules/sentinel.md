## 2024-05-22 - [Critical] Command Injection in Git Utilities

**Vulnerability:** Found multiple instances of Command Injection in `src/utils/git.ts` where user input (search queries, commit hashes) was interpolated directly into shell commands using `child_process.exec`.

**Learning:** Using `exec` with template literals creates a shell injection vector because the shell interprets the entire string. Even simple inputs like search queries can be manipulated to execute arbitrary code.

**Prevention:** Always use `child_process.execFile` (or `spawn`) with an array of arguments. This bypasses the shell and treats all input strictly as arguments.
