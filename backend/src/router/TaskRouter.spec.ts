import type {Logger as PinoLogger} from "pino";
import type {Express} from "express";
import request from "supertest";
import {afterEach, beforeEach, describe, expect, it, vi} from "vitest";
import {IApiTask} from "../../../shared/types/IApiTask";
import {TaskListEnum} from "../../../shared/types/TaskListEnum";
import {Task} from "../database/Task";
import {TaskList} from "../database/TaskList";
import {User} from "../database/User";
import {Server} from "../Server";
import {Logger} from "../utils/Logger";

describe("TaskRouter", () => {
    let app: Express;
    const validTask: IApiTask = {
        name: TaskListEnum.Backlog,
        task: ["task-1", "Test description", false, 0, null],
    };
    const validTaskWithDueDate: IApiTask = {
        name: TaskListEnum.Backlog,
        task: ["task-1", "Test description", false, 0, "2026-12-24"],
    };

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

    describe("PUT /api/task", () => {
        it("creates a task with null dueDate and returns 200 for a valid payload", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            const createSpy = vi.spyOn(Task, "create").mockResolvedValue({} as unknown as Task);

            const response = await request(app).put("/api/task").send({task: validTask});

            expect(response.status).toBe(200);
            expect(response.body).toEqual({});
            expect(createSpy).toHaveBeenCalledWith({
                name: "task-1",
                description: "Test description",
                status: false,
                priorityInList: 0,
                dueDate: null,
                taskListId: 10,
            });
        });

        it("creates a task with YYYY-MM-DD dueDate and returns 200", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            const createSpy = vi.spyOn(Task, "create").mockResolvedValue({} as unknown as Task);

            const response = await request(app).put("/api/task").send({task: validTaskWithDueDate});

            expect(response.status).toBe(200);
            expect(createSpy).toHaveBeenCalledWith({
                name: "task-1",
                description: "Test description",
                status: false,
                priorityInList: 0,
                dueDate: "2026-12-24",
                taskListId: 10,
            });
        });

        it("returns 404 when payload is a legacy 4-tuple or has an invalid calendar dueDate", async () => {
            const fourTupleResponse = await request(app)
                .put("/api/task")
                .send({task: {name: TaskListEnum.Backlog, task: ["task-1", "Legacy", false, 0]}});
            expect(fourTupleResponse.status).toBe(404);
            expect(fourTupleResponse.body).toEqual({error: "Please provide a proper task!"});

            const badDateResponse = await request(app)
                .put("/api/task")
                .send({task: {name: TaskListEnum.Backlog, task: ["task-1", "Bad date", false, 0, "2026-02-30"]}});
            expect(badDateResponse.status).toBe(404);
            expect(badDateResponse.body).toEqual({error: "Please provide a proper task!"});
        });

        it("returns 404 without double-send when payload is invalid", async () => {
            const response = await request(app)
                .put("/api/task")
                .send({task: {name: TaskListEnum.Backlog}});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Please provide a proper task!"});
        });

        it("returns 404 when the target tasklist does not exist", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue(null);

            const response = await request(app).put("/api/task").send({task: validTask});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: `Could not find tasklist ${TaskListEnum.Backlog}`});
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockRejectedValue(new Error("DB connection lost"));

            const response = await request(app).put("/api/task").send({task: validTask});

            expect(response.status).toBe(500);
        });
    });

    describe("PATCH /api/task", () => {
        it("updates a task including dueDate and returns 200 for a valid payload", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            const updateSpy = vi.spyOn(Task, "update").mockResolvedValue([1]);

            const response = await request(app).patch("/api/task").send({task: validTaskWithDueDate});

            expect(response.status).toBe(200);
            expect(response.body).toEqual({});
            expect(updateSpy).toHaveBeenCalledWith(
                {
                    description: "Test description",
                    status: false,
                    priorityInList: 0,
                    dueDate: "2026-12-24",
                },
                {
                    where: {
                        taskListId: 10,
                        name: "task-1",
                    },
                },
            );
        });

        it("clears a task dueDate to null on PATCH and returns 200", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            const updateSpy = vi.spyOn(Task, "update").mockResolvedValue([1]);

            const response = await request(app).patch("/api/task").send({task: validTask});

            expect(response.status).toBe(200);
            expect(updateSpy).toHaveBeenCalledWith(
                {
                    description: "Test description",
                    status: false,
                    priorityInList: 0,
                    dueDate: null,
                },
                {
                    where: {
                        taskListId: 10,
                        name: "task-1",
                    },
                },
            );
        });

        it("returns 404 without double-send when payload is invalid", async () => {
            const response = await request(app).patch("/api/task").send({});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Please provide a proper task!"});
        });

        it("returns 404 when tasklist is missing", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue(null);

            const response = await request(app).patch("/api/task").send({task: validTask});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: `Could not find tasklist ${TaskListEnum.Backlog}`});
        });

        it("returns 404 when no matching task row is updated", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            vi.spyOn(Task, "update").mockResolvedValue([0]);

            const response = await request(app).patch("/api/task").send({task: validTask});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Could not update task task-1"});
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            vi.spyOn(Task, "update").mockRejectedValue(new Error("Update failed"));

            const response = await request(app).patch("/api/task").send({task: validTask});

            expect(response.status).toBe(500);
        });
    });

    describe("POST /api/task", () => {
        const movedTask: IApiTask = {
            name: TaskListEnum.Now,
            task: ["task-1", "Moved description", true, 1, "2026-12-31"],
        };

        it("moves and updates a task including dueDate and returns 200 for a valid payload", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne")
                .mockResolvedValueOnce({id: 10, name: TaskListEnum.Backlog} as unknown as TaskList)
                .mockResolvedValueOnce({id: 20, name: TaskListEnum.Now} as unknown as TaskList);
            vi.spyOn(Task, "findOne").mockResolvedValue({id: 100, name: "task-1"} as unknown as Task);
            const updateSpy = vi.spyOn(Task, "update").mockResolvedValue([1]);

            const response = await request(app)
                .post("/api/task")
                .send({task: movedTask, oldListName: TaskListEnum.Backlog});

            expect(response.status).toBe(200);
            expect(response.body).toEqual({});
            expect(updateSpy).toHaveBeenCalledWith(
                {
                    description: "Moved description",
                    status: true,
                    priorityInList: 1,
                    dueDate: "2026-12-31",
                    taskListId: 20,
                },
                {
                    where: {
                        taskListId: 10,
                        name: "task-1",
                    },
                },
            );
        });

        it("returns 404 without double-send when oldListName is missing or invalid", async () => {
            const response = await request(app).post("/api/task").send({task: movedTask});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Please provide a proper task!"});
        });

        it("returns 404 when either old or new tasklist is missing", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne")
                .mockResolvedValueOnce({id: 10, name: TaskListEnum.Backlog} as unknown as TaskList)
                .mockResolvedValueOnce(null);

            const response = await request(app)
                .post("/api/task")
                .send({task: movedTask, oldListName: TaskListEnum.Backlog});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({
                error: `Could not one of the lists  ${TaskListEnum.Backlog} or ${TaskListEnum.Now}`,
            });
        });

        it("returns 404 when original task does not exist in old list", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne")
                .mockResolvedValueOnce({id: 10, name: TaskListEnum.Backlog} as unknown as TaskList)
                .mockResolvedValueOnce({id: 20, name: TaskListEnum.Now} as unknown as TaskList);
            vi.spyOn(Task, "findOne").mockResolvedValue(null);

            const response = await request(app)
                .post("/api/task")
                .send({task: movedTask, oldListName: TaskListEnum.Backlog});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Could not find original task task-1"});
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockRejectedValue(new Error("Move query failed"));

            const response = await request(app)
                .post("/api/task")
                .send({task: movedTask, oldListName: TaskListEnum.Backlog});

            expect(response.status).toBe(500);
        });
    });

    describe("DELETE /api/task", () => {
        it("deletes a task and returns 200 for a valid payload", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            const destroySpy = vi.spyOn(Task, "destroy").mockResolvedValue(1);

            const response = await request(app).delete("/api/task").send({task: validTask});

            expect(response.status).toBe(200);
            expect(response.body).toEqual({});
            expect(destroySpy).toHaveBeenCalledWith({
                where: {
                    taskListId: 10,
                    name: "task-1",
                },
            });
        });

        it("returns 404 without double-send when payload is invalid", async () => {
            const response = await request(app)
                .delete("/api/task")
                .send({task: ["bad"]});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({error: "Please provide a proper task!"});
        });

        it("returns 404 when tasklist is missing", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue(null);

            const response = await request(app).delete("/api/task").send({task: validTask});

            expect(response.status).toBe(404);
            expect(response.body).toHaveProperty("error");
        });

        it("returns 404 when no task is deleted", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            vi.spyOn(Task, "destroy").mockResolvedValue(0);

            const response = await request(app).delete("/api/task").send({task: validTask});

            expect(response.status).toBe(404);
            expect(response.body).toEqual({
                error: `Could not delete task task-1 from tasklist ${TaskListEnum.Backlog}`,
            });
        });

        it("forwards async rejection to Express 5 error middleware and returns 500", async () => {
            vi.spyOn(User, "findOne").mockResolvedValue({id: 1, name: "admin"} as unknown as User);
            vi.spyOn(TaskList, "findOne").mockResolvedValue({
                id: 10,
                name: TaskListEnum.Backlog,
            } as unknown as TaskList);
            vi.spyOn(Task, "destroy").mockRejectedValue(new Error("Destroy failed"));

            const response = await request(app).delete("/api/task").send({task: validTask});

            expect(response.status).toBe(500);
        });
    });
});
