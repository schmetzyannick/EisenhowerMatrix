import express from "express";
import {IApiTaskList} from "../../../shared/types/IApiTaskList";
import {
    DEFAULT_QUADRANT_POSITIONS,
    IQuadrantConfig,
    isIQuadrantUpdateRequest,
    MATRIX_QUADRANTS,
} from "../../../shared/types/IQuadrantConfig";
import {Database} from "../database/Database";
import {Task} from "../database/Task";
import {TaskList} from "../database/TaskList";
import {User} from "../database/User";
import {Logger} from "../utils/Logger";
import {ResponseUtils} from "../utils/ResonseUtils";

/**
 * Router for the task lists.
 */
export class TaskListRouter {
    /**
     * Must be called to register the routes.
     * @param app The application on wich the routes will be rigistred.
     */
    public static registerRoutes(app: express.Application): void {
        app.get(TaskListRouter.path, TaskListRouter.getTaskLists);
        app.put(TaskListRouter.path, TaskListRouter.createTaskList);
        app.patch(TaskListRouter.quadrantsPath, TaskListRouter.updateQuadrants);
    }

    private static path = "/api/tasklist";
    private static quadrantsPath = "/api/tasklist/quadrants";

    private static async getTaskLists(req: express.Request, res: express.Response): Promise<void> {
        const result: IApiTaskList[] = [];
        // TODO: multi user comatibility
        const user = await User.findOne({
            where: {
                name: "admin",
            },
        });
        if (user !== null) {
            Logger.getLogger().info("Load tasks for user: " + user.name);
            const lists = await TaskList.findAll({
                where: {
                    userId: user.id,
                },
            });
            for (const list of lists) {
                const tasks = await Task.findAll({
                    where: {
                        taskListId: list.id,
                    },
                });
                const mappedTasks: Array<[string, string, boolean, number]> =
                    tasks !== null
                        ? tasks.map((task) => [task.name, task.description, task.status, task.priorityInList])
                        : [];
                result.push({
                    name: list.name,
                    displayTitle: list.displayTitle ?? list.name,
                    position: list.position ?? DEFAULT_QUADRANT_POSITIONS[list.name],
                    visible: list.visible ?? true,
                    tasks: mappedTasks,
                });
            }
        }
        res.status(200).send({
            taskLists: result,
        });
    }

    private static async createTaskList(req: express.Request, res: express.Response): Promise<void> {
        if (req.body.listName === undefined || typeof req.body.listName !== "string") {
            res.status(404).send({error: "Please provide a list name!"});
            return;
        }
        // TODO: multi user comatibility
        const user = await User.findOne({
            where: {
                name: "admin",
            },
        });
        if (user !== null) {
            const newList = await TaskList.create({
                name: req.body.listName,
                userId: user.id,
            });
            if (newList === null) {
                res.status(500).send({error: `Could not create tasklist ${req.body.listName}`});
                return;
            }
        }
        res.status(200).send();
    }

    private static async updateQuadrants(req: express.Request, res: express.Response): Promise<void> {
        if (!isIQuadrantUpdateRequest(req.body)) {
            Logger.getLogger().error("Invalid quadrant update payload");
            res.status(400).send({error: "Invalid quadrant update payload"});
            return;
        }
        const user = await User.findOne({where: {name: "admin"}});
        if (user === null) {
            ResponseUtils.sendResponseUserError(res, "Default user not found");
            return;
        }
        const normalized: IQuadrantConfig[] = [...req.body.quadrants]
            .map((q) => ({
                name: q.name,
                displayTitle: q.displayTitle.trim(),
                position: q.position,
                visible: q.visible,
            }))
            .sort((a, b) => a.position - b.position);
        const updated = await TaskListRouter.persistQuadrantConfigs(user.id, normalized);
        if (!updated) {
            ResponseUtils.sendResponseUserError(res, "One or more matrix tasklists not found");
            return;
        }
        ResponseUtils.sendResponseOk(res, {quadrants: normalized});
    }

    private static async persistQuadrantConfigs(userId: number, quadrants: IQuadrantConfig[]): Promise<boolean> {
        return await Database.getInstance().dbInstance.transaction(async (transaction) => {
            const lists = await TaskList.findAll({
                where: {
                    userId,
                    name: [...MATRIX_QUADRANTS],
                },
                transaction,
            });
            const listIdByName = new Map(lists.map((list) => [list.name, list.id]));
            if (listIdByName.size !== MATRIX_QUADRANTS.length) {
                return false;
            }
            for (const quadrant of quadrants) {
                await TaskList.update(
                    {
                        displayTitle: quadrant.displayTitle,
                        position: quadrant.position,
                        visible: quadrant.visible,
                    },
                    {where: {id: listIdByName.get(quadrant.name)!}, transaction},
                );
            }
            return true;
        });
    }
}
