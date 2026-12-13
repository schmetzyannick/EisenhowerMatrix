import {isDevMode} from '@angular/core';
import {IApiTask} from '../../../shared/types/IApiTask';
import {IApiTaskList} from '../../../shared/types/IApiTaskList';
import {DEFAULT_QUADRANT_POSITIONS, IQuadrantConfig, MATRIX_QUADRANTS} from '../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';
import {AppComponent} from '../app/app.component';
import {TaskSection} from './TaskSection';

/**
 * TaskPersistenceUtils.
 */
export class TaskPersistenceUtils {
    /**
     * Api call to add a task.
     * @param task Task to add.
     */
    public static async addTask(task: IApiTask): Promise<void> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        await fetch(serverHost + 'api/task', {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                task,
            }),
        });
    }

    /**
     * Api call to delete a task.
     * @param task Task to delete.
     */
    public static async removeTask(task: IApiTask): Promise<void> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        await fetch(serverHost + 'api/task', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                task,
            }),
        });
    }

    /**
     * Api call to update a task.
     * @param task Task to update.
     */
    public static async updateTask(task: IApiTask): Promise<void> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        await fetch(serverHost + 'api/task', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                task: task,
            }),
        });
    }

    /**
     * Relate a task to another tasklist table.
     * @param oldTaskListName Name of the previous list.
     * @param newTask The task, containing the new list name and new position.
     */
    public static async moveTask(oldTaskListName: string, newTask: IApiTask): Promise<void> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        await fetch(serverHost + 'api/task', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                oldListName: oldTaskListName,
                task: newTask,
            }),
        });
    }

    /**
     * Persists customized quadrant titles, positions, and visibility via PATCH /api/tasklist/quadrants.
     * @param quadrants Complete array of 4 matrix quadrant configurations.
     * @returns Updated quadrant configurations persisted by the backend.
     */
    public static async saveQuadrantConfigs(quadrants: IQuadrantConfig[]): Promise<IQuadrantConfig[]> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        const response = await fetch(serverHost + 'api/tasklist/quadrants', {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                quadrants,
            }),
        });
        if (!response.ok) {
            const errorBody = (await response.json().catch(() => ({}))) as {error?: string};
            throw new Error(errorBody.error || `Failed to save quadrant settings (${response.status})`);
        }
        const body = (await response.json()) as {quadrants: IQuadrantConfig[]};
        return body.quadrants;
    }

    /**
     * Load all tasks from the backend.
     * @param sections Sections, to lkoad the tasks for.
     * @param matrix Component, to load the tasks into.
     * @returns Hydrated sections and next task counter.
     */
    public static async loadAllTaskSections(
        sections: TaskSection[],
        matrix: AppComponent,
    ): Promise<{listRefs: TaskSection[]; counter: number}> {
        let counter = 1;
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        const taskListsResp = await fetch(serverHost + 'api/tasklist');
        const taskLists = (await taskListsResp.json()).taskLists as IApiTaskList[];
        if (taskLists.length === 0) {
            const listNames = [
                matrix.backLogSection.sectionTitle,
                matrix.trashSection.sectionTitle,
                matrix.delegateSection.sectionTitle,
                matrix.nowSection.sectionTitle,
                matrix.ownSection.sectionTitle,
                matrix.doneSection.sectionTitle,
            ];
            return await TaskPersistenceUtils.createSections(listNames);
        }
        for (const section of taskLists) {
            const frontendSection = sections.find((s) => s.sectionTitle === section.name);
            if (frontendSection !== undefined) {
                TaskPersistenceUtils.hydrateSectionMetadata(frontendSection, section);
                counter = await TaskPersistenceUtils.hydrateSectionTasks(frontendSection, section, counter);
            }
        }
        return {listRefs: sections, counter: counter};
    }

    private static hydrateSectionMetadata(frontendSection: TaskSection, section: IApiTaskList): void {
        const isMatrix = MATRIX_QUADRANTS.includes(section.name);
        frontendSection.displayTitle = isMatrix ? (section.displayTitle ?? section.name) : section.name;
        frontendSection.position = isMatrix ? (section.position ?? DEFAULT_QUADRANT_POSITIONS[section.name]) : null;
        frontendSection.visible = isMatrix ? (section.visible ?? true) : true;
    }

    private static async hydrateSectionTasks(
        frontendSection: TaskSection,
        section: IApiTaskList,
        startCounter: number,
    ): Promise<number> {
        let counter = startCounter;
        for (let task of section.tasks) {
            if (task[3] === -1) {
                task[3] = counter;
            }
            await TaskPersistenceUtils.removeTask({name: section.name, task});
            task = ['Task' + counter, task[1], task[2], task[3]];
            frontendSection.taskList.push(task);
            await TaskPersistenceUtils.addTask({name: section.name, task});
            counter++;
        }
        frontendSection.taskList.sort((a, b) => a[3] - b[3]);
        return counter;
    }

    private static async createSections(
        listNames: TaskListEnum[],
    ): Promise<{listRefs: TaskSection[]; counter: number}> {
        const serverHost = TaskPersistenceUtils.getBackendUrlPrefix();
        for (const name of listNames) {
            await fetch(serverHost + 'api/tasklist', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    listName: name,
                }),
            });
        }
        const listRefs: TaskSection[] = listNames.map((list) => new TaskSection(list));
        return {
            listRefs,
            counter: 0,
        };
    }

    private static getBackendUrlPrefix(): string {
        if (isDevMode()) {
            return 'http://localhost:4200/';
        } else {
            return window.location.origin + '/';
        }
    }
}
