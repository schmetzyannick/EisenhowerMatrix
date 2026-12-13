import {expect, test} from "@playwright/test";

interface IApiTaskListPayload {
    name: string;
    tasks: [string, string, boolean, number, string | null][];
}

test.describe("Backend & PostgreSQL API Smoke Tests", () => {
    const smokeTaskId = `__pw_api_smoke_${Date.now()}__`;
    let createdInList: string | null = null;

    test.afterEach(async ({request}) => {
        if (!createdInList) {
            return;
        }
        await request
            .delete("/api/task", {
                data: {
                    task: {
                        name: createdInList,
                        task: [smokeTaskId, "", false, 0, null],
                    },
                },
            })
            .catch(() => undefined);
        createdInList = null;
    });

    test("serves frontend HTML and persists full task CRUD lifecycle including dueDate in PostgreSQL", async ({
        request,
    }) => {
        const rootRes = await request.get("/");
        expect(rootRes.status()).toBe(200);
        expect(await rootRes.text()).toContain("<app-root>");

        const expectedLists = ["Backlog", "Now", "Own", "Delegate", "Trash", "Done"];
        const initialRes = await request.get("/api/tasklist");
        expect(initialRes.status()).toBe(200);
        const initialJson = (await initialRes.json()) as {taskLists: IApiTaskListPayload[]};
        const existingNames = new Set(initialJson.taskLists.map((l) => l.name));

        // Bootstrap any missing standard tasklists on a fresh CI database
        for (const listName of expectedLists) {
            if (!existingNames.has(listName)) {
                const createListRes = await request.put("/api/tasklist", {data: {listName}});
                expect(createListRes.status()).toBe(200);
            }
        }

        const listRes = await request.get("/api/tasklist");
        expect(listRes.status()).toBe(200);
        const listJson = (await listRes.json()) as {taskLists: IApiTaskListPayload[]};
        const listNames = listJson.taskLists.map((l) => l.name);
        expect(listNames).toEqual(expect.arrayContaining(expectedLists));

        // Create task in Backlog with null dueDate (AC-1)
        const putRes = await request.put("/api/task", {
            data: {
                task: {
                    name: "Backlog",
                    task: [smokeTaskId, "API smoke initial", false, 999, null],
                },
            },
        });
        expect(putRes.status()).toBe(200);
        createdInList = "Backlog";

        const afterPut = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const backlogTasks = afterPut.taskLists.find((l) => l.name === "Backlog")?.tasks ?? [];
        expect(
            backlogTasks.some(
                (t) => t[0] === smokeTaskId && t[1] === "API smoke initial" && t[2] === false && t[4] === null,
            ),
        ).toBe(true);

        // Update task description, status, and dueDate (AC-2)
        const patchRes = await request.patch("/api/task", {
            data: {
                task: {
                    name: "Backlog",
                    task: [smokeTaskId, "API smoke updated", true, 998, "2026-12-24"],
                },
            },
        });
        expect(patchRes.status()).toBe(200);

        // Move task to Now preserving dueDate (AC-2)
        const postRes = await request.post("/api/task", {
            data: {
                task: {
                    name: "Now",
                    task: [smokeTaskId, "API smoke moved", true, 997, "2026-12-24"],
                },
                oldListName: "Backlog",
            },
        });
        expect(postRes.status()).toBe(200);
        createdInList = "Now";

        const afterMove = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const nowTasks = afterMove.taskLists.find((l) => l.name === "Now")?.tasks ?? [];
        expect(
            nowTasks.some(
                (t) => t[0] === smokeTaskId && t[1] === "API smoke moved" && t[2] === true && t[4] === "2026-12-24",
            ),
        ).toBe(true);

        // Clear dueDate via PATCH (AC-3)
        const clearRes = await request.patch("/api/task", {
            data: {
                task: {
                    name: "Now",
                    task: [smokeTaskId, "API smoke moved", true, 997, null],
                },
            },
        });
        expect(clearRes.status()).toBe(200);

        const afterClear = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const nowTasksCleared = afterClear.taskLists.find((l) => l.name === "Now")?.tasks ?? [];
        expect(nowTasksCleared.some((t) => t[0] === smokeTaskId && t[4] === null)).toBe(true);

        // Invalid payloads (missing body, 4-tuple, invalid calendar date, non-string dueDate) return 404 (AC-5)
        const invalidRes = await request.put("/api/task", {data: {}});
        expect(invalidRes.status()).toBe(404);
        const legacyFourTupleRes = await request.put("/api/task", {
            data: {task: {name: "Backlog", task: [smokeTaskId, "Legacy", false, 0]}},
        });
        expect(legacyFourTupleRes.status()).toBe(404);
        const invalidDateRes = await request.patch("/api/task", {
            data: {task: {name: "Now", task: [smokeTaskId, "Bad date", false, 0, "2026-02-30"]}},
        });
        expect(invalidDateRes.status()).toBe(404);
        const invalidTypeRes = await request.patch("/api/task", {
            data: {task: {name: "Now", task: [smokeTaskId, "Bad type", false, 0, 123]}},
        });
        expect(invalidTypeRes.status()).toBe(404);

        // Delete smoke task and verify cleanup
        const delRes = await request.delete("/api/task", {
            data: {
                task: {
                    name: "Now",
                    task: [smokeTaskId, "API smoke moved", true, 997, null],
                },
            },
        });
        expect(delRes.status()).toBe(200);
        createdInList = null;

        const afterDel = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const anyRemaining = afterDel.taskLists.some((l) => l.tasks.some((t) => t[0] === smokeTaskId));
        expect(anyRemaining).toBe(false);
    });
});
