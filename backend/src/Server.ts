import express, {Express} from "express";
import fs from "fs";
import path from "path";
import {Database} from "./database/Database";
import {User} from "./database/User";
import {TaskListRouter} from "./router/TasklistRouter";
import {TaskRouter} from "./router/TaskRouter";
import {Logger} from "./utils/Logger";
import {ResponseUtils} from "./utils/ResonseUtils";
import process from "process";
import cors from "cors";

/**
 * The server class.
 */
export class Server {
    /**
     * Starts the server.
     */
    public static startServer(): void {
        if (this.instance === undefined) {
            Server.instance = new Server(4200);
            Server.instance.initRoutes();
            const db = Database.getInstance();
            this.startDatabaseConnection(db)
                .then(async () => {
                    await Server.createDefaultUserIfThereIsNoUser();
                    Server.instance.app.listen(Server.instance.port, () => {
                        Logger.getLogger().info(`Server listening on port: ${Server.instance.port}`);
                    });
                })
                .catch((err) => {
                    Logger.getLogger().error({err}, "Error while not startDatabaseConnection");
                    process.exit(1);
                });
        }
    }

    /**
     * Create the default user.
     */
    public static async createDefaultUserIfThereIsNoUser(): Promise<void> {
        const users = await User.findAll();
        if (users.length === 0) {
            await User.create({
                name: User.defaultUserName,
                passwordHash: User.defaulUserPasswordHash,
            });
        }
    }

    /**
     * Creates and configures an Express application without connecting to the database or listening on a port.
     * @returns The configured Express application.
     */
    public static createApp(): Express {
        const server = new Server(0);
        server.initRoutes();
        return server.getApp();
    }

    private static instance: Server;

    /**
     * Start the database connection.
     * @param database The database to connect to.
     */
    private static async startDatabaseConnection(database: Database): Promise<void> {
        let couldConnect = false;
        while (!couldConnect) {
            try {
                await database.dbInstance.authenticate();
                await database.dbInstance.sync({force: false, alter: true});
                couldConnect = true;
            } catch (err) {
                Logger.getLogger().error({err}, "Could not start database connection");
                await new Promise<void>((resolve) => {
                    setTimeout(() => {
                        resolve();
                    }, 10000);
                });
            }
        }
    }

    private port: number;
    private app: Express;

    /**
     * Creates a new server instance.
     * @param port The port on which the server will listen.
     */
    constructor(port: number) {
        this.port = port;
        this.app = express();
        this.app.use(express.json());
        Logger.getLogger().info({env: process.env.NODE_ENV}, "Start server");
        if (process.env.NODE_ENV === "development") {
            this.app.use(cors());
        } else {
            //serve frontend only in prod mode
            this.app.use(express.static(path.join(__dirname, "../frontend")));
        }
    }

    /**
     * Registers all routes and error-handling middleware on the Express application.
     */
    public initRoutes(): void {
        this.registerRoutes();
        if (process.env.NODE_ENV !== "development") {
            const indexHtmlPath = path.join(__dirname, "../frontend/index.html");
            this.app.use((req: express.Request, res: express.Response, next: express.NextFunction): void => {
                if (req.method === "GET" && !req.path.startsWith("/api") && fs.existsSync(indexHtmlPath)) {
                    res.sendFile(indexHtmlPath);
                    return;
                }
                next();
            });
        }
        this.app.use((err: unknown, _req: express.Request, res: express.Response, next: express.NextFunction): void => {
            if (res.headersSent) {
                next(err);
                return;
            }
            ResponseUtils.sendResponseServerError(res, err);
        });
    }

    /**
     * Returns the configured Express application instance.
     * @returns The Express application.
     */
    public getApp(): Express {
        return this.app;
    }

    private registerRoutes(): void {
        TaskListRouter.registerRoutes(this.app);
        TaskRouter.registerRoutes(this.app);
    }
}
if (process.env.VITEST !== "true") {
    Server.startServer();
}
