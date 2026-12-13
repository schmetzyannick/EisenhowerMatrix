import {DEFAULT_QUADRANT_POSITIONS} from '../../../shared/types/IQuadrantConfig';
import {TaskListEnum} from '../../../shared/types/TaskListEnum';

/**
 * Holds infomation about a task list.
 */
export class TaskSection {
    /**
     * Corresponding canonical list section key.
     */
    public sectionTitle: TaskListEnum;
    /**
     * Tasks list of the section with following pairs:
     * [TaskId, Text, Done state, priorityInList]
     */
    public taskList: Array<[string, string, boolean, number]>;
    /**
     * User-facing display heading for the section.
     */
    public displayTitle: string;
    /**
     * Zero-based slot index in the matrix grid (null for side sections).
     */
    public position: number | null;
    /**
     * Whether the section is visible in the UI.
     */
    public visible: boolean;

    /**
     * Creates a task section model.
     * @param title Canonical section title.
     * @param list Task list tuples.
     * @param displayTitle User-facing heading.
     * @param position Matrix slot index (0..3) or null for side sections.
     * @param visible Visibility state.
     */
    constructor(
        title: TaskListEnum,
        list: Array<[string, string, boolean, number]> = [],
        displayTitle: string = title,
        position: number | null = DEFAULT_QUADRANT_POSITIONS[title],
        visible: boolean = true,
    ) {
        this.sectionTitle = title;
        this.taskList = list;
        this.displayTitle = displayTitle;
        this.position = position;
        this.visible = visible;
    }
}
