import {ApiTaskTuple} from "./IApiTask";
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
     * List of tasks as 5-tuples: [frontendId, text, doneState, priorityInList, dueDate].
     */
    tasks: ApiTaskTuple[];
}
