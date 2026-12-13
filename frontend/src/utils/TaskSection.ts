import {ApiTaskTuple} from '../../../shared/types/IApiTask';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';

/**
 * Holds infomation about a task list.
 */
export class TaskSection {
    /**
     * Corresponding list section title.
     */
    public sectionTitle: TaskListEnum;
    /**
     * Tasks list of the section with following tuples:
     * [TaskId, Text, Done state, priorityInList, dueDate]
     */
    public taskList: ApiTaskTuple[];

    /**
     * @param title Section title.
     * @param list Task list.
     */
    constructor(title: TaskListEnum, list: ApiTaskTuple[] = []) {
        this.sectionTitle = title;
        this.taskList = list;
    }
}
