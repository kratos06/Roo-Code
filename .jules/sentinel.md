## 2025-02-12 - Git Command Injection via Search Query
**Vulnerability:** Command Injection in `src/utils/git.ts`. User input from `webviewMessageHandler` (e.g., `searchCommits` query) was interpolated directly into a shell command string executed via `child_process.exec`.
**Learning:** `exec` spawns a shell, making it vulnerable to shell metacharacters in arguments. Even with some validation (which was missing for the grep search), shell injection is hard to prevent with string concatenation.
**Prevention:** Use `child_process.execFile` (or `spawn`) which executes the binary directly without a shell. Pass arguments as an array to ensure they are treated as data, not code.
