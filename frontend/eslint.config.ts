import { defineConfigWithVueTs, vueTsConfigs } from '@vue/eslint-config-typescript'
import { globalIgnores } from 'eslint/config'
import skipFormatting from 'eslint-config-prettier/flat'
import { importX } from 'eslint-plugin-import-x'
import pluginOxlint from 'eslint-plugin-oxlint'
import pluginVue from 'eslint-plugin-vue'

// To allow more languages other than `ts` in `.vue` files, uncomment the following lines:
// import { configureVueProject } from '@vue/eslint-config-typescript'
// configureVueProject({ scriptLangs: ['ts', 'tsx'] })
// More info at https://github.com/vuejs/eslint-config-typescript/#advanced-setup

export default defineConfigWithVueTs(
  {
    name: 'app/files-to-lint',
    files: ['**/*.{vue,ts,mts,tsx}'],
  },

  globalIgnores(['**/dist/**', '**/dist-ssr/**', '**/coverage/**']),

  ...pluginVue.configs['flat/essential'],
  vueTsConfigs.recommended,

  ...pluginOxlint.buildFromOxlintConfigFile('.oxlintrc.json'),

  {
    name: 'app/readability',
    plugins: { 'import-x': importX },
    settings: {
      // `@/` is this app's own code, not a package.
      'import-x/internal-regex': '^@/',
    },
    rules: {
      // Every file's imports read alike: packages first, then the app's own
      // modules, each group sorted.
      'import-x/order': [
        'error',
        {
          groups: ['builtin', 'external', 'internal'],
          alphabetize: { order: 'asc', caseInsensitive: true },
          'newlines-between': 'always',
        },
      ],
      // Names inside one import's braces sorted too; import-x/order sorts the lines.
      'sort-imports': ['error', { ignoreCase: true, ignoreDeclarationSort: true }],
      // The app's own modules always by `@/`, so a file can move without its imports changing.
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['./*', '../*'], message: 'Import by `@/` instead.' }] },
      ],

      'prefer-template': 'error',
      'no-throw-literal': 'error',

      // Warnings, not errors: signs a function does too much and wants splitting.
      complexity: ['warn', { max: 12 }],
      'max-depth': ['warn', 4],
      'max-nested-callbacks': ['warn', 3],
      'max-lines-per-function': ['warn', { max: 120, skipBlankLines: true, skipComments: true }],
    },
  },

  skipFormatting,
)
