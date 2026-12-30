![FOPA — Function-Oriented Programming Architecture](https://raw.githubusercontent.com/fabrizhioa/function-oriented-architecture/main/assets/fopa-banner.jpg)

# @fabrizhioa/eslint-plugin-fopa

**ESLint 9 flat-config plugin enforcing FOPA (Function-Oriented Programming Architecture): zero classes, zero `this`, and strict feature isolation.**

## Install

```bash
npm install -D @fabrizhioa/eslint-plugin-fopa eslint
# or
bun add -d @fabrizhioa/eslint-plugin-fopa eslint
```

## Usage (ESLint 9 Flat Config)

```js
// eslint.config.mjs
import fopa from "@fabrizhioa/eslint-plugin-fopa";

export default [
  fopa.configs.recommended,
];
```

## Included Rules

| Rule | Severity | What it enforces |
|---|---|---|
| `fopa/no-classes` | `error` | Disallows `class` declarations and `class` expressions. Use function factories and closures instead. |
| `fopa/no-this` | `error` | Disallows `this` expressions. Inject dependencies via closure arguments. |
| `fopa/no-cross-feature-imports` | `error` | Blocks importing internal files from another feature (`features/a` cannot import `features/b/factory`; only `features/b` public barrel or `types`). |

## Full Standard & Examples

See the main repository: [fabrizhioa/function-oriented-architecture](https://github.com/fabrizhioa/function-oriented-architecture)
