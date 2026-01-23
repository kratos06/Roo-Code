
import { ExecException } from "child_process"
import { searchCommits } from "../git"

// Mock child_process.execFile
vitest.mock("child_process", () => ({
	execFile: vitest.fn(),
    exec: vitest.fn(),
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
	promisify: vitest.fn((fn: any) => {
		return async (file: string, args?: string[], options?: { cwd?: string }) => {
			return new Promise((resolve) => {
				fn(file, args || [], options || {}, (error: any, result: any) => {
					resolve(result || { stdout: "", stderr: "" })
				})
			})
		}
	}),
}))

import { execFile, exec } from "child_process"

describe("git command injection vulnerability fix", () => {
	const cwd = "/test/path"

	beforeEach(() => {
		vitest.clearAllMocks()
	})

	it("should NOT use shell execution and pass arguments as array", async () => {
		const maliciousQuery = '"; echo INJECTED; #'

		vitest.mocked(execFile).mockImplementation((file: string, args: any, options: any, callback: any) => {
            if (file === "git") {
                if (args[0] === "--version") {
                    callback(null, { stdout: "git version 2.39.2", stderr: "" })
                    return {} as any
                }
                if (args[0] === "rev-parse") {
                    callback(null, { stdout: ".git", stderr: "" })
                    return {} as any
                }
            }
			callback(null, { stdout: "", stderr: "" })
			return {} as any
		})

		await searchCommits(maliciousQuery, cwd)

        // Verify exec was NOT called
        expect(vitest.mocked(exec)).not.toHaveBeenCalled()

		// Verify execFile was called
        expect(vitest.mocked(execFile)).toHaveBeenCalled()

		// Check if the command passed to execFile contains the query as a safe argument
		const calls = vitest.mocked(execFile).mock.calls
        const gitLogCall = calls.find(call => call[0] === "git" && call[1]?.includes("log"))

        expect(gitLogCall).toBeDefined()
        if (gitLogCall) {
            const args = gitLogCall[1]
            // Verify that the query is passed as a single argument: --grep="; echo INJECTED; #"
            // And importantly, it is NOT part of a shell string concatenation
            expect(args).toContain(`--grep=${maliciousQuery}`)

            // Ensure no shell metacharacters are affecting other arguments
            // The query should be exactly one element in the array
             const grepArg = args?.find(arg => arg.startsWith("--grep="))
             expect(grepArg).toBe(`--grep=${maliciousQuery}`)
        }
	})
})
