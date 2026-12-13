import {expect, test} from "@playwright/test";

interface IApiTaskListPayload {
    name: string;
    tasks: [string, string, boolean, number][];
    displayTitle?: string;
    position?: number | null;
    visible?: boolean;
}

const DEFAULT_QUADRANTS = [
    {name: "Own", displayTitle: "Own", position: 0, visible: true},
    {name: "Now", displayTitle: "Now", position: 1, visible: true},
    {name: "Trash", displayTitle: "Trash", position: 2, visible: true},
    {name: "Delegate", displayTitle: "Delegate", position: 3, visible: true},
];

test.describe("Backend & PostgreSQL API Smoke Tests", () => {
    const smokeTaskId = `__pw_api_smoke_${Date.now()}__`;
    let createdInList: string | null = null;
    let quadrantsModified = false;

    test.afterEach(async ({request}) => {
        if (createdInList) {
            await request
                .delete("/api/task", {
                    data: {
                        task: {
                            name: createdInList,
                            task: [smokeTaskId, "", false, 0],
                        },
                    },
                })
                .catch(() => undefined);
            createdInList = null;
        }
        if (quadrantsModified) {
            await request
                .patch("/api/tasklist/quadrants", {data: {quadrants: DEFAULT_QUADRANTS}})
                .catch(() => undefined);
            quadrantsModified = false;
        }
    });

    test("serves frontend HTML and persists full task CRUD lifecycle in PostgreSQL", async ({request}) => {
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

        // Create task in Backlog
        const putRes = await request.put("/api/task", {
            data: {
                task: {
                    name: "Backlog",
                    task: [smokeTaskId, "API smoke initial", false, 999],
                },
            },
        });
        expect(putRes.status()).toBe(200);
        createdInList = "Backlog";

        const afterPut = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const backlogTasks = afterPut.taskLists.find((l) => l.name === "Backlog")?.tasks ?? [];
        expect(backlogTasks.some((t) => t[0] === smokeTaskId && t[1] === "API smoke initial" && t[2] === false)).toBe(
            true,
        );

        // Update task description and status
        const patchRes = await request.patch("/api/task", {
            data: {
                task: {
                    name: "Backlog",
                    task: [smokeTaskId, "API smoke updated", true, 998],
                },
            },
        });
        expect(patchRes.status()).toBe(200);

        // Move task to Now
        const postRes = await request.post("/api/task", {
            data: {
                task: {
                    name: "Now",
                    task: [smokeTaskId, "API smoke moved", true, 997],
                },
                oldListName: "Backlog",
            },
        });
        expect(postRes.status()).toBe(200);
        createdInList = "Now";

        const afterMove = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const nowTasks = afterMove.taskLists.find((l) => l.name === "Now")?.tasks ?? [];
        expect(nowTasks.some((t) => t[0] === smokeTaskId && t[1] === "API smoke moved" && t[2] === true)).toBe(true);

        // Invalid payload returns 404 without crashing server
        const invalidRes = await request.put("/api/task", {data: {}});
        expect(invalidRes.status()).toBe(404);

        // Delete smoke task and verify cleanup
        const delRes = await request.delete("/api/task", {
            data: {
                task: {
                    name: "Now",
                    task: [smokeTaskId, "API smoke moved", true, 997],
                },
            },
        });
        expect(delRes.status()).toBe(200);
        createdInList = null;

        const afterDel = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const anyRemaining = afterDel.taskLists.some((l) => l.tasks.some((t) => t[0] === smokeTaskId));
        expect(anyRemaining).toBe(false);
    });

    test("persists quadrant configuration via PATCH /api/tasklist/quadrants and rejects invalid payloads with 400", async ({
        request,
    }) => {
        const expectedLists = ["Backlog", "Now", "Own", "Delegate", "Trash", "Done"];
        const initialRes = await request.get("/api/tasklist");
        expect(initialRes.status()).toBe(200);
        const initialJson = (await initialRes.json()) as {taskLists: IApiTaskListPayload[]};
        const existingNames = new Set(initialJson.taskLists.map((l) => l.name));

        for (const listName of expectedLists) {
            if (!existingNames.has(listName)) {
                const createListRes = await request.put("/api/tasklist", {data: {listName}});
                expect(createListRes.status()).toBe(200);
            }
        }

        const customQuadrants = [
            {name: "Delegate", displayTitle: "  Assign  ", position: 0, visible: true},
            {name: "Own", displayTitle: "Schedule", position: 1, visible: true},
            {name: "Now", displayTitle: "Urgent", position: 2, visible: true},
            {name: "Trash", displayTitle: "Drop", position: 3, visible: false},
        ];

        const patchRes = await request.patch("/api/tasklist/quadrants", {
            data: {quadrants: customQuadrants},
        });
        expect(patchRes.status()).toBe(200);
        quadrantsModified = true;

        const patchBody = (await patchRes.json()) as {
            quadrants: {name: string; displayTitle: string; position: number; visible: boolean}[];
        };
        expect(patchBody.quadrants).toEqual([
            {name: "Delegate", displayTitle: "Assign", position: 0, visible: true},
            {name: "Own", displayTitle: "Schedule", position: 1, visible: true},
            {name: "Now", displayTitle: "Urgent", position: 2, visible: true},
            {name: "Trash", displayTitle: "Drop", position: 3, visible: false},
        ]);

        const afterGet = (await (await request.get("/api/tasklist")).json()) as {taskLists: IApiTaskListPayload[]};
        const delegateList = afterGet.taskLists.find((l) => l.name === "Delegate");
        const trashList = afterGet.taskLists.find((l) => l.name === "Trash");
        const backlogList = afterGet.taskLists.find((l) => l.name === "Backlog");
        expect(delegateList?.displayTitle).toBe("Assign");
        expect(delegateList?.position).toBe(0);
        expect(delegateList?.visible).toBe(true);
        expect(trashList?.visible).toBe(false);
        expect(backlogList?.position).toBeNull();
        expect(backlogList?.visible).toBe(true);

        // Reject all-hidden
        const allHiddenRes = await request.patch("/api/tasklist/quadrants", {
            data: {
                quadrants: customQuadrants.map((q) => ({...q, visible: false})),
            },
        });
        expect(allHiddenRes.status()).toBe(400);

        // Reject whitespace title
        const blankTitleRes = await request.patch("/api/tasklist/quadrants", {
            data: {
                quadrants: [
                    {name: "Own", displayTitle: "   ", position: 0, visible: true},
                    ...customQuadrants.filter((q) => q.name !== "Own"),
                ],
            },
        });
        expect(blankTitleRes.status()).toBe(400);

        // Reject non-matrix list name
        const backlogRenameRes = await request.patch("/api/tasklist/quadrants", {
            data: {
                quadrants: [
                    {name: "Backlog", displayTitle: "Custom", position: 0, visible: true},
                    ...customQuadrants.filter((q) => q.name !== "Own"),
                ],
            },
        });
        expect(backlogRenameRes.status()).toBe(400);

        // Reject fewer than 4 quadrants
        const incompleteRes = await request.patch("/api/tasklist/quadrants", {
            data: {quadrants: customQuadrants.slice(0, 3)},
        });
        expect(incompleteRes.status()).toBe(400);

        // Restore defaults
        const resetRes = await request.patch("/api/tasklist/quadrants", {
            data: {quadrants: DEFAULT_QUADRANTS},
        });
        expect(resetRes.status()).toBe(200);
        quadrantsModified = false;
    });
});
