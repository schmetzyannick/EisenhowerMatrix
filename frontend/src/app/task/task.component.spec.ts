import {provideZoneChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {TaskComponent} from './task.component';

describe('TaskComponent', () => {
    let component: TaskComponent;
    let fixture: ComponentFixture<TaskComponent>;

    beforeEach(async () => {
        await TestBed.configureTestingModule({
            imports: [TaskComponent],
            providers: [provideZoneChangeDetection()],
        }).compileComponents();

        fixture = TestBed.createComponent(TaskComponent);
        component = fixture.componentInstance;
    });

    it('should create with provided inputs', () => {
        component.listName = 'Backlog';
        component.ident = 'Task0';
        component.desc = 'Write unit tests';
        component.doneState = false;
        component.priorityInList = 2;
        fixture.detectChanges();

        expect(component).toBeTruthy();
        const container = (fixture.nativeElement as HTMLElement).querySelector('.taskContainer');
        expect(container?.getAttribute('id')).toBe('Task0');
        expect(container?.getAttribute('data-list-name')).toBe('Backlog');
    });

    it('should emit changeTaskValue when sendChangeToParent() is called', () => {
        component.listName = 'Now';
        component.ident = 'Task1';
        component.desc = 'Updated description';
        component.priorityInList = 1;
        fixture.detectChanges();

        const changeSpy = vi.spyOn(component.changeTaskValue, 'emit');
        component.sendChangeToParent();

        expect(changeSpy).toHaveBeenCalledTimes(1);
        expect(changeSpy).toHaveBeenCalledWith(['Now', 'Task1', 'Updated description', 1]);
    });

    it('should emit deleteInParent when removeTask() is called', () => {
        component.listName = 'Trash';
        component.ident = 'Task2';
        fixture.detectChanges();

        const deleteSpy = vi.spyOn(component.deleteInParent, 'emit');
        component.removeTask();

        expect(deleteSpy).toHaveBeenCalledTimes(1);
        expect(deleteSpy).toHaveBeenCalledWith(['Trash', 'Task2']);
    });

    it('should update doneState and emit checkBoxClicked when checkboxHandler() is called', () => {
        component.listName = 'Own';
        component.ident = 'Task3';
        component.doneState = false;
        fixture.detectChanges();

        const checkboxSpy = vi.spyOn(component.checkBoxClicked, 'emit');
        component.checkboxHandler(true);

        expect(component.doneState).toBe(true);
        expect(checkboxSpy).toHaveBeenCalledTimes(1);
        expect(checkboxSpy).toHaveBeenCalledWith(['Own', 'Task3', true]);
    });
});
