## 2024-05-22 - Command Injection in Git Utils
**Vulnerability:** Found usages of `child_process.exec` in `src/utils/git.ts` where user input (commit hash or search query) was concatenated directly into the shell command string. This allows for Command Injection if the input contains shell metacharacters.
**Learning:** Using `exec` spawns a shell, making it inherently risky when handling dynamic input. Even with some sanitization, it's hard to be 100% safe.
**Prevention:** Always use `execFile` or `spawn` which execute the binary directly and accept arguments as an array. This bypasses the shell and prevents the arguments from being interpreted as commands.
