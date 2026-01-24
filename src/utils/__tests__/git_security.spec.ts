import { execFile } from "child_process"
import { searchCommits } from "../git"

// Mock child_process.execFile
vitest.mock("child_process", () => ({
	execFile: vitest.fn(),
}))

// Mock fs.promises
vitest.mock("fs", () => ({
	promises: {
		access: vitest.fn().mockResolvedValue(undefined),
		readFile: vitest.fn().mockResolvedValue(""),
	},
}))

// Mock vscode
vitest.mock("vscode", () => ({
	workspace: {
		workspaceFolders: [],
	},
}))

// Mock util.promisify
vitest.mock("util", () => ({
	promisify: (fn: any) => {
		return async (file: string, args: string[], options?: any) => {
			return new Promise((resolve, reject) => {
				fn(file, args, options, (error: any, result: any) => {
					if (error) reject(error)
					else resolve(result)
				})
			})
		}
	},
}))

describe("git security", () => {
	beforeEach(() => {
		vitest.clearAllMocks()
	})

	it("should NOT be vulnerable to command injection with execFile implementation", async () => {
		const maliciousInput = '"; touch /tmp/pwned; "'
		const cwd = "/test"

		// Mock responses
		// Note: The args match logic needs to be flexible or exact depending on what we want to test
		vitest.mocked(execFile).mockImplementation((file: string, args: readonly string[] | undefined | null, options: any, callback: any) => {
			if (file === "git" && args?.[0] === "--version") {
				callback(null, { stdout: "git version 2.39.0", stderr: "" })
				return {} as any
			}
			if (file === "git" && args?.[0] === "rev-parse") {
				callback(null, { stdout: ".git", stderr: "" })
				return {} as any
			}

			// Return empty for search
			callback(null, { stdout: "", stderr: "" })
			return {} as any
		})

		await searchCommits(maliciousInput, cwd)

		// Check what was passed to execFile
		const calls = vitest.mocked(execFile).mock.calls

		// Find the git log call
		const gitLogCall = calls.find(call => call[0] === "git" && call[1]?.includes("log"))

		expect(gitLogCall).toBeDefined()
		if (gitLogCall) {
			const args = gitLogCall[1] as string[]

			// Ensure the malicious input is passed as a SINGLE argument to --grep
			// It should be `--grep=${maliciousInput}` as a single string in the array
			const grepArg = args.find(arg => arg.startsWith("--grep="))
			expect(grepArg).toBeDefined()
			expect(grepArg).toBe(`--grep=${maliciousInput}`)

			// Crucially, it should NOT be interpreted by a shell.
			// Since we use execFile, the array elements are passed directly to the process (git).
			// Git will treat the entire string `"; touch /tmp/pwned; "` as the pattern to search for,
			// not as shell commands.
		}
	})
})
