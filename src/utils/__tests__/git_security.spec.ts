import { ExecException } from "child_process"
import { searchCommits } from "../git"

// Mock child_process.execFile
vitest.mock("child_process", () => ({
	execFile: vitest.fn(),
}))

// Mock fs.promises
vitest.mock("fs", () => ({
	promises: {
		access: vitest.fn(),
		readFile: vitest.fn(),
	},
}))

// Create a mock for vscode
const mockWorkspaceFolders = vitest.fn()
vitest.mock("vscode", () => ({
	workspace: {
		get workspaceFolders() {
			return mockWorkspaceFolders()
		},
	},
}))

// Mock util.promisify to return our own mock function
vitest.mock("util", () => ({
	promisify: vitest.fn((fn: any) => {
		return async (...args: any[]) => {
			return new Promise((resolve, reject) => {
				const callback = (error: ExecException | null, result?: { stdout: string; stderr: string }) => {
					if (error) {
						reject(error)
					} else {
						resolve(result!)
					}
				}
				fn(...args, callback)
			})
		}
	}),
}))

import { execFile } from "child_process"

describe("git security", () => {
	const cwd = "/test/path"

	beforeEach(() => {
		vitest.clearAllMocks()
	})

	it("prevents command injection by using execFile with array arguments", async () => {
		const maliciousQuery = 'test"; echo "pwned'

		// Setup mocks
		vitest.mocked(execFile).mockImplementation((command: string, args: any, options: any, callback: any) => {
			if (typeof args === 'function') { callback = args; args = []; }
			if (typeof options === 'function') { callback = options; options = {}; }

			if (command === "git" && args[0] === "--version") {
				callback(null, { stdout: "git version 2.39.2", stderr: "" })
			} else if (command === "git" && args[0] === "rev-parse") {
				callback(null, { stdout: ".git", stderr: "" })
			} else {
				// Return empty result for any other command (like log)
				callback(null, { stdout: "", stderr: "" })
			}
			return {} as any
		})

		await searchCommits(maliciousQuery, cwd)

		// Verify execFile is called (NOT exec)
		expect(vitest.mocked(execFile)).toHaveBeenCalled()

		// Verify arguments are passed as array, ensuring the malicious query is treated as a string literal
		const calls = vitest.mocked(execFile).mock.calls

		// Look for the git log command
		const searchCall = calls.find(call =>
			call[0] === "git" &&
			Array.isArray(call[1]) &&
			call[1].includes("log")
		)

		expect(searchCall).toBeDefined()
		if (searchCall) {
			const args = searchCall[1] as string[]
			// expected argument: "--grep=test\"; echo \"pwned"
			// It should be ONE argument.
			const grepArg = args.find(arg => arg.startsWith("--grep="))
			expect(grepArg).toBeDefined()
			expect(grepArg).toBe(`--grep=${maliciousQuery}`)

			// Verify NO argument contains just "echo" or "pwned" which would indicate splitting
			const injectionArg = args.find(arg => arg === 'echo "pwned"' || arg === 'pwned')
			expect(injectionArg).toBeUndefined()

			// console.log("Security verification passed: malicious query passed as single argument: " + grepArg)
		}
	})
})
