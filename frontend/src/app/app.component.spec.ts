import {CdkDragDrop} from '@angular/cdk/drag-drop';
import {provideZoneChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';
import {TaskPersistenceUtils} from '../utils/TaskPersistenceUtils';
import {AppComponent} from './app.component';

describe('AppComponent', () => {
    let component: AppComponent;
    let fixture: ComponentFixture<AppComponent>;
    let loadAllTaskSectionsSpy: ReturnType<typeof vi.spyOn>;
    let addTaskSpy: ReturnType<typeof vi.spyOn>;
    let removeTaskSpy: ReturnType<typeof vi.spyOn>;
    let updateTaskSpy: ReturnType<typeof vi.spyOn>;
    let moveTaskSpy: ReturnType<typeof vi.spyOn>;

    beforeEach(async () => {
        loadAllTaskSectionsSpy = vi
            .spyOn(TaskPersistenceUtils, 'loadAllTaskSections')
            .mockImplementation(async (sections) => ({
                listRefs: sections,
                counter: 0,
            }));
        addTaskSpy = vi.spyOn(TaskPersistenceUtils, 'addTask').mockResolvedValue(undefined);
        removeTaskSpy = vi.spyOn(TaskPersistenceUtils, 'removeTask').mockResolvedValue(undefined);
        updateTaskSpy = vi.spyOn(TaskPersistenceUtils, 'updateTask').mockResolvedValue(undefined);
        moveTaskSpy = vi.spyOn(TaskPersistenceUtils, 'moveTask').mockResolvedValue(undefined);

        await TestBed.configureTestingModule({
            imports: [AppComponent],
            providers: [provideZoneChangeDetection()],
        }).compileComponents();

        fixture = TestBed.createComponent(AppComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should initialize 6 task sections and load tasks on creation', () => {
        expect(component).toBeTruthy();
        expect(component.listRefs).toHaveLength(6);
        expect(component.listRefs.map((section) => section.sectionTitle)).toEqual([
            TaskListEnum.Done,
            TaskListEnum.Backlog,
            TaskListEnum.Now,
            TaskListEnum.Own,
            TaskListEnum.Delegate,
            TaskListEnum.Trash,
        ]);
        expect(loadAllTaskSectionsSpy).toHaveBeenCalledTimes(1);
    });

    it('should add a task to the matching section and persist it', () => {
        component.addTask(TaskListEnum.Backlog);

        expect(component.backLogSection.taskList).toEqual([['Task0', 'Task0', false, 0]]);
        expect(component.taskCounter).toBe(1);
        expect(addTaskSpy).toHaveBeenCalledTimes(1);
        expect(addTaskSpy).toHaveBeenCalledWith({
            name: TaskListEnum.Backlog,
            task: ['Task0', 'Task0', false, 0],
        });
    });

    it('should delete a task from the matching section and persist removal', () => {
        component.nowSection.taskList.push(['Task0', 'Urgent item', false, 0]);

        component.deleteTask([TaskListEnum.Now, 'Task0']);

        expect(component.nowSection.taskList).toEqual([]);
        expect(removeTaskSpy).toHaveBeenCalledTimes(1);
        expect(removeTaskSpy).toHaveBeenCalledWith({
            name: TaskListEnum.Now,
            task: ['Task0', '', false, -1],
        });
    });

    it('should update task description and persist update', () => {
        component.ownSection.taskList.push(['Task0', 'Old description', false, 0]);

        component.updateTask([TaskListEnum.Own, 'Task0', 'New description', 0]);

        expect(component.ownSection.taskList[0][1]).toBe('New description');
        expect(updateTaskSpy).toHaveBeenCalledTimes(1);
        expect(updateTaskSpy).toHaveBeenCalledWith({
            name: TaskListEnum.Own,
            task: ['Task0', 'New description', false, 0],
        });
    });

    it('should move a task from Backlog to Done when checked', () => {
        component.backLogSection.taskList.push(['Task0', 'Complete me', false, 0]);

        component.taskCheckBoxClicked([TaskListEnum.Backlog, 'Task0', true]);

        expect(component.backLogSection.taskList).toEqual([]);
        expect(component.doneSection.taskList).toEqual([['Task0', 'Complete me', true, 0]]);
        expect(moveTaskSpy).toHaveBeenCalledTimes(1);
        expect(moveTaskSpy).toHaveBeenCalledWith(TaskListEnum.Backlog, {
            name: TaskListEnum.Done,
            task: ['Task0', 'Complete me', true, 0],
        });
    });

    it('should move a task from Done to Backlog when unchecked', () => {
        component.doneSection.taskList.push(['Task1', 'Reopen me', true, 0]);

        component.taskCheckBoxClicked([TaskListEnum.Done, 'Task1', false]);

        expect(component.doneSection.taskList).toEqual([]);
        expect(component.backLogSection.taskList).toEqual([['Task1', 'Reopen me', false, 0]]);
        expect(moveTaskSpy).toHaveBeenCalledTimes(1);
        expect(moveTaskSpy).toHaveBeenCalledWith(TaskListEnum.Done, {
            name: TaskListEnum.Backlog,
            task: ['Task1', 'Reopen me', false, 0],
        });
    });

    it('should reorder tasks within the same section on drop() and update positions', async () => {
        component.backLogSection.taskList.push(['Task0', 'First', false, 0], ['Task1', 'Second', false, 1]);
        fixture.detectChanges();

        const backlogDropListEl = (fixture.nativeElement as HTMLElement).querySelector('#backlog .dropSection');
        expect(backlogDropListEl?.id).toBeTruthy();

        const container = {
            id: backlogDropListEl!.id,
            data: component.backLogSection.taskList,
        } as CdkDragDrop<[string, string, boolean, number][]>['container'];

        component.drop({
            previousContainer: container,
            container,
            previousIndex: 0,
            currentIndex: 1,
        } as CdkDragDrop<[string, string, boolean, number][]>);

        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(component.backLogSection.taskList).toEqual([
            ['Task1', 'Second', false, 0],
            ['Task0', 'First', false, 1],
        ]);
        expect(updateTaskSpy).toHaveBeenCalledTimes(2);
        expect(updateTaskSpy).toHaveBeenNthCalledWith(1, {
            name: TaskListEnum.Backlog,
            task: ['Task1', 'Second', false, 0],
        });
        expect(updateTaskSpy).toHaveBeenNthCalledWith(2, {
            name: TaskListEnum.Backlog,
            task: ['Task0', 'First', false, 1],
        });
    });

    it('should move task across sections on drop() and update positions', async () => {
        component.backLogSection.taskList.push(['Task0', 'Move me', false, 0]);
        fixture.detectChanges();

        const backlogDropListEl = (fixture.nativeElement as HTMLElement).querySelector('#backlog .dropSection');
        const nowDropListEl = (fixture.nativeElement as HTMLElement).querySelector('#now .dropSection');
        expect(backlogDropListEl?.id).toBeTruthy();
        expect(nowDropListEl?.id).toBeTruthy();

        const previousContainer = {
            id: backlogDropListEl!.id,
            data: component.backLogSection.taskList,
        } as CdkDragDrop<[string, string, boolean, number][]>['previousContainer'];

        const container = {
            id: nowDropListEl!.id,
            data: component.nowSection.taskList,
        } as CdkDragDrop<[string, string, boolean, number][]>['container'];

        component.drop({
            previousContainer,
            container,
            previousIndex: 0,
            currentIndex: 0,
        } as CdkDragDrop<[string, string, boolean, number][]>);

        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(component.backLogSection.taskList).toEqual([]);
        expect(component.nowSection.taskList).toEqual([['Task0', 'Move me', false, 0]]);
        expect(moveTaskSpy).toHaveBeenCalledTimes(1);
        expect(moveTaskSpy).toHaveBeenCalledWith(TaskListEnum.Backlog, {
            name: TaskListEnum.Now,
            task: ['Task0', 'Move me', false, 0],
        });
        expect(updateTaskSpy).toHaveBeenCalledWith({
            name: TaskListEnum.Now,
            task: ['Task0', 'Move me', false, 0],
        });
    });
});
