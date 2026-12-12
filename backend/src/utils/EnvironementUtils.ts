import nconf from "nconf";
import path from "path";
import {Logger} from "./Logger";

/**
 * Singeton class to get the current environment.
 */
export class EnvironementUtils {
    /**
     * Instance getter.
     */
    public static getInstance(): EnvironementUtils {
        if (!EnvironementUtils.instance) {
            EnvironementUtils.instance = new EnvironementUtils();
        }
        return EnvironementUtils.instance;
    }

    private static instance: EnvironementUtils;

    protected constructor() {
        nconf.file({file: path.join(__dirname, "env.json")});
    }

    /**
     * Get postgres host. Environment variables (POSTGRES_HOST, POSTGRES_PORT, POSTGRES_DB, POSTGRES_USER,
     * POSTGRES_PASSWORD) take precedence over env.json.
     */
    public getPostgresHost(): string {
        const host = process.env.POSTGRES_HOST || nconf.get("postgresHost") || "localhost";
        Logger.getLogger().info({host}, "Postgres host");
        return host;
    }

    /**
     * Get postgres port.
     */
    public getPostgresPort(): number {
        const port = Number(process.env.POSTGRES_PORT) || nconf.get("postgresPort") || 5432;
        Logger.getLogger().info({port}, "Postgres port");
        return port;
    }

    /**
     * Get postgres database.
     */
    public getPostgresDatabase(): string {
        const database = process.env.POSTGRES_DB || nconf.get("postgresDatabase") || "postgres";
        Logger.getLogger().info({database}, "Postgres database");
        return database;
    }

    /**
     * Get postgres user.
     */
    public getPostgresUser(): string {
        const user = process.env.POSTGRES_USER || nconf.get("postgresUser") || "postgres";
        Logger.getLogger().info({user}, "Postgres user");
        return user;
    }

    /**
     * Get postgres password.
     */
    public getPostgresPassword(): string {
        // POSTGRES_PASSWORD (plain text) takes precedence over the base64 encoded env.json value.
        if (process.env.POSTGRES_PASSWORD) {
            return process.env.POSTGRES_PASSWORD;
        }
        const password = nconf.get("postgresPassword") || "postgres";
        if (password === "postgres") {
            return password;
        } else {
            return Buffer.from(password, "base64").toString("utf8");
        }
    }
}
