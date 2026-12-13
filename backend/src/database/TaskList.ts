import {DataTypes, Model, Sequelize} from "sequelize";
import {MAX_QUADRANT_TITLE_LENGTH} from "../../../shared/types/IQuadrantConfig";
import {TaskListEnum} from "../../../shared/types/TaskListEnum";
import {User} from "./User";

/**
 * The tasklist model.
 */
export class TaskList extends Model {
    /**
     * Creates the tasklist table in the provided Sequelize instance.
     * @param sequelize Sequelize instance to initialize the model on.
     */
    public static initialize(sequelize: Sequelize): void {
        this.init(
            {
                id: {type: DataTypes.INTEGER, allowNull: false, autoIncrement: true, primaryKey: true},
                name: {type: DataTypes.STRING, allowNull: false},
                displayTitle: {
                    type: DataTypes.STRING(MAX_QUADRANT_TITLE_LENGTH),
                    allowNull: true,
                    defaultValue: null,
                },
                position: {type: DataTypes.INTEGER, allowNull: true, defaultValue: null},
                visible: {type: DataTypes.BOOLEAN, allowNull: false, defaultValue: true},
                userId: {
                    type: DataTypes.INTEGER,
                    references: {model: User, key: "id"},
                },
            },
            {
                sequelize,
                tableName: "tsaklists",
            },
        );
    }

    /**
     * Counter in the database.
     */
    public id!: number;
    /**
     * ListName.
     */
    public name!: TaskListEnum;
    /**
     * Optional user-customized display title for the quadrant.
     */
    public displayTitle!: string | null;
    /**
     * Optional zero-based slot index for matrix quadrants.
     */
    public position!: number | null;
    /**
     * Whether the quadrant is visible in the matrix grid.
     */
    public visible!: boolean;
    /**
     * Reference to the users table.
     */
    public userId!: number;
    /**
     * First save timestamp.
     */
    public createdAt!: Date;
    /**
     * Last save timestamp.
     */
    public updatedAt!: Date;
}
