## 2025-01-20 - Command Injection in Git Utilities
**Vulnerability:** Command injection was possible in `src/utils/git.ts` because `child_process.exec` was used to run git commands with user-controlled input (specifically the `query` parameter in `searchCommits`). This allowed an attacker to inject arbitrary shell commands by crafting a malicious input string.

**Learning:** `child_process.exec` spawns a shell (/bin/sh on Unix), which interprets the command string. If any part of that string is user-controlled and not properly escaped, it can lead to command injection. `child_process.execFile` avoids this by executing the file directly without a shell, treating arguments as data.

**Prevention:** Always use `execFile` (or `spawn`) instead of `exec` when dealing with external commands that involve user input. Pass arguments as an array of strings, which ensures they are treated as arguments and not executable code. If `exec` must be used, rigorous sanitization is required, but avoiding it is safer.
