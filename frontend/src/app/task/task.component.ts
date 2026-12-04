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
        MatFormFieldModule,
        MatInputModule,
        MatIconModule,
        MatButtonModule,
        TextFieldModule,
    ],
    templateUrl: './task.component.html',
    styleUrls: ['./task.component.scss'],
    changeDetection: ChangeDetectionStrategy.Eager,
})
export class TaskComponent implements OnInit, ITask {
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
     * Delete event emitter.
     */
    @Output() public deleteInParent: EventEmitter<[string, string]> = new EventEmitter();
    /**
     * Change event emitter.
     */
    @Output() public changeTaskValue: EventEmitter<[string, string, string, number]> = new EventEmitter();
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
        this.changeTaskValue.emit([this.listName, this.ident, this.desc, this.priorityInList]);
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
