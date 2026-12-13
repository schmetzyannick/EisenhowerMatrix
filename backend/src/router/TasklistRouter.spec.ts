import type {Logger as PinoLogger} from "pino";
import type {Express} from "express";
import request from "supertest";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {TaskListEnum} from "../../../shared/types/TaskListEnum";
import {Task} from "../database/Task";
import {TaskList} from "../database/TaskList";
import {User} from "../database/User";
import {Server} from "../Server";
import {Logger} from "../utils/Logger";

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
        it("returns tasklists with mapped 5-tuple tasks (including dueDate and null fallback) for the admin user", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findAll").mockResolvedValue([
                {id: 10, name: TaskListEnum.Backlog},
                {id: 11, name: TaskListEnum.Now},
            ] as unknown as TaskList[]);
            vi.spyOn(Task, "findAll")
                .mockResolvedValueOnce([
                    {name: "task-1", description: "First", status: false, priorityInList: 0, dueDate: "2026-12-20"},
                    {name: "task-2", description: "Second", status: true, priorityInList: 1, dueDate: null},
                    {name: "task-3", description: "Legacy row", status: false, priorityInList: 2},
                ] as unknown as Task[])
                .mockResolvedValueOnce([] as unknown as Task[]);

            const response = await request(app).get("/api/tasklist");

            expect(response.status).toBe(200);
            expect(response.body).toEqual({
                taskLists: [
                    {
                        name: TaskListEnum.Backlog,
                        tasks: [
                            ["task-1", "First", false, 0, "2026-12-20"],
                            ["task-2", "Second", true, 1, null],
                            ["task-3", "Legacy row", false, 2, null],
                        ],
                    },
                    {
                        name: TaskListEnum.Now,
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
});
