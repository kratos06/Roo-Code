## 2024-05-22 - Command Injection in Git Utils
**Vulnerability:** Found unsanitized user input interpolation in `child_process.exec` calls within `src/utils/git.ts`, specifically in the `searchCommits` function. This allowed arbitrary shell command execution if the search query contained shell metacharacters.
**Learning:** Even simple git commands can be dangerous if constructed via string concatenation. Replacing `exec` with `execFile` neutralizes this class of vulnerability by treating arguments as data rather than code.
**Prevention:** Always use `execFile` or `spawn` with array arguments for external commands. Avoid `exec` unless shell features (pipes, redirects) are strictly necessary, and in those cases, rigorously sanitize inputs.
