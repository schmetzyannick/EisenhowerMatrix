/** @type {import('@stryker-mutator/api/core').PartialStrykerOptions} */
export default {
    packageManager: "npm",
    testRunner: "vitest",
    vitest: {
        configFile: "vitest.backend.config.ts",
    },
    mutate: [
        "shared/types/**/*.ts",
        "backend/src/router/**/*.ts",
        "backend/src/utils/**/*.ts",
        "!**/*.spec.ts",
    ],
    reporters: ["clear-text", "progress", "html"],
    coverageAnalysis: "perTest",
    thresholds: {
        high: 80,
        low: 60,
        break: null,
    },
};
