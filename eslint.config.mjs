import {defineConfig, globalIgnores} from "eslint/config";
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import jsdoc from "eslint-plugin-jsdoc";
import eslintPluginPrettierRecommended from "eslint-plugin-prettier/recommended";
import globals from "globals";

const TARGET_FILES = ["backend/**/*.ts", "frontend/**/*.ts", "shared/**/*.ts"];

export default defineConfig([
    globalIgnores(["dist/**", "coverage/**", "node_modules/**", "install/**"]),
    {
        files: TARGET_FILES,
        extends: [js.configs.recommended, tseslint.configs.recommended],
        plugins: {
            jsdoc,
        },
        languageOptions: {
            parserOptions: {
                projectService: true,
                tsconfigRootDir: import.meta.dirname,
            },
            globals: {
                ...globals.node,
                ...globals.browser,
            },
        },
        settings: {
            jsdoc: {
                allowOverrideWithoutParam: true,
            },
        },
        rules: {
            complexity: ["error", 30],
            "no-console": "error",
            "no-var": "error",
            "no-unused-expressions": "error",
            "no-cond-assign": ["error", "always"],
            "max-depth": ["error", 6],
            "max-nested-callbacks": ["error", 6],
            "max-lines-per-function": ["error", 40],
            "max-params": ["error", 6],
            "max-statements": ["error", 40],
            "no-async-promise-executor": "off",
            "@typescript-eslint/promise-function-async": "error",
            "@typescript-eslint/prefer-for-of": "error",
            "@typescript-eslint/no-floating-promises": "error",
            "@typescript-eslint/naming-convention": [
                "error",
                {
                    selector: ["interface"],
                    modifiers: ["exported"],
                    format: ["PascalCase"],
                    custom: {
                        regex: "^I[A-Z]",
                        match: true,
                    },
                },
            ],
            "@typescript-eslint/member-ordering": [
                "error",
                {
                    default: [
                        "signature",
                        "public-static-field",
                        "public-static-method",
                        "protected-static-field",
                        "protected-static-method",
                        "private-static-field",
                        "private-static-method",
                        "public-instance-field",
                        "public-abstract-field",
                        "public-field",
                        "protected-instance-field",
                        "protected-abstract-field",
                        "protected-field",
                        "private-instance-field",
                        "private-field",
                        "public-constructor",
                        "protected-constructor",
                        "private-constructor",
                        "constructor",
                        "public-instance-method",
                        "public-abstract-method",
                        "public-method",
                        "protected-instance-method",
                        "protected-abstract-method",
                        "protected-method",
                        "private-instance-method",
                        "private-method",
                        "method",
                    ],
                },
            ],
            "@typescript-eslint/explicit-module-boundary-types": "error",
            "@typescript-eslint/ban-ts-comment": "error",
            "@typescript-eslint/no-unused-vars": "error",
            "@typescript-eslint/no-non-null-assertion": "off",
            "@typescript-eslint/require-await": "off",
            "@typescript-eslint/no-inferrable-types": "off",
            "@typescript-eslint/no-this-alias": "off",
            "jsdoc/require-jsdoc": [
                "error",
                {
                    contexts: [
                        "ExportNamedDeclaration TSInterfaceDeclaration",
                        "ExportNamedDeclaration TSTypeAliasDeclaration",
                        "ExportNamedDeclaration TSEnumDeclaration",
                        "ExportNamedDeclaration ClassDeclaration",
                        'MethodDefinition[accessibility="public"]',
                        'TSAbstractMethodDefinition[accessibility="public"]',
                        "ExportNamedDeclaration TSInterfaceBody>TSPropertySignature",
                        'MethodDefinition[key.name="constructor"][accessibility!="private"][accessibility!="protected"][value.params.length>0]',
                        'ClassBody > PropertyDefinition[accessibility="public"]',
                    ],
                    enableFixer: true,
                    fixerMessage: " TODO: add comment.",
                },
            ],
            "jsdoc/require-param": [
                "error",
                {
                    contexts: ['MethodDefinition[accessibility="public"]', 'MethodDefinition[key.name="constructor"]'],
                },
            ],
            "jsdoc/match-description": [
                "error",
                {
                    mainDescription: "[A-Z].*\\.",
                    tags: {
                        param: true,
                        returns: true,
                        docblock: true,
                    },
                },
            ],
        },
    },
    {
        files: ["**/*.spec.ts"],
        languageOptions: {
            globals: {
                ...globals.vitest,
            },
        },
        rules: {
            "max-lines-per-function": "off",
            "max-statements": "off",
            "jsdoc/require-jsdoc": "off",
            "jsdoc/require-param": "off",
        },
    },
    {
        files: TARGET_FILES,
        ...eslintPluginPrettierRecommended,
    },
]);
