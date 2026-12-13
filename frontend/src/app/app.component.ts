import {CdkDragDrop, DragDropModule, moveItemInArray} from '@angular/cdk/drag-drop';
import {CommonModule} from '@angular/common';
import {ChangeDetectionStrategy, Component, inject} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatDialog, MatDialogModule} from '@angular/material/dialog';
import {MatIconModule} from '@angular/material/icon';
import {DEFAULT_QUADRANT_POSITIONS, IQuadrantConfig, MATRIX_QUADRANTS} from '../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';
import {Logger} from '../utils/Logger';
import {TaskPersistenceUtils} from '../utils/TaskPersistenceUtils';
import {TaskSection} from '../utils/TaskSection';
import {
    IQuadrantSettingsDialogData,
    QuadrantSettingsDialogComponent,
} from './quadrant-settings-dialog/quadrant-settings-dialog.component';
import {TaskComponent} from './task/task.component';

/**
 * The root application component.
 */
@Component({
    selector: 'app-root',
    imports: [
        CommonModule,
        FormsModule,
        DragDropModule,
        MatButtonModule,
        MatDialogModule,
        MatIconModule,
        TaskComponent,
    ],
    templateUrl: './app.component.html',
    styleUrls: ['./app.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class AppComponent {
    /**
     * The done task section.
     */
    public doneSection: TaskSection;
    /**
     * The backlog task section.
     */
    public backLogSection: TaskSection;
    /**
     * The now task section.
     */
    public nowSection: TaskSection;
    /**
     * The own task section.
     */
    public ownSection: TaskSection;
    /**
     * The delegate task section.
     */
    public delegateSection: TaskSection;
    /**
     * The trash task section.
     */
    public trashSection: TaskSection;

    /**
     * The task counter.
     */
    public taskCounter = 0;
    /**
     * Refs to all sections.
     */
    public listRefs: TaskSection[];

    private readonly dialog = inject(MatDialog);

    constructor() {
        this.listRefs = [];
        this.doneSection = new TaskSection(TaskListEnum.Done);
        this.listRefs.push(this.doneSection);
        this.backLogSection = new TaskSection(TaskListEnum.Backlog);
        this.listRefs.push(this.backLogSection);
        this.nowSection = new TaskSection(TaskListEnum.Now);
        this.listRefs.push(this.nowSection);
        this.ownSection = new TaskSection(TaskListEnum.Own);
        this.listRefs.push(this.ownSection);
        this.delegateSection = new TaskSection(TaskListEnum.Delegate);
        this.listRefs.push(this.delegateSection);
        this.trashSection = new TaskSection(TaskListEnum.Trash);
        this.listRefs.push(this.trashSection);
        this.loadAllTasks();
    }

    /**
     * Returns all visible matrix quadrant sections sorted by slot position (0..3).
     * @returns Ordered array of visible matrix sections.
     */
    public get visibleMatrixSections(): TaskSection[] {
        return this.listRefs
            .filter((section) => MATRIX_QUADRANTS.includes(section.sectionTitle) && section.visible)
            .sort((a, b) => {
                const posA = a.position ?? DEFAULT_QUADRANT_POSITIONS[a.sectionTitle] ?? 0;
                const posB = b.position ?? DEFAULT_QUADRANT_POSITIONS[b.sectionTitle] ?? 0;
                return posA - posB;
            });
    }

    /**
     * Opens the Quadrant Settings dialog and applies saved customizations to the board.
     */
    public openSettingsDialog(): void {
        const quadrants: IQuadrantConfig[] = this.listRefs
            .filter((section) => MATRIX_QUADRANTS.includes(section.sectionTitle))
            .map((section) => ({
                name: section.sectionTitle,
                displayTitle: section.displayTitle,
                position: section.position ?? DEFAULT_QUADRANT_POSITIONS[section.sectionTitle] ?? 0,
                visible: section.visible,
            }))
            .sort((a, b) => a.position - b.position);
        const data: IQuadrantSettingsDialogData = {
            quadrants,
            onSave: async (updated) => await TaskPersistenceUtils.saveQuadrantConfigs(updated),
        };
        const dialogRef = this.dialog.open<
            QuadrantSettingsDialogComponent,
            IQuadrantSettingsDialogData,
            IQuadrantConfig[] | undefined
        >(QuadrantSettingsDialogComponent, {
            width: '560px',
            maxWidth: '95vw',
            data,
        });
        dialogRef.afterClosed().subscribe((saved) => {
            if (saved !== undefined) {
                this.applyQuadrantConfigs(saved);
            }
        });
    }

    /**
     * TrackBy identity function for dynamic matrix quadrant sections.
     * @param _index Loop index.
     * @param section Matrix task section.
     * @returns Canonical TaskListEnum key.
     */
    public trackBySectionTitle(_index: number, section: TaskSection): TaskListEnum {
        return section.sectionTitle;
    }

    /**
     * Adds a task.
     * @param listName Section to add the task to.
     */
    public addTask(listName: string): void {
        const section = this.listRefs.find((taskSection) => taskSection.sectionTitle === listName);
        if (section !== undefined) {
            const taskToAdd: [string, string, boolean, number] = [
                'Task' + this.taskCounter,
                'Task' + this.taskCounter,
                false,
                section.taskList.length,
            ];
            section.taskList.push(taskToAdd);
            this.taskCounter++;
            TaskPersistenceUtils.addTask({
                name: section.sectionTitle,
                task: taskToAdd,
            }).catch((err) => {
                Logger.error(err);
            });
        }
    }

    /**
     * Deletes a task.
     * @param params Section name and task name, of the task that should be deleted.
     */
    public deleteTask(params: [string, string]): void {
        const listName = params[0];
        const ident = params[1];
        const section = this.listRefs.find((taskSection) => taskSection.sectionTitle === listName);
        if (section !== undefined) {
            section.taskList.splice(
                section.taskList.findIndex((task) => task[0] === ident),
                1,
            );
            TaskPersistenceUtils.removeTask({
                name: section.sectionTitle,
                task: [ident, '', false, -1],
            }).catch((err) => {
                Logger.error(err);
            });
        }
    }

    /**
     * Updates the task.
     * @param params Task members for the update.
     */
    public updateTask(params: [string, string, string, number]): void {
        const listName = params[0];
        const ident = params[1];
        const desc = params[2];
        const section = this.listRefs.find((taskSection) => taskSection.sectionTitle === listName);
        if (section !== undefined) {
            const taskIndex = section.taskList.findIndex((task) => task[0] === ident);
            section.taskList[taskIndex][1] = desc;
            TaskPersistenceUtils.updateTask({
                name: section.sectionTitle,
                task: [ident, desc, section.taskList[taskIndex][2], params[3]],
            }).catch((err) => {
                Logger.error(err);
            });
        }
    }

    /**
     * Handles the drop event of a task in a section using canonical TaskListEnum keys.
     * @param event The angular drop event.
     */
    public drop(event: CdkDragDrop<[string, string, boolean, number][]>): void {
        const targetSection = this.resolveDropSection(event.container.data, event.container.id);
        if (targetSection === undefined) {
            return;
        }
        const itemToMove = JSON.parse(JSON.stringify(event.previousContainer.data[event.previousIndex])) as [
            string,
            string,
            boolean,
            number,
        ];
        if (event.previousContainer === event.container) {
            moveItemInArray(event.container.data, event.previousIndex, event.currentIndex);
            this.updatePositions(event, targetSection.sectionTitle, targetSection.sectionTitle).catch((err) => {
                Logger.error(err);
            });
            return;
        }
        const sourceSection = this.resolveDropSection(event.previousContainer.data, event.previousContainer.id);
        if (sourceSection === undefined) {
            return;
        }
        event.previousContainer.data.splice(event.previousIndex, 1);
        targetSection.taskList.splice(event.currentIndex, 0, itemToMove);
        TaskPersistenceUtils.moveTask(sourceSection.sectionTitle, {
            name: targetSection.sectionTitle,
            task: itemToMove,
        })
            .then(() => {
                this.updatePositions(event, targetSection.sectionTitle, sourceSection.sectionTitle).catch((err) => {
                    Logger.error(err);
                });
            })
            .catch((err) => {
                Logger.error(err);
            });
    }

    /**
     * Task checkbox click handler.
     * @param params The list name, task name and checked state.
     */
    public taskCheckBoxClicked(params: [string, string, boolean]): void {
        const listName = params[0];
        const ident = params[1];
        const checked = params[2];
        if (!checked && listName === this.doneSection.sectionTitle) {
            const removedItems = this.doneSection.taskList.splice(
                this.doneSection.taskList.findIndex((task) => task[0] === ident),
                1,
            );
            removedItems[0][2] = checked;
            this.backLogSection.taskList.splice(0, 0, removedItems[0]);
            TaskPersistenceUtils.moveTask(this.doneSection.sectionTitle, {
                name: this.backLogSection.sectionTitle,
                task: removedItems[0],
            }).catch((err) => {
                Logger.error(err);
            });
        } else if (checked && listName !== this.doneSection.sectionTitle) {
            const section = this.listRefs.find((taskSection) => taskSection.sectionTitle === listName);
            if (section !== undefined) {
                const itemsToMove = section.taskList.splice(
                    section.taskList.findIndex((task) => task[0] === ident),
                    1,
                );
                itemsToMove[0][2] = checked;
                this.doneSection.taskList.splice(0, 0, itemsToMove[0]);
                TaskPersistenceUtils.moveTask(section.sectionTitle, {
                    name: this.doneSection.sectionTitle,
                    task: itemsToMove[0],
                }).catch((err) => {
                    Logger.error(err);
                });
            }
        }
    }

    private applyQuadrantConfigs(configs: IQuadrantConfig[]): void {
        for (const config of configs) {
            const section = this.listRefs.find((item) => item.sectionTitle === config.name);
            if (section !== undefined) {
                section.displayTitle = config.displayTitle;
                section.position = config.position;
                section.visible = config.visible;
            }
        }
    }

    private resolveDropSection(data: [string, string, boolean, number][], elementId: string): TaskSection | undefined {
        const byData = this.listRefs.find((section) => section.taskList === data);
        if (byData !== undefined) {
            return byData;
        }
        const listName = document.getElementById(elementId)?.getAttribute('data-list-name');
        return this.listRefs.find((section) => section.sectionTitle === listName);
    }

    private loadAllTasks(): void {
        TaskPersistenceUtils.loadAllTaskSections(this.listRefs, this)
            .then((res) => {
                this.listRefs = res.listRefs;
                this.syncSectionRefs(res.listRefs);
                this.taskCounter = res.counter;
            })
            .catch((err) => {
                Logger.error(err);
            });
    }

    private syncSectionRefs(sections: TaskSection[]): void {
        const byTitle = new Map(sections.map((section) => [section.sectionTitle, section]));
        this.doneSection = byTitle.get(TaskListEnum.Done) ?? this.doneSection;
        this.backLogSection = byTitle.get(TaskListEnum.Backlog) ?? this.backLogSection;
        this.nowSection = byTitle.get(TaskListEnum.Now) ?? this.nowSection;
        this.ownSection = byTitle.get(TaskListEnum.Own) ?? this.ownSection;
        this.delegateSection = byTitle.get(TaskListEnum.Delegate) ?? this.delegateSection;
        this.trashSection = byTitle.get(TaskListEnum.Trash) ?? this.trashSection;
    }

    private async updatePositions(
        event: CdkDragDrop<[string, string, boolean, number][]>,
        containerName: TaskListEnum,
        oldContainerName: TaskListEnum,
    ): Promise<void> {
        event.container.data.forEach((task, index) => {
            task[3] = index;
        });
        for (const task of event.container.data) {
            await TaskPersistenceUtils.updateTask({
                name: containerName,
                task: task,
            });
        }
        if (oldContainerName !== containerName) {
            event.previousContainer.data.forEach((task, index) => {
                task[3] = index;
            });
            for (const task of event.previousContainer.data) {
                await TaskPersistenceUtils.updateTask({
                    name: oldContainerName,
                    task: task,
                });
            }
        }
    }
}
