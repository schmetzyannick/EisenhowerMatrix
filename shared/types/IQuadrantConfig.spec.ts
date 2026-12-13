import {describe, expect, it} from "vitest";
import {
    DEFAULT_QUADRANT_POSITIONS,
    IQuadrantConfig,
    isIQuadrantUpdateRequest,
    MATRIX_QUADRANTS,
    MAX_QUADRANT_TITLE_LENGTH,
} from "./IQuadrantConfig";
import {TaskListEnum} from "./TaskListEnum";

function buildValidQuadrants(): IQuadrantConfig[] {
    return [
        {name: TaskListEnum.Own, displayTitle: "Own", position: 0, visible: true},
        {name: TaskListEnum.Now, displayTitle: "Now", position: 1, visible: true},
        {name: TaskListEnum.Trash, displayTitle: "Trash", position: 2, visible: true},
        {name: TaskListEnum.Delegate, displayTitle: "Delegate", position: 3, visible: true},
    ];
}

describe("IQuadrantConfig constants", () => {
    it("exports canonical matrix quadrants, max title length, and default positions", () => {
        expect(MAX_QUADRANT_TITLE_LENGTH).toBe(50);
        expect(MATRIX_QUADRANTS).toEqual([
            TaskListEnum.Own,
            TaskListEnum.Now,
            TaskListEnum.Trash,
            TaskListEnum.Delegate,
        ]);
        expect(DEFAULT_QUADRANT_POSITIONS).toEqual({
            [TaskListEnum.Own]: 0,
            [TaskListEnum.Now]: 1,
            [TaskListEnum.Trash]: 2,
            [TaskListEnum.Delegate]: 3,
            [TaskListEnum.Backlog]: null,
            [TaskListEnum.Done]: null,
        });
    });
});

describe("isIQuadrantUpdateRequest", () => {
    it("returns true for a valid 4-quadrant payload with default values", () => {
        expect(isIQuadrantUpdateRequest({quadrants: buildValidQuadrants()})).toBe(true);
    });

    it("returns true for custom titles at boundary lengths (1 and 50 chars after trimming), reordered positions, and 1 visible quadrant", () => {
        const quadrants: IQuadrantConfig[] = [
            {name: TaskListEnum.Delegate, displayTitle: "  A  ", position: 0, visible: false},
            {name: TaskListEnum.Trash, displayTitle: "x".repeat(50), position: 1, visible: false},
            {name: TaskListEnum.Now, displayTitle: `  ${"y".repeat(50)}  `, position: 2, visible: false},
            {name: TaskListEnum.Own, displayTitle: "Schedule & Plan", position: 3, visible: true},
        ];
        expect(isIQuadrantUpdateRequest({quadrants})).toBe(true);
    });

    it("returns true for duplicate display titles across different canonical quadrants", () => {
        const quadrants = buildValidQuadrants().map((q) => ({...q, displayTitle: "Same Title"}));
        expect(isIQuadrantUpdateRequest({quadrants})).toBe(true);
    });

    it("returns false for null, undefined, primitives, arrays, or missing quadrants property", () => {
        expect(isIQuadrantUpdateRequest(null)).toBe(false);
        expect(isIQuadrantUpdateRequest(undefined)).toBe(false);
        expect(isIQuadrantUpdateRequest("quadrants")).toBe(false);
        expect(isIQuadrantUpdateRequest(42)).toBe(false);
        expect(isIQuadrantUpdateRequest(true)).toBe(false);
        expect(isIQuadrantUpdateRequest([])).toBe(false);
        expect(isIQuadrantUpdateRequest({})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: null})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: "not-an-array"})).toBe(false);
        expect(isIQuadrantUpdateRequest(Object.assign(() => undefined, {quadrants: buildValidQuadrants()}))).toBe(
            false,
        );
    });

    it("returns false when quadrants array length is not 4", () => {
        const valid = buildValidQuadrants();
        expect(isIQuadrantUpdateRequest({quadrants: []})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: valid.slice(0, 3)})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: [...valid, valid[0]]})).toBe(false);
    });

    it("returns false when any quadrant entry is not a non-null object", () => {
        const withNull = [null, ...buildValidQuadrants().slice(1)];
        const withPrimitive = ["Own", ...buildValidQuadrants().slice(1)];
        const fnEntry = Object.assign(
            function Own(): void {
                return undefined;
            },
            {displayTitle: "Own", position: 0, visible: true},
        );
        const withFn = [fnEntry, ...buildValidQuadrants().slice(1)];
        expect(isIQuadrantUpdateRequest({quadrants: withNull})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: withPrimitive})).toBe(false);
        expect(isIQuadrantUpdateRequest({quadrants: withFn})).toBe(false);
    });

    it("returns false for non-matrix list names (Backlog, Done, unknown) or duplicate quadrant names", () => {
        const withBacklog = buildValidQuadrants();
        withBacklog[0] = {...withBacklog[0], name: TaskListEnum.Backlog};
        expect(isIQuadrantUpdateRequest({quadrants: withBacklog})).toBe(false);

        const withDone = buildValidQuadrants();
        withDone[1] = {...withDone[1], name: TaskListEnum.Done};
        expect(isIQuadrantUpdateRequest({quadrants: withDone})).toBe(false);

        const withUnknown = buildValidQuadrants();
        withUnknown[2] = {...withUnknown[2], name: "Other" as TaskListEnum};
        expect(isIQuadrantUpdateRequest({quadrants: withUnknown})).toBe(false);

        const withDuplicateName = buildValidQuadrants();
        withDuplicateName[3] = {...withDuplicateName[3], name: TaskListEnum.Own};
        expect(isIQuadrantUpdateRequest({quadrants: withDuplicateName})).toBe(false);
    });

    it("returns false for empty, whitespace-only, non-string, or >50-character trimmed displayTitle", () => {
        const emptyTitle = buildValidQuadrants();
        emptyTitle[0] = {...emptyTitle[0], displayTitle: ""};
        expect(isIQuadrantUpdateRequest({quadrants: emptyTitle})).toBe(false);

        const whitespaceTitle = buildValidQuadrants();
        whitespaceTitle[1] = {...whitespaceTitle[1], displayTitle: "   \t\n  "};
        expect(isIQuadrantUpdateRequest({quadrants: whitespaceTitle})).toBe(false);

        const overMaxTitle = buildValidQuadrants();
        overMaxTitle[2] = {...overMaxTitle[2], displayTitle: "a".repeat(51)};
        expect(isIQuadrantUpdateRequest({quadrants: overMaxTitle})).toBe(false);

        const nonStringTitle = buildValidQuadrants();
        nonStringTitle[3] = {...nonStringTitle[3], displayTitle: 123 as unknown as string};
        expect(isIQuadrantUpdateRequest({quadrants: nonStringTitle})).toBe(false);
    });

    it("returns false when positions do not form a bijection of {0, 1, 2, 3}", () => {
        const duplicatePos = buildValidQuadrants();
        duplicatePos[3] = {...duplicatePos[3], position: 2};
        expect(isIQuadrantUpdateRequest({quadrants: duplicatePos})).toBe(false);

        const negativePos = buildValidQuadrants();
        negativePos[0] = {...negativePos[0], position: -1};
        expect(isIQuadrantUpdateRequest({quadrants: negativePos})).toBe(false);

        const outOfRangePos = buildValidQuadrants();
        outOfRangePos[3] = {...outOfRangePos[3], position: 4};
        expect(isIQuadrantUpdateRequest({quadrants: outOfRangePos})).toBe(false);

        const floatPos = buildValidQuadrants();
        floatPos[1] = {...floatPos[1], position: 1.5};
        expect(isIQuadrantUpdateRequest({quadrants: floatPos})).toBe(false);

        const nonNumberPos = buildValidQuadrants();
        nonNumberPos[0] = {...nonNumberPos[0], position: "0" as unknown as number};
        expect(isIQuadrantUpdateRequest({quadrants: nonNumberPos})).toBe(false);
    });

    it("returns false when visible is not a boolean or when all 4 quadrants have visible: false", () => {
        const nonBooleanVisible = buildValidQuadrants();
        nonBooleanVisible[0] = {...nonBooleanVisible[0], visible: "true" as unknown as boolean};
        expect(isIQuadrantUpdateRequest({quadrants: nonBooleanVisible})).toBe(false);

        const allHidden = buildValidQuadrants().map((q) => ({...q, visible: false}));
        expect(isIQuadrantUpdateRequest({quadrants: allHidden})).toBe(false);
    });
});
