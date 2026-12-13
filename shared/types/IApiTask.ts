import {TaskListEnum} from "./TaskListEnum";

const ISO_DATE_ONLY_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Wire tuple representing a single task: [frontendId, text, doneState, priorityInList, dueDate].
 */
export type ApiTaskTuple = [string, string, boolean, number, string | null];

/**
 * Checks whether a value is null or a valid calendar date string in YYYY-MM-DD format.
 * @param value Value to validate.
 * @returns True when value is null or a real YYYY-MM-DD calendar date.
 */
export function isValidDueDate(value: unknown): value is string | null {
    if (value === null) {
        return true;
    }
    if (typeof value !== "string" || !ISO_DATE_ONLY_PATTERN.test(value)) {
        return false;
    }
    const [year, month, day] = value.split("-").map(Number);
    const parsed = new Date(Date.UTC(year, month - 1, day));
    parsed.setUTCFullYear(year);
    return parsed.getUTCFullYear() === year && parsed.getUTCMonth() === month - 1 && parsed.getUTCDate() === day;
}

/**
 * Checks if it is a valid task.
 * @param obj Candidate payload to validate.
 * @returns True when obj conforms to IApiTask.
 */
export function isIApiTask(obj: unknown): obj is IApiTask {
    return (
        typeof obj === "object" &&
        obj !== null &&
        "name" in obj &&
        "task" in obj &&
        Array.isArray((obj as {task: unknown[]}).task) &&
        (obj as {task: unknown[]}).task.length === 5 &&
        typeof (obj as {task: unknown[]}).task[0] === "string" &&
        typeof (obj as {task: unknown[]}).task[1] === "string" &&
        typeof (obj as {task: unknown[]}).task[2] === "boolean" &&
        typeof (obj as {task: unknown[]}).task[3] === "number" &&
        isValidDueDate((obj as {task: unknown[]}).task[4])
    );
}

/**
 * Represents a task and its list name.
 */
export interface IApiTask {
    /**
     * The name of the tasklist.
     */
    name: TaskListEnum;
    /**
     * Task tuple: [frontendId, text, doneState, priorityInList, dueDate].
     */
    task: ApiTaskTuple;
}
