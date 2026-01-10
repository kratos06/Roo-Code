## 2024-03-29 - [Untrusted Workspaces and Auto-Loaded Configurations]
**Vulnerability:** The `McpHub` service automatically loaded and executed Model Context Protocol (MCP) servers defined in `.roo/mcp.json` from the workspace. This could lead to Remote Code Execution (RCE) if a user opens a malicious repository containing a crafted `.roo/mcp.json` file, as the defined servers (often local commands) would be started immediately.

**Learning:** VS Code extensions that load configuration or execute commands based on workspace files MUST check `vscode.workspace.isTrusted`. This concept of "Workspace Trust" is central to VS Code's security model. Skipping this check allows untrusted code to run with the privileges of the VS Code process.

**Prevention:**
1.  Always verify `vscode.workspace.isTrusted` before reading workspace-specific configuration files or executing workspace-defined commands.
2.  Use the `vscode.workspace.onDidGrantWorkspaceTrust` event to retry operations if the user subsequently trusts the workspace.
3.  When testing, ensure that `vscode.workspace.isTrusted` is mocked correctly to verify both trusted and untrusted scenarios.
