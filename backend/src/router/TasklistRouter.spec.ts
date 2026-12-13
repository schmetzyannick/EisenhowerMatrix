import type {Logger as PinoLogger} from "pino";
import type {Express} from "express";
import type {Transaction} from "sequelize";
import request from "supertest";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {IQuadrantConfig} from "../../../shared/types/IQuadrantConfig";
import {TaskListEnum} from "../../../shared/types/TaskListEnum";
import {Database} from "../database/Database";
import {Task} from "../database/Task";
import {TaskList} from "../database/TaskList";
import {User} from "../database/User";
import {Server} from "../Server";
import {Logger} from "../utils/Logger";

function buildValidQuadrantPayload(): {quadrants: IQuadrantConfig[]} {
    return {
        quadrants: [
            {name: TaskListEnum.Delegate, displayTitle: "  Assign Out  ", position: 0, visible: true},
            {name: TaskListEnum.Now, displayTitle: "Urgent & Important", position: 1, visible: true},
            {name: TaskListEnum.Own, displayTitle: "Schedule", position: 2, visible: false},
            {name: TaskListEnum.Trash, displayTitle: "Eliminate", position: 3, visible: true},
        ],
    };
}

describe("TaskListRouter", () => {
    let app: Express;

    beforeEach(() => {
        vi.spyOn(Logger, "getLogger").mockReturnValue({
            info: vi.fn(),
            error: vi.fn(),
            debug: vi.fn(),
        } as unknown as PinoLogger);
        app = Server.createApp();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    describe("GET /api/tasklist", () => {
        it("returns tasklists with mapped tasks and fallback displayTitle, position, and visible defaults", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {id: 10, name: TaskListEnum.Backlog, displayTitle: null, position: null},
                {id: 11, name: TaskListEnum.Now, displayTitle: null, position: null},
            ] as unknown as TaskList[]);
            vi.spyOn(Task, "findAll")
                .mockResolvedValueOnce([
                    {name: "task-1", description: "First", status: false, priorityInList: 0},
                    {name: "task-2", description: "Second", status: true, priorityInList: 1},
                ] as unknown as Task[])
                .mockResolvedValueOnce([] as unknown as Task[]);

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                taskLists: [
                    {
                        name: TaskListEnum.Backlog,
                        displayTitle: "Backlog",
                        position: null,
                        visible: true,
                        tasks: [
                            ["task-1", "First", false, 0],
                            ["task-2", "Second", true, 1],
                        ],
                    },
                    {
                        name: TaskListEnum.Now,
                        displayTitle: "Now",
                        position: 1,
                        visible: true,
                        tasks: [],
                    },
                ],
            });
        });

        it("returns persisted custom displayTitle, position, and visible values when present", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {
                    id: 12,
                    name: TaskListEnum.Own,
                    displayTitle: "Focus Work",
                    position: 3,
                    visible: false,
                },
                {
                    id: 13,
                    name: TaskListEnum.Trash,
                    displayTitle: "Eliminate",
                    position: 0,
                    visible: true,
                },
            ] as unknown as TaskList[]);
            vi.spyOn(Task, "findAll")
                .mockResolvedValueOnce([] as unknown as Task[])
                .mockResolvedValueOnce(null as unknown as Task[]);

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                taskLists: [
                    {
                        name: TaskListEnum.Own,
                        displayTitle: "Focus Work",
                        position: 3,
                        visible: false,
                        tasks: [],
                    },
                    {
                        name: TaskListEnum.Trash,
                        displayTitle: "Eliminate",
                        position: 0,
                        visible: true,
                        tasks: [],
                    },
                ],
            });
        });

        it("returns empty taskLists array when user is not found or has no lists", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue(null);

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({taskLists: []});
        });

        it("returns empty taskLists array when user has no tasklists", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([] as unknown as TaskList[]);

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({taskLists: []});
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockRejectedValue(new Error("DB error"));

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(500);
        });
    });

    describe("PUT /api/tasklist", () => {
        it("creates a tasklist and returns 200 when listName is valid", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            const createSpy = vi
                .spyOn(TaskList, "create")
                .mockResolvedValue({id: 15, name: TaskListEnum.Backlog, userId: 1} as unknown as TaskList);

            const response = await request(app).put("/api/tasklist").send({listName: TaskListEnum.Backlog});

            expect(response.status).toBe(200);
            expect(createSpy).toHaveBeenCalledWith({
                name: TaskListEnum.Backlog,
                userId: 1,
            });
        });

        it("returns 404 without crashing when listName is missing or non-string", async () => {
            const missingResponse = await request(app).put("/api/tasklist").send({});

            expect(missingResponse.status).toBe(404);
            expect(missingResponse.body).toEqual({error: "Please provide a list name!"});

            const nonStringResponse = await request(app).put("/api/tasklist").send({listName: 123});

            expect(nonStringResponse.status).toBe(404);
            expect(nonStringResponse.body).toEqual({error: "Please provide a list name!"});
        });

        it("returns 500 when TaskList.create returns null", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "create").mockResolvedValue(null as unknown as TaskList);

            const response = await request(app).put("/api/tasklist").send({listName: TaskListEnum.Now});

            expect(response.status).toBe(500);
            expect(response.body).toEqual({error: `Could not create tasklist ${TaskListEnum.Now}`});
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "create").mockRejectedValue(new Error("Create failed"));

            const response = await request(app).put("/api/tasklist").send({listName: TaskListEnum.Delegate});

            expect(response.status).toBe(500);
        });
    });

    describe("PATCH /api/tasklist/quadrants", () => {
        const fakeTx = {id: "tx-1"} as unknown as Transaction;

        function mockTransaction(): ReturnType<typeof vi.fn> {
            const transactionSpy = vi.fn(async <T>(cb: (t: Transaction) => Promise<T>): Promise<T> => cb(fakeTx));
            vi.spyOn(Database, "getInstance").mockReturnValue({
                dbInstance: {transaction: transactionSpy},
            } as unknown as Database);
            return transactionSpy;
        }

        it("updates all 4 matrix quadrants in a transaction, trims titles, and returns 200 sorted by position", async () => {
            const transactionSpy = mockTransaction();
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            const findAllSpy = vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {id: 21, name: TaskListEnum.Own},
                {id: 22, name: TaskListEnum.Now},
                {id: 23, name: TaskListEnum.Trash},
                {id: 24, name: TaskListEnum.Delegate},
            ] as unknown as TaskList[]);
            const updateSpy = vi.spyOn(TaskList, "update").mockResolvedValue([1]);

            const payload = buildValidQuadrantPayload();
            const response = await request(app).patch("/api/tasklist/quadrants").send(payload);

            expect(response.status).toBe(200);
            expect(transactionSpy).toHaveBeenCalledTimes(1);
            expect(findAllSpy).toHaveBeenCalledWith({
                where: {
                    userId: 1,
                    name: [TaskListEnum.Own, TaskListEnum.Now, TaskListEnum.Trash, TaskListEnum.Delegate],
                },
                transaction: fakeTx,
            });
            expect(updateSpy).toHaveBeenCalledTimes(4);
            expect(updateSpy).toHaveBeenCalledWith(
                {displayTitle: "Assign Out", position: 0, visible: true},
                {where: {id: 24}, transaction: fakeTx},
            );
            expect(updateSpy).toHaveBeenCalledWith(
                {displayTitle: "Urgent & Important", position: 1, visible: true},
                {where: {id: 22}, transaction: fakeTx},
            );
            expect(updateSpy).toHaveBeenCalledWith(
                {displayTitle: "Schedule", position: 2, visible: false},
                {where: {id: 21}, transaction: fakeTx},
            );
            expect(updateSpy).toHaveBeenCalledWith(
                {displayTitle: "Eliminate", position: 3, visible: true},
                {where: {id: 23}, transaction: fakeTx},
            );
            expect(response.body).toEqual({
                quadrants: [
                    {name: TaskListEnum.Delegate, displayTitle: "Assign Out", position: 0, visible: true},
                    {name: TaskListEnum.Now, displayTitle: "Urgent & Important", position: 1, visible: true},
                    {name: TaskListEnum.Own, displayTitle: "Schedule", position: 2, visible: false},
                    {name: TaskListEnum.Trash, displayTitle: "Eliminate", position: 3, visible: true},
                ],
            });
        });

        it("returns 400 without touching the database when payload is invalid or all quadrants are hidden", async () => {
            const findOneSpy = vi.spyOn(User, "findOne");

            const emptyRes = await request(app).patch("/api/tasklist/quadrants").send({});
            expect(emptyRes.status).toBe(400);
            expect(emptyRes.body).toEqual({error: expect.any(String)});

            const whitespaceTitle = buildValidQuadrantPayload();
            whitespaceTitle.quadrants[0].displayTitle = "   ";
            const wsRes = await request(app).patch("/api/tasklist/quadrants").send(whitespaceTitle);
            expect(wsRes.status).toBe(400);

            const allHidden = buildValidQuadrantPayload();
            allHidden.quadrants = allHidden.quadrants.map((q) => ({...q, visible: false}));
            const hiddenRes = await request(app).patch("/api/tasklist/quadrants").send(allHidden);
            expect(hiddenRes.status).toBe(400);
            expect(hiddenRes.body).toEqual({error: expect.any(String)});

            const withSideList = buildValidQuadrantPayload();
            withSideList.quadrants[0].name = TaskListEnum.Backlog;
            const sideRes = await request(app).patch("/api/tasklist/quadrants").send(withSideList);
            expect(sideRes.status).toBe(400);

            expect(findOneSpy).not.toHaveBeenCalled();
        });

        it("returns 404 when admin user does not exist", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue(null);
            const updateSpy = vi.spyOn(TaskList, "update");

            const response = await request(app).patch("/api/tasklist/quadrants").send(buildValidQuadrantPayload());

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: expect.any(String)});
            expect(updateSpy).not.toHaveBeenCalled();
        });

        it("returns 404 without updating any rows when one or more matrix tasklists are missing", async () => {
            mockTransaction();
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {id: 21, name: TaskListEnum.Own},
                {id: 22, name: TaskListEnum.Now},
                {id: 23, name: TaskListEnum.Trash},
            ] as unknown as TaskList[]);
            const updateSpy = vi.spyOn(TaskList, "update");

            const response = await request(app).patch("/api/tasklist/quadrants").send(buildValidQuadrantPayload());

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: expect.any(String)});
            expect(updateSpy).not.toHaveBeenCalled();
        });

        it("propagates transaction failure to Express 5 error middleware and returns 500", async () => {
            mockTransaction();
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {id: 21, name: TaskListEnum.Own},
                {id: 22, name: TaskListEnum.Now},
                {id: 23, name: TaskListEnum.Trash},
                {id: 24, name: TaskListEnum.Delegate},
            ] as unknown as TaskList[]);
            vi.spyOn(TaskList, "update")
                .mockResolvedValueOnce([1])
                .mockRejectedValueOnce(new Error("Transaction write failure"));

            const response = await request(app).patch("/api/tasklist/quadrants").send(buildValidQuadrantPayload());

            expect(response.status).toBe(500);
        });
    });
});
