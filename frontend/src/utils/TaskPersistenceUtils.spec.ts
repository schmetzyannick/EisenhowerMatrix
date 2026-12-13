import {isDevMode} from '@angular/core';
import {IApiTask} from '../../../shared/types/IApiTask';
import {IQuadrantConfig} from '../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';
import {AppComponent} from '../app/app.component';
import {TaskPersistenceUtils} from './TaskPersistenceUtils';
import {TaskSection} from './TaskSection';

describe('TaskPersistenceUtils', () => {
    const expectedPrefix = isDevMode() ? 'http://localhost:4200/' : window.location.origin + '/';
    let fetchSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(() => {
        fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValue({
            ok: true,
            status: 200,
            json: async () => ({taskLists: []}),
        } as Response);
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should send PUT request on addTask()', async () => {
        const task: IApiTask = {
            name: TaskListEnum.Backlog,
            task: ['Task0', 'Buy milk', false, 0],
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
            task: ['Task1', '', false, -1],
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
            task: ['Task2', 'Updated text', true, 1],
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
            task: ['Task3', 'Finished', true, 0],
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

    it('should bootstrap all 6 sections with default quadrant metadata when DB returns no taskLists', async () => {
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
            new TaskSection(TaskListEnum.Backlog, [], 'Backlog', null, true),
            new TaskSection(TaskListEnum.Trash, [], 'Trash', 2, true),
            new TaskSection(TaskListEnum.Delegate, [], 'Delegate', 3, true),
            new TaskSection(TaskListEnum.Now, [], 'Now', 1, true),
            new TaskSection(TaskListEnum.Own, [], 'Own', 0, true),
            new TaskSection(TaskListEnum.Done, [], 'Done', null, true),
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

    it('should load, migrate, re-index, and sort existing tasks while hydrating quadrant metadata and defaults', async () => {
        fetchSpy.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({
                taskLists: [
                    {
                        name: TaskListEnum.Backlog,
                        tasks: [
                            ['LegacyA', 'Later item', false, 5],
                            ['LegacyB', 'Migrated item', true, -1],
                        ],
                    },
                    {
                        name: TaskListEnum.Now,
                        displayTitle: 'Urgent & Important',
                        position: 3,
                        visible: false,
                        tasks: [],
                    },
                    {
                        name: TaskListEnum.Own,
                        tasks: [],
                    },
                ],
            }),
        } as Response);

        const sections = [
            new TaskSection(TaskListEnum.Backlog),
            new TaskSection(TaskListEnum.Done),
            new TaskSection(TaskListEnum.Now),
            new TaskSection(TaskListEnum.Own),
        ];
        const matrixStub = {} as AppComponent;

        const result = await TaskPersistenceUtils.loadAllTaskSections(sections, matrixStub);

        expect(result.counter).toBe(3);
        expect(sections[0].taskList).toEqual([
            ['Task2', 'Migrated item', true, 2],
            ['Task1', 'Later item', false, 5],
        ]);
        expect(sections[0].displayTitle).toBe('Backlog');
        expect(sections[0].position).toBeNull();
        expect(sections[0].visible).toBe(true);

        expect(sections[2].displayTitle).toBe('Urgent & Important');
        expect(sections[2].position).toBe(3);
        expect(sections[2].visible).toBe(false);

        expect(sections[3].displayTitle).toBe('Own');
        expect(sections[3].position).toBe(0);
        expect(sections[3].visible).toBe(true);

        expect(fetchSpy).toHaveBeenCalledTimes(5);
    });

    it('should send PATCH api/tasklist/quadrants on saveQuadrantConfigs() and return saved quadrants', async () => {
        const quadrants: IQuadrantConfig[] = [
            {name: TaskListEnum.Delegate, displayTitle: 'Delegate', position: 0, visible: true},
            {name: TaskListEnum.Now, displayTitle: 'Do First', position: 1, visible: true},
            {name: TaskListEnum.Own, displayTitle: 'Schedule', position: 2, visible: true},
            {name: TaskListEnum.Trash, displayTitle: 'Eliminate', position: 3, visible: false},
        ];
        fetchSpy.mockResolvedValueOnce({
            ok: true,
            status: 200,
            json: async () => ({quadrants}),
        } as Response);

        const saved = await TaskPersistenceUtils.saveQuadrantConfigs(quadrants);

        expect(saved).toEqual(quadrants);
        expect(fetchSpy).toHaveBeenCalledTimes(1);
        expect(fetchSpy).toHaveBeenCalledWith(expectedPrefix + 'api/tasklist/quadrants', {
            method: 'PATCH',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({quadrants}),
        });
    });

    it('should throw an error when saveQuadrantConfigs() receives a non-OK HTTP response', async () => {
        const quadrants: IQuadrantConfig[] = [
            {name: TaskListEnum.Own, displayTitle: 'Own', position: 0, visible: false},
            {name: TaskListEnum.Now, displayTitle: 'Now', position: 1, visible: false},
            {name: TaskListEnum.Trash, displayTitle: 'Trash', position: 2, visible: false},
            {name: TaskListEnum.Delegate, displayTitle: 'Delegate', position: 3, visible: false},
        ];
        fetchSpy.mockResolvedValueOnce({
            ok: false,
            status: 400,
            json: async () => ({error: 'Invalid quadrant update payload'}),
        } as Response);

        await expect(TaskPersistenceUtils.saveQuadrantConfigs(quadrants)).rejects.toThrow(
            'Invalid quadrant update payload',
        );
    });
});
