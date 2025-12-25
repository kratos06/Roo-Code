## 2024-03-24 - [Command Injection in Git Utility]
**Vulnerability:** Found `exec` usage in `src/utils/git.ts` injecting user input directly into shell commands (e.g., `git log ... --grep="${query}"`). This allowed command injection via malicious input containing shell metacharacters.
**Learning:** `child_process.exec` spawns a shell, making it inherently risky with untrusted input. Even seemingly safe commands can be exploited if arguments are not strictly validated.
**Prevention:** Use `child_process.execFile` (or `execa` with `{ shell: false }`) and pass arguments as an array. This avoids shell interpretation of the arguments.
