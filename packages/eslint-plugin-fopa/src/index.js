import { noClassesRule } from "./rules/no-classes.js";
import { noThisRule } from "./rules/no-this.js";
import { noCrossFeatureImportsRule } from "./rules/no-cross-feature-imports.js";

const rules = {
  "no-classes": noClassesRule,
  "no-this": noThisRule,
  "no-cross-feature-imports": noCrossFeatureImportsRule,
};

const plugin = {
  meta: {
    name: "eslint-plugin-fopa",
    version: "1.0.0",
  },
  rules,
  configs: {},
};

plugin.configs.recommended = {
  name: "fopa/recommended",
  plugins: {
    fopa: plugin,
  },
  rules: {
    "fopa/no-classes": "error",
    "fopa/no-this": "error",
    "fopa/no-cross-feature-imports": "error",
  },
};

export default plugin;
export { rules };
