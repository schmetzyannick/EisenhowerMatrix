import type {Logger as PinoLogger} from "pino";
import type {Response} from "express";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {Logger} from "./Logger";
import {ResponseUtils} from "./ResonseUtils";

interface IMockResponse {
    status: ReturnType<typeof vi.fn>;
    send: ReturnType<typeof vi.fn>;
}

describe("ResponseUtils", () => {
    let mockRes: IMockResponse;
    let mockLoggerError: ReturnType<typeof vi.fn>;

    beforeEach(() => {
        const sendMock = vi.fn();
        const statusMock = vi.fn().mockReturnValue({send: sendMock});
        mockRes = {
            status: statusMock,
            send: sendMock,
        };
        mockLoggerError = vi.fn();
        vi.spyOn(Logger, "getLogger").mockReturnValue({
            error: mockLoggerError,
        } as unknown as PinoLogger);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("sendResponseOk sends HTTP 200 with payload", () => {
        const payload = {taskLists: []};

        ResponseUtils.sendResponseOk(mockRes as unknown as Response, payload);

        expect(mockRes.status).toHaveBeenCalledWith(200);
        expect(mockRes.send).toHaveBeenCalledWith(payload);
        expect(mockLoggerError).not.toHaveBeenCalled();
    });

    it("sendResponseUserError logs error and sends HTTP 404 with error object", () => {
        const errorMessage = "Invalid request payload";

        ResponseUtils.sendResponseUserError(mockRes as unknown as Response, errorMessage);

        expect(mockLoggerError).toHaveBeenCalledWith(errorMessage);
        expect(mockRes.status).toHaveBeenCalledWith(404);
        expect(mockRes.send).toHaveBeenCalledWith({error: errorMessage});
    });

    it("sendResponseServerError logs error and sends HTTP 500 with error", () => {
        const error = new Error("Database failure");

        ResponseUtils.sendResponseServerError(mockRes as unknown as Response, error);

        expect(mockLoggerError).toHaveBeenCalledWith(error);
        expect(mockRes.status).toHaveBeenCalledWith(500);
        expect(mockRes.send).toHaveBeenCalledWith(error);
    });
});
