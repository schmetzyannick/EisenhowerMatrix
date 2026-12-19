import {DataTypes, Model, ModelAttributes, Sequelize} from "sequelize";
import {TaskList} from "./TaskList";

/**
 * The task databse model.
 */
export class Task extends Model {
    /**
     * Creates the task table in the provided Sequelize instance.
     * @param sequelize Sequelize instance to.
     */
    public static initialize(sequelize: Sequelize): void {
        this.init(Task.attributes, {
            sequelize,
            tableName: "tasks",
        });
    }

    private static readonly attributes: ModelAttributes = {
        id: {
            type: DataTypes.INTEGER,
            allowNull: false,
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        description: {
            type: DataTypes.STRING,
            allowNull: false,
        },
        status: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
        },
        priorityInList: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: -1,
        },
        dueDate: {
            type: DataTypes.DATEONLY,
            allowNull: true,
            defaultValue: null,
        },
        taskListId: {
            type: DataTypes.INTEGER,
            references: {
                model: TaskList,
                key: "id",
            },
        },
    };

    /**
     * Counter in the database.
     */
    public id!: number;
    /**
     * Frountend Id.
     */
    public name!: string;
    /**
     * Text set by user.
     */
    public description!: string;
    /**
     * Done or not.
     */
    public status!: boolean;
    /**
     * Done or not.
     */
    public priorityInList!: number;
    /**
     * Optional calendar due date in YYYY-MM-DD format.
     */
    public dueDate!: string | null;
    /**
     * List id.
     */
    public taskListId!: number;
    /**
     * First save timestamp.
     */
    public createdAt!: Date;
    /**
     * Last save timestamp.
     */
    public updatedAt!: Date;
}
