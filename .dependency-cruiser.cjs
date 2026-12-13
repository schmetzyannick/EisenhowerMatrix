/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
    forbidden: [
        {
            name: "no-circular",
            severity: "error",
            comment:
                "Circular dependencies are forbidden across backend, frontend, and shared (exempting legacy type-only cycle app.component.ts <-> TaskPersistenceUtils.ts).",
            from: {},
            to: {
                circular: true,
                viaSomeNot: [
                    "^frontend/src/app/app\\.component\\.ts$",
                    "^frontend/src/utils/TaskPersistenceUtils\\.ts$",
                ],
            },
        },
        {
            name: "shared-is-pure",
            severity: "error",
            comment: "Shared Kernel (shared/) must not import from backend, frontend, or smoketests.",
            from: {
                path: "^shared",
            },
            to: {
                path: "^(backend|frontend|smoketests)",
            },
        },
        {
            name: "no-backend-to-frontend",
            severity: "error",
            comment: "Backend must never import from frontend.",
            from: {
                path: "^backend",
            },
            to: {
                path: "^frontend",
            },
        },
        {
            name: "no-frontend-to-backend",
            severity: "error",
            comment: "Frontend must never import from backend.",
            from: {
                path: "^frontend",
            },
            to: {
                path: "^backend",
            },
        },
        {
            name: "backend-database-no-router",
            severity: "error",
            comment: "Persistence layer (backend/src/database) must not import API routers (backend/src/router).",
            from: {
                path: "^backend/src/database",
            },
            to: {
                path: "^backend/src/router",
            },
        },
        {
            name: "backend-utils-no-router-or-database",
            severity: "error",
            comment: "Utilities (backend/src/utils) must not import routers or database models.",
            from: {
                path: "^backend/src/utils",
            },
            to: {
                path: "^backend/src/(router|database)",
            },
        },
    ],
    options: {
        doNotFollow: {
            path: "node_modules",
        },
        tsPreCompilationDeps: true,
        tsConfig: {
            fileName: "tsconfig.json",
        },
    },
};
