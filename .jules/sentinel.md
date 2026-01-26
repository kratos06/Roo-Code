## 2025-02-28 - Command Injection in Git Utils
**Vulnerability:** `child_process.exec` was used to execute git commands with string concatenation, allowing potential command injection via `query` (searchCommits) or `hash` arguments.
**Learning:** `promisify(exec)` encourages string command construction. Switching to `execFile` prevents shell interpretation but requires careful argument handling (e.g., arguments like `--format=""` must be passed as `"--format="` to avoid literal quotes being passed to the executable).
**Prevention:** Use `execFile` with array arguments for all subprocess executions. Avoid `exec` entirely.
