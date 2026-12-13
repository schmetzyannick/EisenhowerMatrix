import {TaskListEnum} from "./TaskListEnum";

/**
 * Maximum allowed character length for a trimmed quadrant display title.
 */
export const MAX_QUADRANT_TITLE_LENGTH = 50;

/**
 * Canonical task lists that belong to the 4 customizable Eisenhower Matrix quadrants.
 */
export const MATRIX_QUADRANTS: readonly TaskListEnum[] = [
    TaskListEnum.Own,
    TaskListEnum.Now,
    TaskListEnum.Trash,
    TaskListEnum.Delegate,
];

/**
 * Default matrix slot positions (0..3 for matrix quadrants, null for side panels).
 */
export const DEFAULT_QUADRANT_POSITIONS: Record<TaskListEnum, number | null> = {
    [TaskListEnum.Own]: 0,
    [TaskListEnum.Now]: 1,
    [TaskListEnum.Trash]: 2,
    [TaskListEnum.Delegate]: 3,
    [TaskListEnum.Backlog]: null,
    [TaskListEnum.Done]: null,
};

const VALID_POSITIONS: readonly number[] = [0, 1, 2, 3];

/**
 * Presentation and layout configuration for a single matrix quadrant.
 */
export interface IQuadrantConfig {
    /**
     * Canonical list identifier.
     */
    name: TaskListEnum;
    /**
     * User-facing quadrant heading (1..50 characters when trimmed).
     */
    displayTitle: string;
    /**
     * Zero-based slot index in the matrix grid (0..3).
     */
    position: number;
    /**
     * Whether the quadrant is rendered in the matrix grid.
     */
    visible: boolean;
}

/**
 * Request payload for atomically updating all 4 matrix quadrant configurations.
 */
export interface IQuadrantUpdateRequest {
    /**
     * Complete set of 4 matrix quadrant configurations.
     */
    quadrants: IQuadrantConfig[];
}

/**
 * Checks whether an unknown entry is a valid single quadrant configuration object.
 * @param entry Entry to validate.
 * @returns True when the entry satisfies single-quadrant field constraints.
 */
function isValidQuadrantEntry(entry: unknown): entry is IQuadrantConfig {
    if (typeof entry !== "object" || entry === null) {
        return false;
    }
    const candidate = entry as Record<string, unknown>;
    if (
        !MATRIX_QUADRANTS.includes(candidate.name as TaskListEnum) ||
        typeof candidate.displayTitle !== "string" ||
        !VALID_POSITIONS.includes(candidate.position as number) ||
        typeof candidate.visible !== "boolean"
    ) {
        return false;
    }
    const trimmedLength = candidate.displayTitle.trim().length;
    return trimmedLength >= 1 && trimmedLength <= MAX_QUADRANT_TITLE_LENGTH;
}

/**
 * Checks whether an unknown payload is a valid IQuadrantUpdateRequest satisfying all domain invariants.
 * @param obj Payload to validate.
 * @returns True when the payload is a valid 4-quadrant update request.
 */
export function isIQuadrantUpdateRequest(obj: unknown): obj is IQuadrantUpdateRequest {
    if (typeof obj !== "object" || obj === null) {
        return false;
    }
    const quadrants = (obj as {quadrants?: unknown}).quadrants;
    if (!Array.isArray(quadrants) || quadrants.length !== MATRIX_QUADRANTS.length) {
        return false;
    }
    const seenNames = new Set<TaskListEnum>();
    const seenPositions = new Set<number>();
    for (const entry of quadrants) {
        if (!isValidQuadrantEntry(entry)) {
            return false;
        }
        seenNames.add(entry.name);
        seenPositions.add(entry.position);
    }
    return (
        seenNames.size === MATRIX_QUADRANTS.length &&
        seenPositions.size === MATRIX_QUADRANTS.length &&
        quadrants.some((q) => q.visible)
    );
}
