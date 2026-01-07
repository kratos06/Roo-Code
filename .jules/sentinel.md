## 2025-01-07 - Argument Injection in Ripgrep

**Vulnerability:** Argument Injection in `ripgrep` execution via `child_process.spawn`.
**Learning:** When invoking CLI tools like `ripgrep`, user-supplied directory paths can be misinterpreted as flags if they start with a hyphen (e.g., `-folder`).
**Prevention:** Always use the `--` separator before positional arguments (like directory paths) when spawning child processes for CLI tools.
```typescript
// BAD
const args = ["-e", regex, directoryPath]

// GOOD
const args = ["-e", regex, "--", directoryPath]
```
