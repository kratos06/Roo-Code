import { ExecException } from "child_process"
import { searchCommits, getCommitInfo } from "../git"
import { exec, execFile } from "child_process"

// Mock child_process
vitest.mock("child_process", () => ({
	exec: vitest.fn(),
	execFile: vitest.fn(),
}))

// Mock fs.promises
vitest.mock("fs", () => ({
	promises: {
		access: vitest.fn(),
		readFile: vitest.fn(),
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
		return async (...args: any[]) => {
			return new Promise((resolve, reject) => {
				const callback = (error: any, result: any) => {
					if (error) reject(error)
					else resolve(result)
				}

				// Ensure options are passed if missing, to match exec/execFile signature expected by mock
				if (args.length === 1 && typeof args[0] === "string") {
					// exec("cmd", callback) -> exec("cmd", {}, callback)
					fn(args[0], {}, callback)
				} else if (fn === execFile && args.length === 2) {
					// execFile("file", ["args"], callback) -> execFile("file", ["args"], {}, callback)
					fn(args[0], args[1], {}, callback)
				} else {
					fn(...args, callback)
				}
			})
		}
	},
}))

describe("git security", () => {
	const cwd = "/test/path"

	beforeEach(() => {
		vitest.clearAllMocks()

		// Setup default mocks for git checks using execFile (since we migrated)
		vitest
			.mocked(execFile)
			.mockImplementation(
				(file: string, args: ReadonlyArray<string> | undefined | null, options: any, callback: any) => {
					if (file === "git") {
						const argsArr = args as string[]
						if (argsArr.includes("--version")) {
							callback(null, { stdout: "git version 2.39.2", stderr: "" })
						} else if (argsArr.includes("rev-parse")) {
							callback(null, { stdout: ".git", stderr: "" })
						} else {
							// Return empty for other commands by default
							callback(null, { stdout: "", stderr: "" })
						}
					} else {
						callback(new Error(`Unexpected file: ${file}`))
					}
					return {} as any
				},
			)
	})

	it("searchCommits should use execFile and pass arguments safely", async () => {
		const maliciousQuery = 'test"; touch hacked; echo "'

		await searchCommits(maliciousQuery, cwd)

		// Verify execFile was called
		const execFileCalls = vitest.mocked(execFile).mock.calls
		console.log("ExecFile calls:", execFileCalls)

		// Find the git log call
		const gitLogCall = execFileCalls.find((call) => call[0] === "git" && (call[1] as string[]).includes("log"))

		expect(gitLogCall).toBeDefined()
		if (gitLogCall) {
			const args = gitLogCall[1] as string[]
			// Confirm the malicious query is passed as a single argument (part of --grep)
			const grepArg = args.find((arg) => arg.startsWith("--grep="))
			expect(grepArg).toBe(`--grep=${maliciousQuery}`)

			// Confirm it is NOT passed as a raw string to a shell (which exec would do)
			// Implicitly verified by using execFile
		}

		// Verify exec was NOT called (except potentially for other things not related to our change, but we migrated everything)
		expect(vitest.mocked(exec)).not.toHaveBeenCalled()
	})

	it("getCommitInfo should use execFile and pass arguments safely", async () => {
		const maliciousHash = 'HEAD; touch hacked; echo "'

		await getCommitInfo(maliciousHash, cwd)

		const execFileCalls = vitest.mocked(execFile).mock.calls
		const gitShowCall = execFileCalls.find(
			(call) =>
				call[0] === "git" &&
				(call[1] as string[]).includes("show") &&
				(call[1] as string[]).includes(maliciousHash),
		)

		expect(gitShowCall).toBeDefined()
		if (gitShowCall) {
			const args = gitShowCall[1] as string[]
			// Confirm the hash is passed as a distinct argument
			expect(args).toContain(maliciousHash)
		}
	})
})
