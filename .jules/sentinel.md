# Sentinel's Journal

## 2024-05-24 - [Command Injection via shell execution]
**Vulnerability:** Use of `child_process.exec` with unsanitized user input allows command injection.
**Learning:** Even internal tools can be vulnerable if they pass user input to a shell.
**Prevention:** Use `child_process.execFile` with array arguments to avoid shell interpretation.
