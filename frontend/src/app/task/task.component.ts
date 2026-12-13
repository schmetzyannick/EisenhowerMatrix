import {CdkTextareaAutosize, TextFieldModule} from '@angular/cdk/text-field';
import {
    ChangeDetectionStrategy,
    Component,
    EventEmitter,
    Input,
    NgZone,
    OnInit,
    Output,
    ViewChild,
} from '@angular/core';
import {FormsModule} from '@angular/forms';
import {MatButtonModule} from '@angular/material/button';
import {MatCheckboxModule} from '@angular/material/checkbox';
import {provideNativeDateAdapter} from '@angular/material/core';
import {MatDatepickerInputEvent, MatDatepickerModule} from '@angular/material/datepicker';
import {MatFormFieldModule} from '@angular/material/form-field';
import {MatIconModule} from '@angular/material/icon';
import {MatInputModule} from '@angular/material/input';
import {take} from 'rxjs/operators';
import {ITask} from '../../utils/ITask';

/**
 * The Task component.
 */
@Component({
    selector: 'app-task',
    imports: [
        FormsModule,
        MatCheckboxModule,
        MatDatepickerModule,
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        TextFieldModule,
    ],
    providers: [provideNativeDateAdapter()],
    templateUrl: './task.component.html',
    styleUrls: ['./task.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class TaskComponent implements OnInit, ITask {
    private static formatLocalDate(date: Date): string {
        const year = date.getFullYear();
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const day = String(date.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * Text, the user can enter.
     */
    @Input('desc') public desc: string;
    /**
     * Task identifier.
     */
    @Input('ident') public ident: string;
    /**
     * Name of the section.
     */
    @Input('listName') public listName: string;
    /**
     * Checkbox state.
     */
    @Input('doneState') public doneState: boolean;
    /**
     * Section position.
     */
    @Input('priorityInList') public priorityInList: number;
    /**
     * Optional calendar due date in YYYY-MM-DD format.
     */
    @Input('dueDate') public dueDate: string | null;
    /**
     * Delete event emitter.
     */
    @Output() public deleteInParent: EventEmitter<[string, string]> = new EventEmitter();
    /**
     * Change event emitter.
     */
    @Output() public changeTaskValue: EventEmitter<[string, string, string, number, string | null]> =
        new EventEmitter();
    /**
     * Checkbox click event emitter.
     */
    @Output() public checkBoxClicked: EventEmitter<[string, string, boolean]> = new EventEmitter();
    /**
     * Textarea autosize directive.
     */
    @ViewChild('autosize') public autosize!: CdkTextareaAutosize;

    /**
     * @param _ngZone Https://material.angular.io/cdk/text-field/overview.
     */
    constructor(private _ngZone: NgZone) {
        this.desc = '';
        this.ident = '';
        this.listName = '';
        this.doneState = false;
        this.priorityInList = -1;
        this.dueDate = null;
    }

    /**
     * Converts YYYY-MM-DD dueDate into a local Date for MatDatepicker.
     */
    public get dueDateAsDate(): Date | null {
        if (this.dueDate === null) {
            return null;
        }
        const [year, month, day] = this.dueDate.split('-').map(Number);
        return new Date(year, month - 1, day);
    }

    /**
     * Computes urgency status for non-Done tasks based on local calendar date.
     */
    public get dueDateStatus(): 'overdue' | 'due-today' | 'upcoming' | null {
        if (this.dueDate === null) {
            return null;
        }
        if (this.doneState) {
            return 'upcoming';
        }
        const today = TaskComponent.formatLocalDate(new Date());
        if (this.dueDate < today) {
            return 'overdue';
        }
        if (this.dueDate === today) {
            return 'due-today';
        }
        return 'upcoming';
    }

    /**
     * Angular init handler.
     */
    public ngOnInit(): void {
        //no op
    }

    /**
     * Textarea resize trigger.
     */
    public triggerResize(): void {
        // Wait for changes to be applied, then trigger textarea resize.
        this._ngZone.onStable.pipe(take(1)).subscribe(() => this.autosize.resizeToFitContent(true));
    }

    /**
     * Change event emitter.
     */
    public sendChangeToParent(): void {
        this.changeTaskValue.emit([this.listName, this.ident, this.desc, this.priorityInList, this.dueDate]);
    }

    /**
     * Updates dueDate from datepicker selection and notifies parent.
     * @param event MatDatepicker input change event.
     */
    public onDueDateSelected(event: MatDatepickerInputEvent<Date>): void {
        this.dueDate = event.value !== null ? TaskComponent.formatLocalDate(event.value) : null;
        this.sendChangeToParent();
    }

    /**
     * Clears the task dueDate and notifies parent.
     */
    public clearDueDate(): void {
        this.dueDate = null;
        this.sendChangeToParent();
    }

    /**
     * Delete event emitter.
     */
    public removeTask(): void {
        this.deleteInParent.emit([this.listName, this.ident]);
    }

    /**
     * Check event emitter.
     * @param checked Checked state.
     */
    public checkboxHandler(checked: boolean): void {
        this.doneState = checked;
        this.checkBoxClicked.emit([this.listName, this.ident, checked]);
    }
}
