## 2025-02-12 - Command Injection in Git Utilities

**Vulnerability:**
The `src/utils/git.ts` module was using `child_process.exec` with string interpolation to execute Git commands. This allowed for command injection if user inputs (like search queries) contained shell metacharacters.

**Learning:**
The codebase relied on `exec` for convenience in string construction, but failed to sanitize inputs properly. Specifically, `searchCommits` passed user-provided search queries directly into the shell command string.

**Prevention:**
Always use `child_process.execFile` or `child_process.spawn` with an array of arguments. This bypasses the shell and prevents argument injection. I refactored `git.ts` to use `execFile` and updated the unit tests to mock and verify array-based arguments.
