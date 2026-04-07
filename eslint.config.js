import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import prettier from 'eslint-plugin-prettier';

export default [
    // base JS rules
    js.configs.recommended,

    // TypeScript rules
    ...tseslint.configs.recommended,

    {
        files: ['**/*.ts'],
        languageOptions: {
            parser: tseslint.parser,
            parserOptions: {
                project: ['./tsconfig.json']
            },
        },
        plugins: {
            prettier,
        },
        rules: {
            'prettier/prettier': 'error',

            '@typescript-eslint/no-unused-vars': 'warn',
            '@typescript-eslint/no-explicit-any': 'off',
            '@typescript-eslint/explicit-function-return-type': 'off'
        },
    },
    {
        ignores: ['node_modules', 'dist']
    }
]
