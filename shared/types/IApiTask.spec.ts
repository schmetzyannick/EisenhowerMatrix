import {describe, expect, it} from "vitest";
import {isIApiTask, isValidDueDate} from "./IApiTask";
import {TaskListEnum} from "./TaskListEnum";

describe("isValidDueDate", () => {
    it("should accept null and valid YYYY-MM-DD calendar dates including leap years", () => {
        expect(isValidDueDate(null)).toBe(true);
        expect(isValidDueDate("2026-12-13")).toBe(true);
        expect(isValidDueDate("2024-02-29")).toBe(true);
        expect(isValidDueDate("2000-02-29")).toBe(true);
        expect(isValidDueDate("2026-01-31")).toBe(true);
    });

    it("should reject non-null non-strings and malformed date strings", () => {
        expect(isValidDueDate(undefined)).toBe(false);
        expect(isValidDueDate(123)).toBe(false);
        expect(isValidDueDate(false)).toBe(false);
        expect(isValidDueDate("")).toBe(false);
        expect(isValidDueDate("not-a-date")).toBe(false);
        expect(isValidDueDate("2026-1-05")).toBe(false);
        expect(isValidDueDate("2026/12/13")).toBe(false);
        expect(isValidDueDate("2026-12-13T00:00:00Z")).toBe(false);
    });

    it("should reject non-existent calendar dates", () => {
        expect(isValidDueDate("2026-02-30")).toBe(false);
        expect(isValidDueDate("2026-02-29")).toBe(false);
        expect(isValidDueDate("1900-02-29")).toBe(false);
        expect(isValidDueDate("2026-04-31")).toBe(false);
        expect(isValidDueDate("2026-13-01")).toBe(false);
        expect(isValidDueDate("2026-00-10")).toBe(false);
        expect(isValidDueDate("2026-01-00")).toBe(false);
    });
});

describe("isIApiTask", () => {
    it("should return true for a valid 5-tuple IApiTask with null dueDate", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Write unit tests", false, 0, null],
            }),
        ).toBe(true);
    });

    it("should return true for a completed task with positive priority and YYYY-MM-DD dueDate", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Done,
                task: ["task-2", "Completed task", true, 5, "2026-12-31"],
            }),
        ).toBe(true);
    });

    it("should return false for null and undefined", () => {
        expect(isIApiTask(null)).toBe(false);
        expect(isIApiTask(undefined)).toBe(false);
    });

    it("should return false for non-object primitives and arrays", () => {
        expect(isIApiTask("task")).toBe(false);
        expect(isIApiTask(42)).toBe(false);
        expect(isIApiTask(true)).toBe(false);
        expect(isIApiTask([])).toBe(false);
    });

    it("should return false when required fields are missing", () => {
        expect(isIApiTask({})).toBe(false);
        expect(isIApiTask({name: TaskListEnum.Now})).toBe(false);
        expect(isIApiTask({task: ["id", "desc", false, 1, null]})).toBe(false);
    });

    it("should return false when task is not an array", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Own,
                task: "not-an-array",
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Own,
                task: null,
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Own,
                task: {0: "id", 1: "desc", 2: false, 3: 0, 4: null},
            }),
        ).toBe(false);
    });

    it("should return false when task tuple length is not 5 (including legacy 4-tuples)", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: [],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Legacy 4-tuple", false, 0],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Extra element", false, 1, null, "extra"],
            }),
        ).toBe(false);
    });

    it("should return false when task tuple elements have wrong types or invalid dueDate", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: [123, "desc", false, 0, null],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", 456, false, 0, null],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", "false", 0, null],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", false, "0", null],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", false, 0, "2026-02-30"],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", false, 0, "not-a-date"],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", false, 0, 123],
            }),
        ).toBe(false);
    });
});
