import {defineConfig} from "vitest/config";

export default defineConfig({
    test: {
        environment: "node",
        globals: true,
        include: ["backend/**/*.spec.ts", "shared/**/*.spec.ts"],
        coverage: {
            provider: "v8",
            reporter: ["text", "lcov"],
            include: ["backend/src/**/*.ts", "shared/**/*.ts"],
            exclude: ["**/*.spec.ts"],
            thresholds: {
                lines: 70,
                statements: 70,
                branches: 70,
                functions: 60,
            },
        },
    },
});
