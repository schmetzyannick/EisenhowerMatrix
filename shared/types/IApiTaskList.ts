import {TaskListEnum} from "./TaskListEnum";
/**
 * Represents a tasklist.
 */
export interface IApiTaskList {
    /**
     * The name of the tasklist.
     */
    name: TaskListEnum;
    /**
     * List of tasks.
     * [frontendId, text, done state, priorityInList]
     */
    tasks: Array<[string, string, boolean, number]>;
    /**
     * Optional user-customized display title for the tasklist.
     */
    displayTitle?: string;
    /**
     * Optional zero-based slot index for matrix quadrants (null for side lists).
     */
    position?: number | null;
    /**
     * Optional visibility flag indicating whether the quadrant is shown.
     */
    visible?: boolean;
}
