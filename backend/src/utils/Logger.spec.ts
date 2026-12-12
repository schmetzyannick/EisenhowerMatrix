import fs from "fs";
import os from "os";
import path from "path";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {Logger} from "./Logger";

describe("Logger", () => {
    let tmpDir: string;

    beforeEach(() => {
        tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "logger-spec-"));
        vi.spyOn(process, "cwd").mockReturnValue(tmpDir);
        (Logger as unknown as {instance: Logger | undefined}).instance = undefined;
    });

    afterEach(() => {
        (Logger as unknown as {instance: Logger | undefined}).instance = undefined;
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
        fs.rmSync(tmpDir, {recursive: true, force: true});
    });

    it("creates the logs directory by default", () => {
        vi.stubEnv("LOG_TO_FILE", "");
        Logger.getLogger();

        expect(fs.existsSync(path.join(tmpDir, "logs"))).toBe(true);
    });

    it("does not touch the filesystem when LOG_TO_FILE=false", () => {
        vi.stubEnv("LOG_TO_FILE", "false");
        const logger = Logger.getLogger();

        expect(typeof logger.info).toBe("function");
        expect(fs.existsSync(path.join(tmpDir, "logs"))).toBe(false);
    });
});
