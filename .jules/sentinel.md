## 2024-03-24 - Command Injection in Git Utilities
**Vulnerability:** The `src/utils/git.ts` file was using `child_process.exec` to execute Git commands, constructing command strings via concatenation (e.g., `git log ... --grep="${query}"`). This allowed for command injection if the input contained shell metacharacters.
**Learning:** Even internal utilities that wrap CLI tools must assume inputs are untrusted. String concatenation for shell commands is inherently risky.
**Prevention:** Always use `child_process.execFile` or `spawn` with arguments passed as an array. This bypasses the shell and treats arguments as data, not code.
