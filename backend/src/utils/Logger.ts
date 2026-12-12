import fs from "fs";
import path from "path";
import pino, {Logger as PinoLogger} from "pino";
import pretty from "pino-pretty";

/**
 * Abstract Logger, each service should have its own logger.
 */
export class Logger {
    /**
     * Getter for the logger.
     * @returns The singleton Pino logger instance.
     */
    public static getLogger(): PinoLogger {
        if (Logger.instance === undefined) {
            Logger.instance = new Logger("EisenhowerMatrix");
        }
        return Logger.instance.pinoLogger;
    }

    private static instance: Logger;

    protected readonly pinoLogger: PinoLogger;

    /**
     * Creates a new Logger instance writing formatted logs to console and JSON logs to file.
     * @param name Service name used for the log file and logger metadata.
     */
    protected constructor(name: string) {
        const logsDir = path.join(process.cwd(), "logs");
        const logFilePath = path.join(logsDir, name + ".log");
        if (!fs.existsSync(logsDir)) {
            fs.mkdirSync(logsDir, {recursive: true});
        }
        const level = process.env.NODE_ENV === "production" ? "info" : "debug";
        this.pinoLogger = pino(
            {
                name,
                level,
            },
            pino.multistream([
                {
                    level,
                    stream: pretty({colorize: true}),
                },
                {
                    level,
                    stream: pino.destination({dest: logFilePath, append: true, sync: false}),
                },
            ]),
        );
    }
}
