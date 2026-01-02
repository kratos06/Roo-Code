import type { McpHub as McpHubType } from "../McpHub"
import type { ClineProvider } from "../../../core/webview/ClineProvider"
import type { ExtensionContext, Uri } from "vscode"
import { McpHub } from "../McpHub"
import fs from "fs/promises"
import { vi } from "vitest"
import * as vscode from "vscode"

const mocks = vi.hoisted(() => ({
	isTrusted: { value: true }
}))

// Mock fs/promises before importing anything that uses it
vi.mock("fs/promises", () => ({
	default: {
		access: vi.fn().mockResolvedValue(undefined),
		writeFile: vi.fn().mockResolvedValue(undefined),
		readFile: vi.fn().mockResolvedValue("{}"),
		unlink: vi.fn().mockResolvedValue(undefined),
		rename: vi.fn().mockResolvedValue(undefined),
		lstat: vi.fn().mockImplementation(() =>
			Promise.resolve({
				isDirectory: () => true,
			}),
		),
		mkdir: vi.fn().mockResolvedValue(undefined),
	},
	access: vi.fn().mockResolvedValue(undefined),
	writeFile: vi.fn().mockResolvedValue(undefined),
	readFile: vi.fn().mockResolvedValue("{}"),
	unlink: vi.fn().mockResolvedValue(undefined),
	rename: vi.fn().mockResolvedValue(undefined),
	lstat: vi.fn().mockImplementation(() =>
		Promise.resolve({
			isDirectory: () => true,
		}),
	),
	mkdir: vi.fn().mockResolvedValue(undefined),
}))

// Mock safeWriteJson
vi.mock("../../../utils/safeWriteJson", () => ({
	safeWriteJson: vi.fn(async (filePath, data) => {
		return fs.writeFile(filePath, JSON.stringify(data), "utf8")
	}),
}))

vi.mock("vscode", () => ({
	workspace: {
		createFileSystemWatcher: vi.fn().mockReturnValue({
			onDidChange: vi.fn(),
			onDidCreate: vi.fn(),
			onDidDelete: vi.fn(),
			dispose: vi.fn(),
		}),
		onDidSaveTextDocument: vi.fn(),
		onDidChangeWorkspaceFolders: vi.fn(),
		workspaceFolders: [
			{
				uri: { fsPath: "/mock/workspace" },
				name: "mock-workspace",
				index: 0,
			},
		],
		get isTrusted() { return mocks.isTrusted.value },
		onDidGrantWorkspaceTrust: vi.fn(),
	},
	window: {
		showErrorMessage: vi.fn(),
		showInformationMessage: vi.fn(),
		showWarningMessage: vi.fn(),
		createTextEditorDecorationType: vi.fn().mockReturnValue({
			dispose: vi.fn(),
		}),
	},
	Disposable: {
		from: vi.fn(),
	},
	Uri: {
		file: vi.fn().mockImplementation((path) => ({ fsPath: path })),
	},
	RelativePattern: vi.fn(),
}))

vi.mock("fs/promises")
vi.mock("../../../core/webview/ClineProvider")

vi.mock("@modelcontextprotocol/sdk/client/stdio.js", () => ({
	StdioClientTransport: vi.fn(),
	getDefaultEnvironment: vi.fn().mockReturnValue({ PATH: "/usr/bin" }),
}))

vi.mock("@modelcontextprotocol/sdk/client/index.js", () => ({
	Client: vi.fn(),
}))

describe("McpHub Workspace Trust", () => {
	let mcpHub: McpHubType
	let mockProvider: Partial<ClineProvider>
	const originalConsoleError = console.error

	beforeEach(() => {
		vi.clearAllMocks()
		// console.error = vi.fn() // Enable console.error for debugging
		mocks.isTrusted.value = true // Reset trust to true

		const mockUri: Uri = {
			scheme: "file",
			authority: "",
			path: "/test/path",
			query: "",
			fragment: "",
			fsPath: "/test/path",
			with: vi.fn(),
			toJSON: vi.fn(),
		}

		mockProvider = {
			ensureSettingsDirectoryExists: vi.fn().mockResolvedValue("/mock/settings/path"),
			ensureMcpServersDirectoryExists: vi.fn().mockResolvedValue("/mock/settings/path"),
			postMessageToWebview: vi.fn(),
			context: {
				subscriptions: [],
				workspaceState: {} as any,
				globalState: {} as any,
				secrets: {} as any,
				extensionUri: mockUri,
				extensionPath: "/test/path",
				storagePath: "/test/storage",
				globalStoragePath: "/test/global-storage",
				environmentVariableCollection: {} as any,
				extension: {
					id: "test-extension",
					extensionUri: mockUri,
					extensionPath: "/test/path",
					extensionKind: 1,
					isActive: true,
					packageJSON: {
						version: "1.0.0",
					},
					activate: vi.fn(),
					exports: undefined,
				} as any,
				asAbsolutePath: (path: string) => path,
				storageUri: mockUri,
				globalStorageUri: mockUri,
				logUri: mockUri,
				extensionMode: 1,
				logPath: "/test/path",
				languageModelAccessInformation: {} as any,
			} as ExtensionContext,
		}

		vi.mocked(fs.readFile).mockResolvedValue(JSON.stringify({ mcpServers: {} }))
	})

	afterEach(() => {
		console.error = originalConsoleError
	})

	it("should NOT access project mcp config if workspace is NOT trusted", async () => {
		// Set workspace as not trusted
		mocks.isTrusted.value = false

		mcpHub = new McpHub(mockProvider as ClineProvider)

		// Wait for initialization promises to settle
		await new Promise((resolve) => setTimeout(resolve, 100))

		// Check if fs.access was called for the project path
		const accessCalls = vi.mocked(fs.access).mock.calls
		const projectPathAccess = accessCalls.find(call =>
			(call[0] as string).includes(".roo") && (call[0] as string).includes("mcp.json")
		)

		expect(projectPathAccess).toBeUndefined()
	})

	it("should access project mcp config when trust is granted", async () => {
		// Start untrusted
		mocks.isTrusted.value = false

		// Capture the trust listener
		let trustHandler: () => Promise<void>
		;(vscode.workspace.onDidGrantWorkspaceTrust as any).mockImplementation((handler: any) => {
			trustHandler = handler
			return { dispose: vi.fn() }
		})

		mcpHub = new McpHub(mockProvider as ClineProvider)
		await new Promise((resolve) => setTimeout(resolve, 100))

		// Initially no access
		let accessCalls = vi.mocked(fs.access).mock.calls
		let projectPathAccess = accessCalls.find(call =>
			(call[0] as string).includes(".roo") && (call[0] as string).includes("mcp.json")
		)
		expect(projectPathAccess).toBeUndefined()

		// Grant trust
		mocks.isTrusted.value = true
		if (trustHandler!) {
			await trustHandler()
		}

		// Now should have accessed
		accessCalls = vi.mocked(fs.access).mock.calls
		projectPathAccess = accessCalls.find(call =>
			(call[0] as string).includes(".roo") && (call[0] as string).includes("mcp.json")
		)
		expect(projectPathAccess).toBeDefined()
	})
})
