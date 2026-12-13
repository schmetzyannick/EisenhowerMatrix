import {expect, Locator, Page, test} from "@playwright/test";

interface IApiTaskListPayload {
    name: string;
    tasks: [string, string, boolean, number][];
}

async function findCardIdByText(page: Page, sectionSelector: string, text: string): Promise<string> {
    let foundId: string | null = null;
    await expect
        .poll(async () => {
            foundId = await page.locator(`${sectionSelector} .taskContainer`).evaluateAll(
                (els, expected) =>
                    els.find((el) => el.querySelector("textarea")?.value === expected)?.getAttribute("id") ?? null,
                text,
            );
            return foundId;
        })
        .not.toBeNull();
    return foundId!;
}

async function dragCardToSection(page: Page, sourceCard: Locator, targetDropSection: Locator): Promise<void> {
    const srcBox = await sourceCard.boundingBox();
    const dstBox = await targetDropSection.boundingBox();
    if (!srcBox || !dstBox) {
        throw new Error("Could not determine bounding box for drag-and-drop");
    }

    const startX = srcBox.x + srcBox.width / 2;
    const startY = srcBox.y + srcBox.height / 2;
    const endX = dstBox.x + dstBox.width / 2;
    const endY = dstBox.y + Math.min(40, dstBox.height / 2);

    await page.mouse.move(startX, startY);
    await page.mouse.down();
    // Angular CDK drag requires a small pointer movement to cross dragStartThreshold
    await page.mouse.move(startX + 10, startY + 10, {steps: 5});
    await page.mouse.move(endX, endY, {steps: 20});
    await page.mouse.up();
}

test.describe("Eisenhower Matrix Interactive Card Smoke Tests", () => {
    let createdTaskId: string | null = null;
    let smokeDescriptionPrefix: string | null = null;

    test.afterEach(async ({request}) => {
        const res = await request.get("/api/tasklist");
        if (res.ok()) {
            const data = (await res.json()) as {taskLists: IApiTaskListPayload[]};
            for (const list of data.taskLists) {
                for (const task of list.tasks) {
                    const matchesId = createdTaskId !== null && task[0] === createdTaskId;
                    const matchesSmokeDesc =
                        (smokeDescriptionPrefix !== null && task[1] === smokeDescriptionPrefix) ||
                        task[1].startsWith("Smoke Card ");
                    if (matchesId || matchesSmokeDesc) {
                        await request.delete("/api/task", {
                            data: {
                                task: {
                                    name: list.name,
                                    task: [task[0], "", false, 0],
                                },
                            },
                        });
                    }
                }
            }
        }
        createdTaskId = null;
        smokeDescriptionPrefix = null;

        await request
            .patch("/api/tasklist/quadrants", {
                data: {
                    quadrants: [
                        {name: "Own", displayTitle: "Own", position: 0, visible: true},
                        {name: "Now", displayTitle: "Now", position: 1, visible: true},
                        {name: "Trash", displayTitle: "Trash", position: 2, visible: true},
                        {name: "Delegate", displayTitle: "Delegate", position: 3, visible: true},
                    ],
                },
            })
            .catch(() => undefined);
    });

    test("creates, edits, drags across quadrants, toggles Done/Backlog, persists across reload, and deletes a task card", async ({
        page,
    }) => {
        const consoleErrors: string[] = [];
        const pageErrors: string[] = [];
        const consoleWarnings: string[] = [];

        page.on("console", (msg) => {
            if (msg.type() === "error") {
                consoleErrors.push(msg.text());
            } else if (msg.type() === "warning") {
                consoleWarnings.push(msg.text());
            }
        });
        page.on("pageerror", (err) => pageErrors.push(err.message));

        await page.goto("/");
        await expect(page.locator("#appContainer")).toBeVisible();
        await page.waitForLoadState("networkidle");

        // Verify all 6 Eisenhower Matrix sections are rendered
        for (const sectionId of ["#backlog", "#now", "#delegate", "#own", "#trash", "#done"]) {
            await expect(page.locator(sectionId)).toBeVisible();
        }

        // 1. Create a new card in Backlog
        const [putResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PUT"),
            page.locator("#backlog .titleContainer button").click(),
        ]);
        expect(putResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        const putPayload = putResponse.request().postDataJSON() as {task: {task: [string, string, boolean, number]}};
        createdTaskId = putPayload.task.task[0];

        const backlogCard = page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`);
        await expect(backlogCard).toBeVisible();

        // 2. Edit the card description and verify reload persistence
        const editedText = `Smoke Card ${Date.now()}`;
        smokeDescriptionPrefix = editedText;
        const textarea = backlogCard.locator("textarea");
        const [patchResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PATCH"),
            (async () => {
                await textarea.fill(editedText);
                await textarea.blur();
            })(),
        ]);
        expect(patchResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#backlog", editedText);

        // 3. Drag the card from Backlog into Now and verify reload persistence
        const cardInBacklog = page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`);
        const nowDropSection = page.locator("#now .dropSection");
        const [moveResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "POST"),
            dragCardToSection(page, cardInBacklog, nowDropSection),
        ]);
        expect(moveResponse.status()).toBe(200);
        // Wait for MatrixComponent.updatePositions() PATCH requests to finish before reloading
        await page.waitForLoadState("networkidle");

        await expect(page.locator(`#now .taskContainer[id="${createdTaskId}"]`)).toBeVisible();
        await expect(page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`)).toHaveCount(0);

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#now", editedText);

        // 4. Check the task checkbox in Now -> moves card to Done and persists across reload
        const cardInNow = page.locator(`#now .taskContainer[id="${createdTaskId}"]`);
        const [doneMoveResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "POST"),
            cardInNow.locator("mat-checkbox").click(),
        ]);
        expect(doneMoveResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        const cardInDone = page.locator(`#done .taskContainer[id="${createdTaskId}"]`);
        await expect(cardInDone).toBeVisible();
        await expect(cardInDone.locator('mat-checkbox input[type="checkbox"]')).toBeChecked();

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#done", editedText);
        await expect(
            page.locator(`#done .taskContainer[id="${createdTaskId}"] mat-checkbox input[type="checkbox"]`),
        ).toBeChecked();

        // 5. Uncheck the task checkbox in Done -> moves card back to Backlog
        const [backlogMoveResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "POST"),
            page.locator(`#done .taskContainer[id="${createdTaskId}"] mat-checkbox`).click(),
        ]);
        expect(backlogMoveResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        const cardBackInBacklog = page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`);
        await expect(cardBackInBacklog).toBeVisible();
        await expect(cardBackInBacklog.locator('mat-checkbox input[type="checkbox"]')).not.toBeChecked();

        // 6. Delete the smoke card and verify deletion persists across reload
        const [deleteResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "DELETE"),
            cardBackInBacklog.locator("button").click(),
        ]);
        expect(deleteResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        await expect(page.locator(`.taskContainer[id="${createdTaskId}"]`)).toHaveCount(0);
        await page.reload();
        await page.waitForLoadState("networkidle");
        const remainingMatching = await page.locator(".taskContainer").evaluateAll(
            (els, expected) => els.filter((el) => el.querySelector("textarea")?.value === expected).length,
            editedText,
        );
        expect(remainingMatching).toBe(0);

        createdTaskId = null;
        smokeDescriptionPrefix = null;

        expect(consoleErrors).toEqual([]);
        expect(pageErrors).toEqual([]);
        expect(consoleWarnings.filter((w) => w.includes("NG01354"))).toEqual([]);
    });

    test("customizes quadrant titles, order, and visibility, preserves hidden tasks, and supports task ops, cancel, and reset", async ({
        page,
    }) => {
        await page.goto("/");
        await expect(page.locator("#appContainer")).toBeVisible();
        await page.waitForLoadState("networkidle");

        // AC-1: Default titles & order in .matrixGrid
        await expect(page.locator(".matrixGrid")).toHaveAttribute("data-visible-count", "4");
        await expect(page.locator(".matrixGrid .card h2")).toHaveText(["Own", "Now", "Trash", "Delegate"]);

        // Create a task in Trash so we can verify hidden tasks are preserved (AC-8)
        const [trashPutRes] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PUT"),
            page.locator("#trash .titleContainer button").click(),
        ]);
        expect(trashPutRes.status()).toBe(200);
        const trashPutPayload = trashPutRes.request().postDataJSON() as {task: {task: [string, string, boolean, number]}};
        const trashTaskId = trashPutPayload.task.task[0];
        const trashTaskText = `Smoke Card Hidden ${Date.now()}`;
        smokeDescriptionPrefix = trashTaskText;
        const trashTextarea = page.locator(`#trash .taskContainer[id="${trashTaskId}"] textarea`);
        await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PATCH"),
            (async () => {
                await trashTextarea.fill(trashTaskText);
                await trashTextarea.blur();
            })(),
        ]);
        await page.waitForLoadState("networkidle");

        // AC-6: Cancel discards edits without sending PATCH
        let patchCallsOnCancel = 0;
        const trackPatch = (req: {url: () => string; method: () => string}): void => {
            if (req.url().includes("/api/tasklist/quadrants") && req.method() === "PATCH") {
                patchCallsOnCancel++;
            }
        };
        page.on("request", trackPatch);

        await page.locator("#quadrantSettingsBtn").click();
        await expect(page.locator("#quadrant-title-Now")).toBeVisible();
        await page.locator("#quadrant-title-Now").fill("Should Not Save");
        await page.locator("#cancelQuadrantsBtn").click();
        await expect(page.locator("#quadrant-title-Now")).toHaveCount(0);
        expect(patchCallsOnCancel).toBe(0);
        await expect(page.locator("#now h2")).toHaveText("Now");
        page.off("request", trackPatch);

        // AC-2, AC-3, AC-8: Rename Now, move Delegate up twice (to slot 1), hide Trash, and Save
        await page.locator("#quadrantSettingsBtn").click();
        await page.locator("#quadrant-title-Now").fill("Urgent & Important");
        await page.locator("#quadrant-title-Own").fill("Schedule");
        await page.locator('button[aria-label="Move Delegate up"]').click();
        await page.locator('button[aria-label="Move Delegate up"]').click();
        await page.locator('#quadrant-visible-Trash button[role="switch"]').click();

        // AC-7: Invalid title disables Save button
        await page.locator("#quadrant-title-Delegate").fill("   ");
        await expect(page.locator("#saveQuadrantsBtn")).toBeDisabled();
        await page.locator("#quadrant-title-Delegate").fill("Assign");
        await expect(page.locator("#saveQuadrantsBtn")).toBeEnabled();

        const [savePatchRes] = await Promise.all([
            page.waitForResponse(
                (res) => res.url().includes("/api/tasklist/quadrants") && res.request().method() === "PATCH",
            ),
            page.locator("#saveQuadrantsBtn").click(),
        ]);
        expect(savePatchRes.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        await expect(page.locator(".matrixGrid")).toHaveAttribute("data-visible-count", "3");
        await expect(page.locator("#trash")).toHaveCount(0);
        await expect(page.locator(".matrixGrid .card h2")).toHaveText(["Schedule", "Assign", "Urgent & Important"]);

        // Persist across full page reload
        await page.reload();
        await page.waitForLoadState("networkidle");
        await expect(page.locator(".matrixGrid")).toHaveAttribute("data-visible-count", "3");
        await expect(page.locator(".matrixGrid .card h2")).toHaveText(["Schedule", "Assign", "Urgent & Important"]);

        // AC-4: Task operations (add, edit, drag between renamed quadrants) work under canonical keys
        const [addNowRes] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PUT"),
            page.locator("#now .titleContainer button").click(),
        ]);
        expect(addNowRes.status()).toBe(200);
        const nowPutPayload = addNowRes.request().postDataJSON() as {task: {task: [string, string, boolean, number]}};
        createdTaskId = nowPutPayload.task.task[0];

        const renamedCardText = `Smoke Card Renamed ${Date.now()}`;
        const nowTextarea = page.locator(`#now .taskContainer[id="${createdTaskId}"] textarea`);
        await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PATCH"),
            (async () => {
                await nowTextarea.fill(renamedCardText);
                await nowTextarea.blur();
            })(),
        ]);
        await page.waitForLoadState("networkidle");

        await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "POST"),
            dragCardToSection(
                page,
                page.locator(`#now .taskContainer[id="${createdTaskId}"]`),
                page.locator("#own .dropSection"),
            ),
        ]);
        await page.waitForLoadState("networkidle");
        await expect(page.locator(`#own .taskContainer[id="${createdTaskId}"]`)).toBeVisible();

        // Delete the moved test card
        await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "DELETE"),
            page.locator(`#own .taskContainer[id="${createdTaskId}"] button`).click(),
        ]);
        createdTaskId = null;
        await page.waitForLoadState("networkidle");

        // AC-8: Minimum 1 visible guard & re-enabling Trash restores its tasks
        await page.locator("#quadrantSettingsBtn").click();
        await page.locator('#quadrant-visible-Own button[role="switch"]').click();
        await page.locator('#quadrant-visible-Delegate button[role="switch"]').click();
        await expect(page.locator('#quadrant-visible-Now button[role="switch"]')).toBeDisabled();
        await expect(page.locator(".minVisibleHint")).toContainText("At least 1 quadrant must remain visible");

        // AC-5: Reset to Defaults + Save restores all 4 quadrants and Trash task reappears
        await page.locator("#resetQuadrantsBtn").click();
        const [resetPatchRes] = await Promise.all([
            page.waitForResponse(
                (res) => res.url().includes("/api/tasklist/quadrants") && res.request().method() === "PATCH",
            ),
            page.locator("#saveQuadrantsBtn").click(),
        ]);
        expect(resetPatchRes.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        await expect(page.locator(".matrixGrid")).toHaveAttribute("data-visible-count", "4");
        await expect(page.locator(".matrixGrid .card h2")).toHaveText(["Own", "Now", "Trash", "Delegate"]);
        const restoredTrashId = await findCardIdByText(page, "#trash", trashTaskText);
        await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "DELETE"),
            page.locator(`#trash .taskContainer[id="${restoredTrashId}"] button`).click(),
        ]);
        smokeDescriptionPrefix = null;
    });
});
