// @ts-check
import { bringitEslintConfig } from '@bringit/eslint-config';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';

export default [
  ...bringitEslintConfig({
    tsconfigRootDir: import.meta.dirname,
  }),
  eslintPluginPrettierRecommended,
];
