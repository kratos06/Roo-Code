import { ExecFileException } from "child_process"
import { searchCommits } from "../git"

// Mock child_process.execFile
vitest.mock("child_process", () => ({
	execFile: vitest.fn(),
}))

// Mock fs.promises and others
vitest.mock("fs", () => ({
	promises: {
		access: vitest.fn(),
		readFile: vitest.fn(),
	},
}))

vitest.mock("vscode", () => ({
	workspace: {
		get workspaceFolders() {
			return []
		},
	},
}))

// Mock util.promisify
vitest.mock("util", () => ({
	promisify: vitest.fn((fn: any) => {
		return async (...args: any[]) => {
            // The last argument is the callback, but promisify wrapper handles it.
            // We need to call the mocked function with the arguments + a callback.
            const fnArgs = args
			return new Promise((resolve, reject) => {
				fn(
					...fnArgs,
					(error: ExecFileException | null, stdout: string, stderr: string) => {
						if (error) {
							reject(error)
						} else {
							resolve({ stdout, stderr })
						}
					},
				)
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

	it("should pass user input as separate argument to execFile (VULNERABILITY FIX VERIFICATION)", async () => {
		const maliciousQuery = '"; rm -rf /; "'

		vitest.mocked(execFile).mockImplementation((file: any, args: any, options: any, callback: any) => {
            // Handle variadic arguments: execFile(file, [args], [options], callback)
            // But promisify passes (file, args, options) so mock receives (file, args, options, callback)

            // If options is function, it's the callback (optional options)
            if (typeof options === 'function') {
                callback = options
                options = {}
            }

			// Mock successful execution
            if (args && Array.isArray(args)) {
                if (args.includes("--version")) {
                    callback(null, "git version 2.39.2", "")
                    return {} as any
                }
                if (args.includes("rev-parse")) {
                    callback(null, ".git", "")
                    return {} as any
                }
            }
			callback(null, "", "")
			return {} as any
		})

		await searchCommits(maliciousQuery, cwd)

		// Verification:
        // 1. execFile is used (implied by mock)
        // 2. arguments are passed as array
        // 3. the malicious payload is contained in one argument

		expect(vitest.mocked(execFile)).toHaveBeenCalledWith(
			"git",
            expect.arrayContaining([
                expect.stringContaining(maliciousQuery)
            ]),
			{ cwd },
			expect.any(Function)
		)

        // Ensure the malicious query is NOT split or interpreted as command separator
        const calls = vitest.mocked(execFile).mock.calls
        const lastCallArgs = calls[calls.length - 1][1] as string[]

        // Find the argument containing the query
        const queryArg = lastCallArgs.find(arg => arg.includes(maliciousQuery))
        expect(queryArg).toBeDefined()
        expect(queryArg).toBe(`--grep=${maliciousQuery}`)
	})
})
