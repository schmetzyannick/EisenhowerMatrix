import {expect, Locator, Page, test} from "@playwright/test";

interface IApiTaskListPayload {
    name: string;
    tasks: [string, string, boolean, number, string | null][];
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
                                    task: [task[0], "", false, 0, null],
                                },
                            },
                        });
                    }
                }
            }
        }
        createdTaskId = null;
        smokeDescriptionPrefix = null;
    });

    test("creates, edits, sets/clears due date, drags across quadrants, toggles Done/Backlog, persists across reload, and deletes a task card", async ({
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

        // 1. Create a new card in Backlog (AC-1: default dueDate is null, no pill)
        const [putResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PUT"),
            page.locator("#backlog .titleContainer button").click(),
        ]);
        expect(putResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        const putPayload = putResponse.request().postDataJSON() as {
            task: {task: [string, string, boolean, number, string | null]};
        };
        createdTaskId = putPayload.task.task[0];
        expect(putPayload.task.task[4]).toBeNull();

        const backlogCard = page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`);
        await expect(backlogCard).toBeVisible();
        await expect(backlogCard.locator(".dueDatePill")).toHaveCount(0);

        // 2. Edit the card description and set today's due date via Material Datepicker (AC-2, AC-4)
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

        await backlogCard.locator('button[aria-label="Set due date"]').click();
        const todayCell = page.locator("mat-calendar .mat-calendar-body-today").locator("..");
        const [dueDatePatchResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PATCH"),
            todayCell.click(),
        ]);
        expect(dueDatePatchResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        await expect(backlogCard.locator(".dueDatePill")).toBeVisible();
        await expect(backlogCard).toHaveClass(/due-today/);

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#backlog", editedText);
        await expect(page.locator(`#backlog .taskContainer[id="${createdTaskId}"] .dueDatePill`)).toBeVisible();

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
        await expect(page.locator(`#now .taskContainer[id="${createdTaskId}"] .dueDatePill`)).toBeVisible();
        await expect(page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`)).toHaveCount(0);

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#now", editedText);

        // 4. Check the task checkbox in Now -> moves card to Done, suppresses urgency highlight (AC-4), persists across reload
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
        await expect(cardInDone.locator(".dueDatePill")).toBeVisible();
        await expect(cardInDone).not.toHaveClass(/due-today/);

        await page.reload();
        await page.waitForLoadState("networkidle");
        createdTaskId = await findCardIdByText(page, "#done", editedText);
        await expect(
            page.locator(`#done .taskContainer[id="${createdTaskId}"] mat-checkbox input[type="checkbox"]`),
        ).toBeChecked();

        // 5. Uncheck the task checkbox in Done -> moves card back to Backlog, then clear due date (AC-3)
        const [backlogMoveResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "POST"),
            page.locator(`#done .taskContainer[id="${createdTaskId}"] mat-checkbox`).click(),
        ]);
        expect(backlogMoveResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");

        const cardBackInBacklog = page.locator(`#backlog .taskContainer[id="${createdTaskId}"]`);
        await expect(cardBackInBacklog).toBeVisible();
        await expect(cardBackInBacklog.locator('mat-checkbox input[type="checkbox"]')).not.toBeChecked();

        const [clearDueResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "PATCH"),
            cardBackInBacklog.locator('button[aria-label="Clear due date"]').click(),
        ]);
        expect(clearDueResponse.status()).toBe(200);
        await page.waitForLoadState("networkidle");
        await expect(cardBackInBacklog.locator(".dueDatePill")).toHaveCount(0);

        // 6. Delete the smoke card and verify deletion persists across reload
        const [deleteResponse] = await Promise.all([
            page.waitForResponse((res) => res.url().includes("/api/task") && res.request().method() === "DELETE"),
            cardBackInBacklog.locator('button[aria-label="Delete task"]').click(),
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
});
