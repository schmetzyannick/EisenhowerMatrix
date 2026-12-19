import {isDevMode} from '@angular/core';
import {IApiTask} from '../../../shared/types/IApiTask';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';
import {AppComponent} from '../app/app.component';
import {TaskPersistenceUtils} from './TaskPersistenceUtils';
import {TaskSection} from './TaskSection';

describe('TaskPersistenceUtils', () => {
    const expectedPrefix = isDevMode() ? 'http://localhost:4200/' : window.location.origin + '/';
    let fetchSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            json: async () => ({taskLists: []}),
        } as Response);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should send PUT request on addTask()', async () => {
        const task: IApiTask = {
            name: TaskListEnum.Backlog,
            task: ['Task0', 'Buy milk', false, 0, null],
        };

        await TaskPersistenceUtils.addTask(task);

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(fetchSpy).toHaveBeenCalledWith(expectedPrefix + 'api/task', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({task}),
        });
    });

    it('should send DELETE request on removeTask()', async () => {
        const task: IApiTask = {
            name: TaskListEnum.Trash,
            task: ['Task1', '', false, -1, null],
        };

        await TaskPersistenceUtils.removeTask(task);

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(fetchSpy).toHaveBeenCalledWith(expectedPrefix + 'api/task', {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({task}),
        });
    });

    it('should send PATCH request on updateTask()', async () => {
        const task: IApiTask = {
            name: TaskListEnum.Now,
            task: ['Task2', 'Updated text', true, 1, '2026-12-20'],
        };

        await TaskPersistenceUtils.updateTask(task);

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(fetchSpy).toHaveBeenCalledWith(expectedPrefix + 'api/task', {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({task}),
        });
    });

    it('should send POST request on moveTask()', async () => {
        const newTask: IApiTask = {
            name: TaskListEnum.Done,
            task: ['Task3', 'Finished', true, 0, '2026-12-31'],
        };

        await TaskPersistenceUtils.moveTask(TaskListEnum.Own, newTask);

        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(fetchSpy).toHaveBeenCalledWith(expectedPrefix + 'api/task', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                oldListName: TaskListEnum.Own,
                task: newTask,
            }),
        });
    });

    it('should bootstrap all 6 sections when DB returns no taskLists', async () => {
        const sections = [
            new TaskSection(TaskListEnum.Done),
            new TaskSection(TaskListEnum.Backlog),
            new TaskSection(TaskListEnum.Now),
            new TaskSection(TaskListEnum.Own),
            new TaskSection(TaskListEnum.Delegate),
            new TaskSection(TaskListEnum.Trash),
        ];

        const matrixStub = {
            doneSection: sections[0],
            backLogSection: sections[1],
            nowSection: sections[2],
            ownSection: sections[3],
            delegateSection: sections[4],
            trashSection: sections[5],
        } as unknown as AppComponent;

        const result = await TaskPersistenceUtils.loadAllTaskSections(sections, matrixStub);

        expect(result.counter).toBe(0);
        expect(result.listRefs).toEqual([
            {sectionTitle: TaskListEnum.Backlog, taskList: []},
            {sectionTitle: TaskListEnum.Trash, taskList: []},
            {sectionTitle: TaskListEnum.Delegate, taskList: []},
            {sectionTitle: TaskListEnum.Now, taskList: []},
            {sectionTitle: TaskListEnum.Own, taskList: []},
            {sectionTitle: TaskListEnum.Done, taskList: []},
        ]);
        expect(fetchSpy).toHaveBeenCalledTimes(7);
        expect(fetchSpy).toHaveBeenNthCalledWith(1, expectedPrefix + 'api/tasklist');
        for (let i = 0; i < 6; i++) {
            expect(fetchSpy).toHaveBeenNthCalledWith(i + 2, expectedPrefix + 'api/tasklist', {
                method: 'PUT',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({listName: result.listRefs[i].sectionTitle}),
            });
        }
    });

    it('should load, migrate, re-index, sort existing tasks and preserve dueDate from DB', async () => {
        fetchSpy.mockResolvedValueOnce({
            json: async () => ({
                taskLists: [
                    {
                        name: TaskListEnum.Backlog,
                        tasks: [
                            ['LegacyA', 'Later item', false, 5, '2026-12-20'],
                            ['LegacyB', 'Migrated item', true, -1, null],
                        ],
                    },
                ],
            }),
        } as Response);

        const sections = [new TaskSection(TaskListEnum.Backlog), new TaskSection(TaskListEnum.Done)];
        const matrixStub = {} as AppComponent;

        const result = await TaskPersistenceUtils.loadAllTaskSections(sections, matrixStub);

        expect(result.counter).toBe(3);
        expect(sections[0].taskList).toEqual([
            ['Task2', 'Migrated item', true, 2, null],
            ['Task1', 'Later item', false, 5, '2026-12-20'],
        ]);
        expect(fetchSpy).toHaveBeenCalledTimes(5);
        expect(fetchSpy).toHaveBeenNthCalledWith(1, expectedPrefix + 'api/tasklist');
        expect(fetchSpy).toHaveBeenNthCalledWith(2, expectedPrefix + 'api/task', {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                task: {name: TaskListEnum.Backlog, task: ['LegacyA', 'Later item', false, 5, '2026-12-20']},
            }),
        });
        expect(fetchSpy).toHaveBeenNthCalledWith(3, expectedPrefix + 'api/task', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                task: {name: TaskListEnum.Backlog, task: ['Task1', 'Later item', false, 5, '2026-12-20']},
            }),
        });
        expect(fetchSpy).toHaveBeenNthCalledWith(4, expectedPrefix + 'api/task', {
            method: 'DELETE',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                task: {name: TaskListEnum.Backlog, task: ['LegacyB', 'Migrated item', true, 2, null]},
            }),
        });
        expect(fetchSpy).toHaveBeenNthCalledWith(5, expectedPrefix + 'api/task', {
            method: 'PUT',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({
                task: {name: TaskListEnum.Backlog, task: ['Task2', 'Migrated item', true, 2, null]},
            }),
        });
    });
});
