# Sentinel's Journal

## 2025-02-23 - Command Injection in Git Utilities
**Vulnerability:** The `searchCommits` function in `src/utils/git.ts` was using `child_process.exec` with unsanitized user input (`query`) interpolated directly into the command string. This allowed for arbitrary command execution via crafted inputs containing shell metacharacters.
**Learning:** Even internal utility functions can be exposed to user input (e.g., via webviews). Using `exec` with string interpolation is almost always unsafe when any part of the string comes from an external source.
**Prevention:** Always use `execFile` or `spawn` with an array of arguments. This bypasses the shell and prevents command injection. When migrating to `execFile`, remember to remove shell-specific quoting from arguments (e.g., `"--format=%H"` instead of `"--format=\"%H\""`).
