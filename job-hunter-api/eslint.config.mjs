import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['build', 'coverage']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
    },
    rules: {
      // --fix removes unused imports; other unused code is only reported
      '@typescript-eslint/no-unused-vars': [
        'error',
        { enableAutofixRemoval: { imports: true } },
      ],
      // "import x = require('x')" is how this project loads CommonJS packages
      '@typescript-eslint/no-require-imports': [
        'error',
        { allowAsImport: true },
      ],
    },
  },
  prettier,
]);
