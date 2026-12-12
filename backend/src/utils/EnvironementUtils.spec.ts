import type {Logger as PinoLogger} from "pino";
import nconf from "nconf";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {EnvironementUtils} from "./EnvironementUtils";
import {Logger} from "./Logger";

describe("EnvironementUtils", () => {
    let mockLoggerInfo: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        for (const key of ["HOST", "PORT", "DB", "USER", "PASSWORD"]) {
            vi.stubEnv(`POSTGRES_${key}`, "");
        }
        (EnvironementUtils as unknown as {instance: EnvironementUtils | undefined}).instance = undefined;
        mockLoggerInfo = vi.fn();
        vi.spyOn(Logger, "getLogger").mockReturnValue({
            info: mockLoggerInfo,
        } as unknown as PinoLogger);
        vi.spyOn(nconf, "file").mockReturnValue(nconf);
    });

    afterEach(() => {
        (EnvironementUtils as unknown as {instance: EnvironementUtils | undefined}).instance = undefined;
        vi.restoreAllMocks();
        vi.unstubAllEnvs();
    });

    it("returns a singleton instance and loads env.json once", () => {
        const first = EnvironementUtils.getInstance();
        const second = EnvironementUtils.getInstance();

        expect(first).toBe(second);
        expect(nconf.file).toHaveBeenCalledTimes(1);
    });

    it("returns default values when nconf values are not set", () => {
        vi.spyOn(nconf, "get").mockReturnValue(undefined);
        const envUtils = EnvironementUtils.getInstance();

        expect(envUtils.getPostgresHost()).toBe("localhost");
        expect(envUtils.getPostgresPort()).toBe(5432);
        expect(envUtils.getPostgresDatabase()).toBe("postgres");
        expect(envUtils.getPostgresUser()).toBe("postgres");
        expect(envUtils.getPostgresPassword()).toBe("postgres");
    });

    it("returns configured host, port, database, and user from nconf", () => {
        const configMap: Record<string, unknown> = {
            postgresHost: "db.internal",
            postgresPort: 5433,
            postgresDatabase: "eisenhower",
            postgresUser: "appuser",
        };
        vi.spyOn(nconf, "get").mockImplementation((key?: string) => (key ? configMap[key] : undefined));
        const envUtils = EnvironementUtils.getInstance();

        expect(envUtils.getPostgresHost()).toBe("db.internal");
        expect(envUtils.getPostgresPort()).toBe(5433);
        expect(envUtils.getPostgresDatabase()).toBe("eisenhower");
        expect(envUtils.getPostgresUser()).toBe("appuser");
        expect(mockLoggerInfo).toHaveBeenCalledTimes(4);
    });

    it("decodes base64-encoded postgres password when it differs from the default", () => {
        const rawPassword = "s3cr3t-Password!@#";
        const encodedPassword = Buffer.from(rawPassword, "utf8").toString("base64");
        vi.spyOn(nconf, "get").mockReturnValue(encodedPassword);
        const envUtils = EnvironementUtils.getInstance();

        expect(envUtils.getPostgresPassword()).toBe(rawPassword);
    });

    it("returns default password directly without base64 decoding when set to 'postgres'", () => {
        vi.spyOn(nconf, "get").mockReturnValue("postgres");
        const envUtils = EnvironementUtils.getInstance();

        expect(envUtils.getPostgresPassword()).toBe("postgres");
    });

    it("prefers POSTGRES_* environment variables over env.json", () => {
        vi.stubEnv("POSTGRES_HOST", "db");
        vi.stubEnv("POSTGRES_PORT", "6543");
        vi.stubEnv("POSTGRES_DB", "mydb");
        vi.stubEnv("POSTGRES_USER", "me");
        vi.stubEnv("POSTGRES_PASSWORD", "plain-secret");
        vi.spyOn(nconf, "get").mockReturnValue("from-file");
        const envUtils = EnvironementUtils.getInstance();

        expect(envUtils.getPostgresHost()).toBe("db");
        expect(envUtils.getPostgresPort()).toBe(6543);
        expect(envUtils.getPostgresDatabase()).toBe("mydb");
        expect(envUtils.getPostgresUser()).toBe("me");
        expect(envUtils.getPostgresPassword()).toBe("plain-secret");
    });
});
