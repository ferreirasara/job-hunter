import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores(['build']),
  js.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      // --fix removes unused imports; other unused code is only reported
      '@typescript-eslint/no-unused-vars': [
        'error',
        { enableAutofixRemoval: { imports: true } },
      ],
    },
  },
  prettier,
]);
