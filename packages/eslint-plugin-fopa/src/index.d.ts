import type { ESLint, Linter, Rule } from "eslint";

declare const plugin: ESLint.Plugin & {
  rules: {
    "no-classes": Rule.RuleModule;
    "no-this": Rule.RuleModule;
    "no-cross-feature-imports": Rule.RuleModule;
  };
  configs: {
    recommended: Linter.Config;
  };
};

export default plugin;
