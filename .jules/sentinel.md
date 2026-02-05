## 2025-02-19 - Command Injection in Git Operations
**Vulnerability:** `src/utils/git.ts` was using `child_process.exec` to run git commands, interpolating user input (search queries, hashes) directly into the shell command string. This allowed for command injection via crafted inputs containing shell metacharacters (e.g. `;`, `|`).
**Learning:** Using `exec` invokes a shell, making string interpolation dangerous. Even innocuous-looking arguments like search queries can become vectors for RCE if not properly sanitized or quoted.
**Prevention:** Always use `child_process.execFile` (or `spawn`) which takes the command and an array of arguments. This passes arguments directly to the process without invoking a shell, neutralizing shell metacharacters.
