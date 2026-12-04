import {describe, expect, it} from "vitest";
import {isIApiTask} from "./IApiTask";
import {TaskListEnum} from "./TaskListEnum";

describe("isIApiTask", () => {
    it("should return true for a valid IApiTask object", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Write unit tests", false, 0],
            }),
        ).toBe(true);
    });

    it("should return true for a completed task with positive priority", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Done,
                task: ["task-2", "Completed task", true, 5],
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
        expect(isIApiTask({task: ["id", "desc", false, 1]})).toBe(false);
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
                task: {0: "id", 1: "desc", 2: false, 3: 0},
            }),
        ).toBe(false);
    });

    it("should return false when task tuple length is not 4", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: [],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Missing priority", false],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Backlog,
                task: ["task-1", "Extra element", false, 1, "extra"],
            }),
        ).toBe(false);
    });

    it("should return false when task tuple elements have wrong types", () => {
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: [123, "desc", false, 0],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", 456, false, 0],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", "false", 0],
            }),
        ).toBe(false);
        expect(
            isIApiTask({
                name: TaskListEnum.Delegate,
                task: ["id", "desc", false, "0"],
            }),
        ).toBe(false);
    });
});
