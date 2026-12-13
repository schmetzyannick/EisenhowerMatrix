import {CdkDragDrop} from '@angular/cdk/drag-drop';
import {provideZoneChangeDetection} from '@angular/core';
import {ComponentFixture, TestBed} from '@angular/core/testing';
import {MAT_DIALOG_DATA, MatDialogRef} from '@angular/material/dialog';
import {IQuadrantConfig} from '../../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../../shared/types/TaskListEnum';
import {Logger} from '../../utils/Logger';
import {IQuadrantSettingsDialogData, QuadrantSettingsDialogComponent} from './quadrant-settings-dialog.component';

function buildInitialQuadrants(): IQuadrantConfig[] {
    return [
        {name: TaskListEnum.Now, displayTitle: 'Urgent', position: 1, visible: true},
        {name: TaskListEnum.Own, displayTitle: 'Schedule', position: 0, visible: true},
        {name: TaskListEnum.Delegate, displayTitle: 'Assign', position: 3, visible: true},
        {name: TaskListEnum.Trash, displayTitle: 'Drop', position: 2, visible: false},
    ];
}

describe('QuadrantSettingsDialogComponent', () => {
    let component: QuadrantSettingsDialogComponent;
    let fixture: ComponentFixture<QuadrantSettingsDialogComponent>;
    let closeSpy: ReturnType<typeof vi.fn>;
    let onSaveSpy: ReturnType<typeof vi.fn<(quadrants: IQuadrantConfig[]) => Promise<IQuadrantConfig[]>>>;
    let initialInput: IQuadrantConfig[];

    beforeEach(async () => {
        closeSpy = vi.fn();
        initialInput = buildInitialQuadrants();
        onSaveSpy = vi.fn<(quadrants: IQuadrantConfig[]) => Promise<IQuadrantConfig[]>>(
            async (quadrants: IQuadrantConfig[]) => quadrants,
        );

        const dialogData: IQuadrantSettingsDialogData = {
            quadrants: initialInput,
            onSave: onSaveSpy,
        };

        await TestBed.configureTestingModule({
            imports: [QuadrantSettingsDialogComponent],
            providers: [
                provideZoneChangeDetection(),
                {provide: MatDialogRef, useValue: {close: closeSpy}},
                {provide: MAT_DIALOG_DATA, useValue: dialogData},
            ],
        }).compileComponents();

        fixture = TestBed.createComponent(QuadrantSettingsDialogComponent);
        component = fixture.componentInstance;
        fixture.detectChanges();
        await fixture.whenStable();
    });

    afterEach(() => {
        vi.restoreAllMocks();
    });

    it('should clone and sort quadrants by position (0..3) and show canonical default hints', () => {
        expect(component.quadrants.map((q) => q.name)).toEqual([
            TaskListEnum.Own,
            TaskListEnum.Now,
            TaskListEnum.Trash,
            TaskListEnum.Delegate,
        ]);
        expect(component.quadrants.map((q) => q.position)).toEqual([0, 1, 2, 3]);

        // Editing component state must not mutate caller input
        component.quadrants[0].displayTitle = 'Changed';
        expect(initialInput.find((q) => q.name === TaskListEnum.Own)?.displayTitle).toBe('Schedule');

        const host = fixture.nativeElement as HTMLElement;
        expect(host.textContent).toContain('Default: Own');
        expect(host.textContent).toContain('Default: Now');
        expect(host.textContent).toContain('Default: Trash');
        expect(host.textContent).toContain('Default: Delegate');
    });

    it('should validate empty, whitespace-only, and >50-char titles inline and disable Save button', () => {
        expect(component.isValid).toBe(true);

        component.quadrants[0].displayTitle = '   ';
        fixture.detectChanges();

        expect(component.isValid).toBe(false);
        expect(component.getTitleError(component.quadrants[0])).toContain('required');
        const host = fixture.nativeElement as HTMLElement;
        const saveBtn = host.querySelector('#saveQuadrantsBtn') as HTMLButtonElement;
        expect(saveBtn.disabled).toBe(true);
        expect(host.querySelector('.fieldError')?.textContent).toContain('required');

        component.quadrants[0].displayTitle = 'x'.repeat(51);
        fixture.detectChanges();

        expect(component.isValid).toBe(false);
        expect(component.getTitleError(component.quadrants[0])).toContain('50');
        expect(saveBtn.disabled).toBe(true);

        component.quadrants[0].displayTitle = 'Valid Title';
        fixture.detectChanges();

        expect(component.isValid).toBe(true);
        expect(component.getTitleError(component.quadrants[0])).toBeNull();
        expect(saveBtn.disabled).toBe(false);
    });

    it('should reorder quadrants via moveUp, moveDown, and dropQuadrant while keeping positions 0..3', () => {
        component.moveDown(0);
        expect(component.quadrants.map((q) => q.name)).toEqual([
            TaskListEnum.Now,
            TaskListEnum.Own,
            TaskListEnum.Trash,
            TaskListEnum.Delegate,
        ]);
        expect(component.quadrants.map((q) => q.position)).toEqual([0, 1, 2, 3]);

        component.moveUp(3);
        expect(component.quadrants.map((q) => q.name)).toEqual([
            TaskListEnum.Now,
            TaskListEnum.Own,
            TaskListEnum.Delegate,
            TaskListEnum.Trash,
        ]);
        expect(component.quadrants.map((q) => q.position)).toEqual([0, 1, 2, 3]);

        // Out-of-bounds moveUp(0) and moveDown(3) are no-ops
        component.moveUp(0);
        component.moveDown(3);
        expect(component.quadrants.map((q) => q.name)).toEqual([
            TaskListEnum.Now,
            TaskListEnum.Own,
            TaskListEnum.Delegate,
            TaskListEnum.Trash,
        ]);

        component.dropQuadrant({
            previousIndex: 3,
            currentIndex: 0,
        } as CdkDragDrop<IQuadrantConfig[]>);
        expect(component.quadrants.map((q) => q.name)).toEqual([
            TaskListEnum.Trash,
            TaskListEnum.Now,
            TaskListEnum.Own,
            TaskListEnum.Delegate,
        ]);
        expect(component.quadrants.map((q) => q.position)).toEqual([0, 1, 2, 3]);
    });

    it('should enforce minimum 1 visible quadrant and display helper hint on last visible quadrant', () => {
        // Initial: Own (true), Now (true), Trash (false), Delegate (true) -> 3 visible
        expect(component.visibleCount).toBe(3);

        component.setVisibility(0, false); // Hide Own -> 2 visible
        component.setVisibility(3, false); // Hide Delegate -> 1 visible (only Now at index 1)
        fixture.detectChanges();

        expect(component.visibleCount).toBe(1);
        expect(component.isLastVisible(component.quadrants[1])).toBe(true);
        expect(component.isLastVisible(component.quadrants[0])).toBe(false);

        // Attempting to hide the last visible quadrant is prevented
        component.setVisibility(1, false);
        expect(component.quadrants[1].visible).toBe(true);
        expect(component.visibleCount).toBe(1);

        const host = fixture.nativeElement as HTMLElement;
        expect(host.textContent).toContain('At least 1 quadrant must remain visible');
    });

    it('should restore canonical titles, default positions 0..3, and visible: true on resetToDefaults()', () => {
        component.resetToDefaults();
        fixture.detectChanges();

        expect(component.quadrants).toEqual([
            {name: TaskListEnum.Own, displayTitle: 'Own', position: 0, visible: true},
            {name: TaskListEnum.Now, displayTitle: 'Now', position: 1, visible: true},
            {name: TaskListEnum.Trash, displayTitle: 'Trash', position: 2, visible: true},
            {name: TaskListEnum.Delegate, displayTitle: 'Delegate', position: 3, visible: true},
        ]);
    });

    it('should close without calling onSave when cancel() is triggered', () => {
        component.quadrants[0].displayTitle = 'Unsaved Edit';
        component.cancel();

        expect(onSaveSpy).not.toHaveBeenCalled();
        expect(closeSpy).toHaveBeenCalledWith(undefined);
    });

    it('should trim titles, call onSave, and close dialog with persisted quadrants on save()', async () => {
        component.quadrants[0].displayTitle = '  Deep Focus  ';
        await component.save();

        expect(onSaveSpy).toHaveBeenCalledTimes(1);
        expect(onSaveSpy).toHaveBeenCalledWith([
            {name: TaskListEnum.Own, displayTitle: 'Deep Focus', position: 0, visible: true},
            {name: TaskListEnum.Now, displayTitle: 'Urgent', position: 1, visible: true},
            {name: TaskListEnum.Trash, displayTitle: 'Drop', position: 2, visible: false},
            {name: TaskListEnum.Delegate, displayTitle: 'Assign', position: 3, visible: true},
        ]);
        expect(closeSpy).toHaveBeenCalledTimes(1);
        expect(closeSpy).toHaveBeenCalledWith(
            expect.arrayContaining([expect.objectContaining({name: TaskListEnum.Own, displayTitle: 'Deep Focus'})]),
        );
    });

    it('should log error, display alert message, and keep dialog open with unsaved edits when onSave rejects', async () => {
        const loggerSpy = vi.spyOn(Logger, 'error').mockImplementation(() => undefined);
        onSaveSpy.mockRejectedValueOnce(new Error('Network timeout'));

        component.quadrants[0].displayTitle = 'My Unsaved Title';
        await component.save();
        fixture.detectChanges();

        expect(loggerSpy).toHaveBeenCalledTimes(1);
        expect(closeSpy).not.toHaveBeenCalled();
        expect(component.saveError).toBe('Network timeout');
        expect(component.quadrants[0].displayTitle).toBe('My Unsaved Title');

        const host = fixture.nativeElement as HTMLElement;
        expect(host.querySelector('.saveError')?.textContent).toContain('Network timeout');
    });
});
