/*
 * Copyright (c) New Cloud Technologies, Ltd., 2013-2026
 *
 * You can not use the contents of the file in any way without New Cloud Technologies, Ltd. written permission.
 * To obtain such a permit, you should contact New Cloud Technologies, Ltd. at http://ncloudtech.com/contact.html
 *
 */

module.exports = {
    extends: ['@squadus/eslint-config'],

    parserOptions: {
        ecmaVersion: 2020,
        project: ['./tsconfig.json'],
        sourceType: 'module',
    },
    rules: {
        semi: 'error',
        camelcase: 'off',
        'object-curly-spacing': ['warn', 'always'],
        'comma-style': ['error', 'last'],
        'max-depth': ['error', 4],
        'no-delete-var': 'error',
        'no-console': [
            'warn',
            {
                allow: ['warn', 'error', 'time', 'timeEnd'],
            },
        ],
        '@typescript-eslint/ban-ts-comment': 'warn',
        '@typescript-eslint/explicit-function-return-type': 'warn',
        '@typescript-eslint/no-explicit-any': 'warn',
        '@typescript-eslint/no-non-null-assertion': 'warn',
        '@typescript-eslint/promise-function-async': 'warn',
        'no-warning-comments': [
            'warn',
            {
                terms: ['todo', 'fixme', 'any other term'],
                location: 'anywhere',
            },
        ],
    },
};
