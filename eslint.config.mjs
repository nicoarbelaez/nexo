import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier/flat';
import unusedImports from 'eslint-plugin-unused-imports';
import tailwindCanonicalClasses from 'eslint-plugin-tailwind-canonical-classes';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  ...tailwindCanonicalClasses.configs['flat/recommended'],
  {
    plugins: {
      'unused-imports': unusedImports,
    },
    rules: {
      // Absolute ban on `any`
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'off',
      '@typescript-eslint/no-unsafe-member-access': 'off',
      '@typescript-eslint/no-unsafe-call': 'off',
      '@typescript-eslint/no-unsafe-return': 'off',
      '@typescript-eslint/no-unsafe-argument': 'off',

      // Unused imports / vars / functions
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'error',
      'unused-imports/no-unused-vars': [
        'error',
        {
          vars: 'all',
          varsIgnorePattern: '^_',
          args: 'after-used',
          argsIgnorePattern: '^_',
          ignoreRestSiblings: true,
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      'no-console': ['warn', { allow: ['warn', 'error'] }],
      'prefer-const': 'error',
      'no-var': 'error',

      // The Decimal boundary (AGENTS.md "Money / numeric", design §9.3):
      // `src/shared/money/**` is the only place allowed to import `Decimal`.
      // Everywhere else must go through `Money`/`toMoney`/`moneyToWire` etc.
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@prisma/client-runtime-utils',
              importNames: ['Decimal'],
              message:
                'Decimal must only be imported inside src/shared/money/** — use Money/toMoney/roundMoney/moneyToWire instead.',
            },
          ],
        },
      ],

      // Same suggestions as Tailwind IntelliSense `suggestCanonicalClasses`
      'tailwind-canonical-classes/tailwind-canonical-classes': [
        'warn',
        {
          cssPath: './src/app/globals.css',
          calleeFunctions: ['cn', 'clsx', 'classNames', 'twMerge', 'cva'],
        },
      ],
    },
  },
  {
    files: ['src/modules/pdf/**/*.{ts,tsx}'],
    rules: {
      // PDF HTML is rendered via Puppeteer; next/image is not applicable.
      '@next/next/no-img-element': 'off',
    },
  },
  {
    // The Decimal boundary itself — the one place allowed to import Decimal.
    files: ['src/shared/money/**/*.{ts,tsx}'],
    rules: {
      'no-restricted-imports': 'off',
    },
  },
  {
    // Registry output (Animate UI / ReUI) — keep upstream patterns intact.
    // Treated as a dependency, not as our code: see AGENTS.md §1e. The ReUI
    // data grid deliberately reads refs during render and syncs TanStack v9's
    // readonly `options` from an effect; both are documented upstream and
    // rewriting them would fork the vendored file.
    files: [
      'src/components/animate-ui/**/*.{ts,tsx}',
      'src/components/reui/data-grid/**/*.{ts,tsx}',
      'src/components/reui/filters.tsx',
      'src/hooks/use-controlled-state.tsx',
      'src/hooks/use-is-in-view.tsx',
    ],
    linterOptions: {
      // Upstream ships disable directives for rule versions we do not run.
      reportUnusedDisableDirectives: 'off',
    },
    rules: {
      'react-hooks/static-components': 'off',
      'react-hooks/set-state-in-effect': 'off',
      'react-hooks/refs': 'off',
      'react-hooks/use-memo': 'off',
      'react-hooks/exhaustive-deps': 'off',
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-unused-vars': 'off',
      'unused-imports/no-unused-imports': 'off',
      'unused-imports/no-unused-vars': 'off',
    },
  },
  {
    files: ['**/*.{test,spec}.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
    },
  },
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'src/generated/**',
    'src/modules/pdf/styles/tailwind.css',
    '.playwright-cli/**',
  ]),
]);

export default eslintConfig;
