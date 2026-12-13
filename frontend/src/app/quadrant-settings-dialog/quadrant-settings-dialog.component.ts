import {CdkDragDrop, DragDropModule, moveItemInArray} from '@angular/cdk/drag-drop';
import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, Inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MAT_DIALOG_DATA, MatDialogModule, MatDialogRef} from '@angular/material/dialog';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {MatSlideToggleModule} from '@angular/material/slide-toggle';
import {
    DEFAULT_QUADRANT_POSITIONS,
    IQuadrantConfig,
    MATRIX_QUADRANTS,
    MAX_QUADRANT_TITLE_LENGTH,
} from '../../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../../shared/types/TaskListEnum';
import {Logger} from '../../utils/Logger';

/**
 * Input data passed to QuadrantSettingsDialogComponent via MAT_DIALOG_DATA.
 */
export interface IQuadrantSettingsDialogData {
    /**
     * Current configurations for the 4 matrix quadrants.
     */
    quadrants: IQuadrantConfig[];
    /**
     * Async persistence callback invoked when the user clicks Save.
     */
    onSave: (quadrants: IQuadrantConfig[]) => Promise<IQuadrantConfig[]>;
}

/**
 * Modal dialog for customizing matrix quadrant titles, slot order, and visibility.
 */
@Component({
    selector: 'app-quadrant-settings-dialog',
    imports: [
        CommonModule,
        FormsModule,
        DragDropModule,
        MatDialogModule,
        MatFormFieldModule,
        MatInputModule,
        MatButtonModule,
        MatIconModule,
        MatSlideToggleModule,
    ],
    templateUrl: './quadrant-settings-dialog.component.html',
    styleUrls: ['./quadrant-settings-dialog.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class QuadrantSettingsDialogComponent {
    /**
     * Maximum allowed character length for a quadrant display title.
     */
    public readonly maxTitleLength = MAX_QUADRANT_TITLE_LENGTH;
    /**
     * Working copy of the 4 matrix quadrant configurations ordered by slot 0..3.
     */
    public quadrants: IQuadrantConfig[];
    /**
     * Error message surfaced when saving fails, or null when no error is active.
     */
    public saveError: string | null = null;
    /**
     * Whether an API save request is currently in flight.
     */
    public isSaving = false;

    /**
     * Creates a new QuadrantSettingsDialogComponent instance.
     * @param dialogRef Reference to the active MatDialog instance.
     * @param data Initial quadrant configurations and persistence callback.
     */
    constructor(
        private readonly dialogRef: MatDialogRef<QuadrantSettingsDialogComponent, IQuadrantConfig[] | undefined>,
        @Inject(MAT_DIALOG_DATA) private readonly data: IQuadrantSettingsDialogData,
    ) {
        this.quadrants = [...this.data.quadrants]
            .map((item) => ({...item}))
            .sort((a, b) => a.position - b.position)
            .map((item, index) => ({...item, position: index}));
    }

    /**
     * Number of matrix quadrants currently marked visible.
     * @returns Count of visible quadrants (1..4).
     */
    public get visibleCount(): number {
        return this.quadrants.filter((item) => item.visible).length;
    }

    /**
     * Whether all quadrant titles are valid and at least 1 quadrant is visible.
     * @returns True when the form can be saved.
     */
    public get isValid(): boolean {
        return this.visibleCount >= 1 && this.quadrants.every((item) => this.getTitleError(item) === null);
    }

    /**
     * TrackBy identity function for quadrant rows.
     * @param _index Row index.
     * @param item Quadrant configuration item.
     * @returns Canonical TaskListEnum key.
     */
    public trackByQuadrantName(_index: number, item: IQuadrantConfig): TaskListEnum {
        return item.name;
    }

    /**
     * Returns an inline validation error message for a quadrant title, or null if valid.
     * @param item Quadrant configuration to validate.
     * @returns Validation error text or null.
     */
    public getTitleError(item: IQuadrantConfig): string | null {
        const trimmedLength = item.displayTitle.trim().length;
        if (trimmedLength === 0) {
            return 'Title is required.';
        }
        if (trimmedLength > this.maxTitleLength) {
            return `Title must be ${this.maxTitleLength} characters or fewer.`;
        }
        return null;
    }

    /**
     * Builds the space-separated aria-describedby IDs for a quadrant input.
     * @param item Quadrant configuration item.
     * @returns Space-separated hint and active error element IDs.
     */
    public getDescribedBy(item: IQuadrantConfig): string {
        const ids = [`quadrant-hint-${item.name}`];
        if (this.getTitleError(item) !== null) {
            ids.push(`quadrant-error-${item.name}`);
        }
        return ids.join(' ');
    }

    /**
     * Determines whether a quadrant is the sole remaining visible quadrant.
     * @param item Quadrant configuration item.
     * @returns True when hiding this quadrant would leave zero visible quadrants.
     */
    public isLastVisible(item: IQuadrantConfig): boolean {
        return item.visible && this.visibleCount <= 1;
    }

    /**
     * Moves a quadrant one slot earlier (towards slot 0).
     * @param index Current zero-based index of the quadrant.
     */
    public moveUp(index: number): void {
        if (index <= 0 || index >= this.quadrants.length) {
            return;
        }
        moveItemInArray(this.quadrants, index, index - 1);
        this.reindexPositions();
    }

    /**
     * Moves a quadrant one slot later (towards slot 3).
     * @param index Current zero-based index of the quadrant.
     */
    public moveDown(index: number): void {
        if (index < 0 || index >= this.quadrants.length - 1) {
            return;
        }
        moveItemInArray(this.quadrants, index, index + 1);
        this.reindexPositions();
    }

    /**
     * Reorders quadrants after a drag-and-drop operation inside the settings list.
     * @param event CDK drag-drop event.
     */
    public dropQuadrant(event: CdkDragDrop<IQuadrantConfig[]>): void {
        moveItemInArray(this.quadrants, event.previousIndex, event.currentIndex);
        this.reindexPositions();
    }

    /**
     * Updates visibility for a quadrant while enforcing at least 1 visible quadrant.
     * @param index Zero-based quadrant index.
     * @param visible Desired visibility flag.
     */
    public setVisibility(index: number, visible: boolean): void {
        const item = this.quadrants[index];
        if (item === undefined) {
            return;
        }
        if (!visible && this.isLastVisible(item)) {
            item.visible = true;
            return;
        }
        item.visible = visible;
    }

    /**
     * Restores all 4 quadrants to canonical titles, default slot positions (0..3), and visible: true.
     */
    public resetToDefaults(): void {
        this.saveError = null;
        this.quadrants = MATRIX_QUADRANTS.map((name) => ({
            name,
            displayTitle: name,
            position: DEFAULT_QUADRANT_POSITIONS[name] ?? 0,
            visible: true,
        })).sort((a, b) => a.position - b.position);
    }

    /**
     * Closes the dialog without saving or mutating persisted state.
     */
    public cancel(): void {
        this.dialogRef.close(undefined);
    }

    /**
     * Validates, trims, and persists the 4 quadrant configurations via the onSave callback.
     */
    public async save(): Promise<void> {
        if (!this.isValid || this.isSaving) {
            return;
        }
        const payload: IQuadrantConfig[] = this.quadrants.map((item, index) => ({
            name: item.name,
            displayTitle: item.displayTitle.trim(),
            position: index,
            visible: item.visible,
        }));
        this.isSaving = true;
        this.saveError = null;
        try {
            const saved = await this.data.onSave(payload);
            this.dialogRef.close(saved);
        } catch (err) {
            Logger.error(err);
            this.saveError = err instanceof Error ? err.message : 'Failed to save quadrant settings.';
        } finally {
            this.isSaving = false;
        }
    }

    private reindexPositions(): void {
        this.quadrants.forEach((item, idx) => {
            item.position = idx;
        });
    }
}
