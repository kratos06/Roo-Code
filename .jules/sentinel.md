## 2024-03-24 - [Command Injection via git exec]
**Vulnerability:** Command injection vulnerability in `src/utils/git.ts`. The `exec` function was used with string concatenation to build git commands, allowing malicious input (e.g., in a git log search query or commit hash) to execute arbitrary shell commands.
**Learning:** Using `exec` invokes a shell, making the application susceptible to shell injection characters. Even seemingly harmless git commands can be vectors if arguments aren't properly sanitized or separated.
**Prevention:** Use `execFile` or `spawn` with an array of arguments instead of `exec`. This bypasses the shell and treats arguments as raw strings, preventing command injection.
