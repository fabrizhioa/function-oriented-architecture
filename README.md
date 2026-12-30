# FOPA — Function-Oriented Programming Architecture

**The pragmatic TypeScript architecture for Serverless, Edge, React Server Actions, and AI coding agents: Zero classes, zero `this`, zero mocks.**

[![CI](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)
[![Runtime: Bun](https://img.shields.io/badge/Runtime-Bun-black.svg)](https://bun.sh)

> [Leer en Español (README.es.md)](./README.es.md)

---

## Why FOPA?

For years, JavaScript and TypeScript backends forced legacy OOP patterns (`class`, `this`, decorators, heavy DI containers) into a language whose superpower is **first-class functions and closures**.

FOPA replaces OOP ceremony with a clean, **lint-enforced** standard built on 4 pillars:

1. **Closure Injection (Zero `class`, Zero `this`):** Dependencies are passed as plain function arguments — no constructors, no DI containers, no reflection.
2. **Explicit `Result<T, E>` Errors:** Expected domain failures are typed return values (`ok` / `err`), never hidden `throw` statements.
3. **Feature-Based Isolation:** Each domain lives in `src/features/<name>/` and exposes a single public `index.ts`.
4. **Zero-Mock Testing & AI-Native Structure:** Unit tests pass plain in-memory fakes directly into factories — and AI coding agents (`AGENTS.md`, `CLAUDE.md`, Cursor rules) generate compliant code on the first try.

---

## OOP vs FOPA

### ❌ Legacy OOP
```ts
export class SubscriptionManager {
  constructor(private db: PrismaClient) {}

  async extend(userId: string, days: number) {
    if (days <= 0) throw new Error("Invalid days"); // Invisible to TypeScript
    return this.db.subscription.update({ ... });    // Fragile `this` binding
  }
}
```

### ✅ FOPA
```ts
import { createDomainError, err, ok, type Result } from "@fabrizhioa/fopa";

export const createSubscriptionActions = (deps: SubscriptionDeps) => {
  const extend = (userId: string, days: number): Result<Subscription, SubscriptionError> => {
    if (days <= 0) {
      return err(createDomainError("INVALID_DAYS", "Days must be positive"));
    }
    const updated = deps.repo.extend(userId, days);
    return ok(updated);
  };

  return Object.freeze({ extend });
};
```

---

## Quick Start (Runs in < 2 Seconds)

Clone this repository and run the entire monorepo — core library, ESLint plugin, CLI, and the **Hono + Bun SQLite** reference app with 3 domain features (`users`, `subscriptions`, `billing`):

```bash
git clone https://github.com/fabrizhioa/function-oriented-architecture.git
cd function-oriented-architecture
bun install
bun test
bun run lint
bun run typecheck
```

Run the reference HTTP API locally:

```bash
bun run dev:example
```

---

## What's Inside This Monorepo

| Path | Description |
|---|---|
| [`packages/fopa`](./packages/fopa) | Zero-dependency core primitives: `Result<T, E>`, `ok`, `err`, `map`, `flatMap`, `match`, `tryAsync`, `createDomainError`. |
| [`packages/eslint-plugin-fopa`](./packages/eslint-plugin-fopa) | ESLint 9 flat-config plugin enforcing `fopa/no-classes`, `fopa/no-this`, and `fopa/no-cross-feature-imports`. |
| [`packages/fopa-cli`](./packages/fopa-cli) | CLI to scaffold features (`fopa add feature billing`), install AI rules (`fopa init --ai`), and audit codebases (`fopa doctor`). |
| [`ai-rules/`](./ai-rules) | Ready-to-use AI-Native rules: `AGENTS.md`, `CLAUDE.md`, Cursor `.mdc`, and `SKILL.md`. |
| [`examples/hono-bun-sqlite`](./examples/hono-bun-sqlite) | Full runnable app (Bun + Hono + Zod + `bun:sqlite`) with `users`, `subscriptions`, `billing`, transactions, and zero-mock tests. |

---

## CLI Usage

```bash
# Scaffold FOPA directories + AI coding agent rules (AGENTS.md, CLAUDE.md, Cursor)
bun run fopa init --ai

# Generate a new domain feature (types.ts, factory.ts, index.ts, factory.test.ts)
bun run fopa add feature invoices

# Audit any directory for forbidden `class` or `this` usage
bun run fopa doctor examples/hono-bun-sqlite/src
```

---

## Enforce FOPA with ESLint 9

```js
// eslint.config.mjs
import fopa from "@fabrizhioa/eslint-plugin-fopa";

export default [
  fopa.configs.recommended,
];
```

Rules enabled by default:
- `fopa/no-classes` — blocks `class` declarations and expressions
- `fopa/no-this` — blocks `this` expressions
- `fopa/no-cross-feature-imports` — blocks importing internal files from another feature

---

## Deep-Dive Documentation

- [Error Handling (`Result<T, E>`)](./docs/error-handling.md)
- [Zero-Mock Testing](./docs/testing.md)
- [Cross-Feature Transactions](./docs/transactions.md)
- [FOPA vs OOP / NestJS / Clean Architecture](./docs/fopa-vs-oop.md)
- [AI-Native Architecture & Agent Rules](./docs/ai-native.md)

---

## License

MIT © [Fabrizhio Al Chariti](https://github.com/fabrizhioa)
