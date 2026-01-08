## 2025-01-29 - [Command Argument Injection Prevention]
**Vulnerability:** Found instances where `ripgrep` was invoked with directory paths as the last argument without the `--` separator.
**Learning:** If a directory path starts with a hyphen (e.g., `-data`), command-line tools like `ripgrep` might interpret it as a flag rather than a positional argument, potentially leading to argument injection or unexpected behavior.
**Prevention:** Always use `--` to signal the end of options when invoking command-line tools, ensuring that subsequent arguments are treated as positional arguments (filenames/paths), regardless of whether they start with a hyphen.
