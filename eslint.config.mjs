import tseslint from "typescript-eslint";
import fopa from "./packages/eslint-plugin-fopa/src/index.js";

export default tseslint.config(
  {
    ignores: ["**/node_modules/**", "**/dist/**", "**/.next/**"],
  },
  ...tseslint.configs.recommended,
  {
    files: ["packages/**/*.{ts,js}", "examples/**/*.{ts,js}"],
    ...fopa.configs.recommended,
  }
);
