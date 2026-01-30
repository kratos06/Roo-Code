import { vi, describe, it, expect, beforeEach } from "vitest"
import * as childProcess from "child_process"
import { listFiles } from "../list-files"

// Mock vscode
vi.mock("vscode", () => ({
	env: {
		appRoot: "/mock/vscode/app/root",
	},
}))

// Mock ripgrep service
vi.mock("../../ripgrep", () => ({
	getBinPath: vi.fn().mockResolvedValue("/mock/path/to/rg"),
}))

// Mock child_process
vi.mock("child_process", () => ({
	spawn: vi.fn(),
}))

// Mock fs
vi.mock("fs", () => ({
	promises: {
		access: vi.fn().mockRejectedValue(new Error("Not found")), // no .gitignore
		readFile: vi.fn().mockResolvedValue(""),
		readdir: vi.fn().mockResolvedValue([]),
	},
}))

vi.mock("../../path", () => ({
	arePathsEqual: vi.fn().mockReturnValue(false),
}))

vi.mock("../list-files", async () => {
	const actual = await vi.importActual("../list-files")
	return {
		...actual,
		handleSpecialDirectories: vi.fn().mockResolvedValue(null),
	}
})


describe("glob list-files security", () => {
	beforeEach(() => {
		vi.clearAllMocks()
	})

	it("should guard against argument injection when directory path starts with a dash (recursive=false)", async () => {
		const mockSpawn = vi.mocked(childProcess.spawn)
		const mockProcess = {
			stdout: {
				on: vi.fn((event, callback) => {
					if (event === "data") {
						// output doesn't matter much here
					}
				}),
			},
			stderr: {
				on: vi.fn(),
			},
			on: vi.fn((event, callback) => {
				if (event === "close") {
					setTimeout(() => callback(0), 10)
				}
			}),
			kill: vi.fn(),
		}
		mockSpawn.mockReturnValue(mockProcess as any)

		const riskyPath = "-risky-directory"

		await listFiles(riskyPath, false, 100)

		const [bin, args] = mockSpawn.mock.calls[0]

		// The last argument should be the directory path
		// Check if '--' is present before the risky path
		// Note: listFiles resolves the path, so we check for end of path
		const lastArg = args[args.length - 1]
		expect(lastArg).toContain(riskyPath)
		expect(args[args.length - 2]).toBe("--")
	})

	it("should guard against argument injection when directory path starts with a dash (recursive=true)", async () => {
		const mockSpawn = vi.mocked(childProcess.spawn)
		const mockProcess = {
			stdout: {
				on: vi.fn((event, callback) => {
					if (event === "data") {
						// output doesn't matter much here
					}
				}),
			},
			stderr: {
				on: vi.fn(),
			},
			on: vi.fn((event, callback) => {
				if (event === "close") {
					setTimeout(() => callback(0), 10)
				}
			}),
			kill: vi.fn(),
		}
		mockSpawn.mockReturnValue(mockProcess as any)

		const riskyPath = "-risky-directory"

		await listFiles(riskyPath, true, 100)

		const [bin, args] = mockSpawn.mock.calls[0]

		// The last argument should be the directory path
		// Check if '--' is present before the risky path
		const lastArg = args[args.length - 1]
		expect(lastArg).toContain(riskyPath)
		expect(args[args.length - 2]).toBe("--")
	})
})
