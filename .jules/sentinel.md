## 2024-05-23 - Command Injection in Git Utils
**Vulnerability:** Found a Command Injection vulnerability in `src/utils/git.ts`. The `searchCommits` function interpolated user input (`query`) directly into a shell command string executed by `child_process.exec`. A malicious query like `"; rm -rf /; "` could execute arbitrary commands.
**Learning:** `child_process.exec` spawns a shell, making it susceptible to command injection if input is not sanitized. Even if input seems safe (like a search query), it must be treated as untrusted.
**Prevention:** Use `child_process.execFile` or `child_process.spawn` which take arguments as an array and do not spawn a shell by default. This ensures arguments are passed directly to the process and not interpreted by a shell.
