import {provideZoneChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MatDatepickerInputEvent} from '@angular/material/datepicker';
import {TaskComponent} from './task.component';

function formatLocalYyyyMmDd(date: Date): string {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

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

    it('should create with provided inputs and default dueDate null', () => {
        component.listName = 'Backlog';
        component.ident = 'Task0';
        component.desc = 'Write unit tests';
        component.doneState = false;
        component.priorityInList = 2;
        fixture.detectChanges();

        expect(component).toBeTruthy();
        expect(component.dueDate).toBeNull();
        const container = (fixture.nativeElement as HTMLElement).querySelector('.taskContainer');
        expect(container?.getAttribute('id')).toBe('Task0');
        expect(container?.getAttribute('data-list-name')).toBe('Backlog');
        expect((fixture.nativeElement as HTMLElement).querySelector('.dueDatePill')).toBeNull();
        expect((fixture.nativeElement as HTMLElement).querySelector('button[aria-label="Set due date"]')).toBeTruthy();
        expect((fixture.nativeElement as HTMLElement).querySelector('button[aria-label="Delete task"]')).toBeTruthy();
    });

    it('should emit 5-tuple changeTaskValue when sendChangeToParent() is called', () => {
        component.listName = 'Now';
        component.ident = 'Task1';
        component.desc = 'Updated description';
        component.priorityInList = 1;
        component.dueDate = '2026-12-24';
        fixture.detectChanges();

        const changeSpy = vi.spyOn(component.changeTaskValue, 'emit');
        component.sendChangeToParent();

        expect(changeSpy).toHaveBeenCalledTimes(1);
        expect(changeSpy).toHaveBeenCalledWith(['Now', 'Task1', 'Updated description', 1, '2026-12-24']);
    });

    it('should format selected local date as YYYY-MM-DD and emit changeTaskValue', () => {
        component.listName = 'Backlog';
        component.ident = 'Task0';
        component.desc = 'Pick date';
        component.priorityInList = 0;
        fixture.detectChanges();

        const changeSpy = vi.spyOn(component.changeTaskValue, 'emit');
        const selectedDate = new Date(2026, 11, 25);
        component.onDueDateSelected({value: selectedDate} as MatDatepickerInputEvent<Date>);
        fixture.detectChanges();

        expect(component.dueDate).toBe('2026-12-25');
        expect(changeSpy).toHaveBeenCalledWith(['Backlog', 'Task0', 'Pick date', 0, '2026-12-25']);
        const pill = (fixture.nativeElement as HTMLElement).querySelector('.dueDatePill');
        expect(pill?.textContent).toContain('2026-12-25');
    });

    it('should clear dueDate to null when clearDueDate() is called', () => {
        component.listName = 'Backlog';
        component.ident = 'Task0';
        component.desc = 'Clear date';
        component.priorityInList = 0;
        component.dueDate = '2026-12-25';
        fixture.detectChanges();

        const changeSpy = vi.spyOn(component.changeTaskValue, 'emit');
        const clearBtn = (fixture.nativeElement as HTMLElement).querySelector(
            'button[aria-label="Clear due date"]',
        ) as HTMLButtonElement;
        clearBtn.click();
        fixture.detectChanges();

        expect(component.dueDate).toBeNull();
        expect(changeSpy).toHaveBeenCalledWith(['Backlog', 'Task0', 'Clear date', 0, null]);
        expect((fixture.nativeElement as HTMLElement).querySelector('.dueDatePill')).toBeNull();
    });

    it('should apply overdue and due-today classes for non-Done tasks and suppress them when doneState is true', () => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const today = new Date();
        const tomorrow = new Date();
        tomorrow.setDate(tomorrow.getDate() + 1);

        component.doneState = false;
        component.dueDate = formatLocalYyyyMmDd(yesterday);
        fixture.detectChanges();
        const container = (fixture.nativeElement as HTMLElement).querySelector('.taskContainer')!;
        expect(container.classList.contains('overdue')).toBe(true);
        expect(container.classList.contains('due-today')).toBe(false);

        component.dueDate = formatLocalYyyyMmDd(today);
        fixture.detectChanges();
        expect(container.classList.contains('overdue')).toBe(false);
        expect(container.classList.contains('due-today')).toBe(true);

        component.dueDate = formatLocalYyyyMmDd(tomorrow);
        fixture.detectChanges();
        expect(container.classList.contains('overdue')).toBe(false);
        expect(container.classList.contains('due-today')).toBe(false);

        component.doneState = true;
        component.dueDate = formatLocalYyyyMmDd(yesterday);
        fixture.detectChanges();
        expect(container.classList.contains('overdue')).toBe(false);
        expect(container.classList.contains('due-today')).toBe(false);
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
