## 2026-01-28 - Command Injection via Child Process Exec
**Vulnerability:** Command Injection risk in `child_process.exec`.
**Learning:** Using `exec` allows shell meta-characters to be interpreted, enabling attackers to execute arbitrary commands if user input is not properly sanitized.
**Prevention:** Use `execFile` with an array of arguments instead of `exec` with a string command. This avoids spawning a shell and treats arguments as data, preventing injection.
