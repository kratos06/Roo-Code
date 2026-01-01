## 2024-05-23 - Command Injection Mitigation
**Vulnerability:** Usage of `child_process.exec` with unsanitized user input in `searchCommits` allowed for potential command injection.
**Learning:** Even simple command interpolations like `git log --grep="${query}"` are dangerous if `query` is user-controlled.
**Prevention:** Always use `child_process.execFile` or `spawn` with arguments passed as an array to avoid shell interpretation.
