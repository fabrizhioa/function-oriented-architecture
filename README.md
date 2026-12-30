<p align="center">
  <img src="./assets/fopa-banner.jpg" alt="FOPA — Function-Oriented Programming Architecture" width="100%" />
</p>

# FOPA — Function-Oriented Programming Architecture

**The pragmatic TypeScript architecture for Serverless, Edge, React Server Actions, and AI coding agents: Zero classes, zero `this`, zero mocks.**

[![CI](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml)
[![npm: @fabrizhioa/fopa](https://img.shields.io/npm/v/@fabrizhioa/fopa?label=%40fabrizhioa%2Ffopa&color=16a34a)](https://www.npmjs.com/package/@fabrizhioa/fopa)
[![npm: @fabrizhioa/eslint-plugin-fopa](https://img.shields.io/npm/v/@fabrizhioa/eslint-plugin-fopa?label=eslint-plugin-fopa&color=16a34a)](https://www.npmjs.com/package/@fabrizhioa/eslint-plugin-fopa)
[![npm: @fabrizhioa/fopa-cli](https://img.shields.io/npm/v/@fabrizhioa/fopa-cli?label=fopa-cli&color=16a34a)](https://www.npmjs.com/package/@fabrizhioa/fopa-cli)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

> [Leer en Español (README.es.md)](./README.es.md)

---

## Live Workflow Demo

<p align="center">
  <img src="./assets/fopa-demo.svg" alt="FOPA CLI and Zero-Mock Testing Live Demo" width="100%" />
</p>

> 🎬 **1080p Launch Video (MP4):** [Download / Watch `assets/fopa-demo.mp4`](./assets/fopa-demo.mp4) (ready for X, LinkedIn, and Reddit)

## Install in 10 Seconds

```bash
# 1. Core Result<T, E> & DomainError primitives (~1.2 KB, zero deps)
npm install @fabrizhioa/fopa

# 2. Enforce FOPA automatically with ESLint 9
npm install -D @fabrizhioa/eslint-plugin-fopa

# 3. Scaffold features + AI coding agent rules (AGENTS.md, CLAUDE.md, Cursor)
npx @fabrizhioa/fopa-cli init --ai
npx @fabrizhioa/fopa-cli add feature billing
npx @fabrizhioa/fopa-cli doctor src
```

*(Works with `npm`, `pnpm`, `yarn`, and `bun` / `bunx`.)*

---

## Architecture at a Glance

```mermaid
flowchart LR
    UI["App / HTTP / Server Actions"] --> FEAT_A["features/billing/index.ts"]
    UI --> FEAT_B["features/subscriptions/index.ts"]
    FEAT_A -->|"types + injected port only"| FEAT_B
    FEAT_A --> CORE["core/db.ts (withTransaction)"]
    FEAT_B --> CORE
    FEAT_A --> FOPA["@fabrizhioa/fopa (Result<T, E>)"]
    FEAT_B --> FOPA
```

FOPA replaces legacy OOP ceremony (`class`, `this`, decorators, DI containers) with a **lint-enforced** standard built on 4 pillars:

1. **Closure Injection (Zero `class`, Zero `this`):** Dependencies enter as plain function arguments — no constructors, no DI containers, no reflection.
2. **Explicit `Result<T, E>` Errors:** Expected domain failures are typed return values (`ok` / `err`), never hidden `throw` statements.
3. **Feature-Based Isolation:** Each domain lives in `src/features/<name>/` and exposes only its public `index.ts`.
4. **Zero-Mock Testing & AI-Native Rules:** Unit tests pass plain in-memory fakes directly into factories, and `ai-rules/` (`AGENTS.md`, `CLAUDE.md`, Cursor `.mdc`, `SKILL.md`) keeps AI coding agents 100% compliant.

---

## OOP vs FOPA

<p align="center">
  <img src="./assets/fopa-vs-oop.jpg" alt="Legacy OOP vs FOPA Architecture Comparison" width="100%" />
</p>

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
    return ok(deps.repo.extend(userId, days));
  };

  return Object.freeze({ extend });
};
```

### ✅ Zero-Mock Unit Test (Runs in < 1 ms)
```ts
test("extends subscription without mocks or DI containers", () => {
  const store = new Map();
  const subs = createSubscriptionActions({
    repo: {
      findByUserId: (id) => store.get(id) ?? null,
      upsert: (sub) => store.set(sub.userId, sub),
    },
    generateId: () => "sub_1",
    now: () => new Date("2026-01-01T00:00:00.000Z"),
  });

  const res = subs.activateOrExtend({ userId: "u1", plan: "pro", days: 30 });
  expect(res.ok).toBe(true);
});
```

---

## Packages & Runnable Example

| Package / Folder | Description |
|---|---|
| [`@fabrizhioa/fopa`](./packages/fopa) | Zero-dependency core primitives: `Result<T, E>`, `ok`, `err`, `map`, `flatMap`, `match`, `tryAsync`, `createDomainError`. |
| [`@fabrizhioa/eslint-plugin-fopa`](./packages/eslint-plugin-fopa) | ESLint 9 flat-config plugin enforcing `fopa/no-classes`, `fopa/no-this`, and `fopa/no-cross-feature-imports`. |
| [`@fabrizhioa/fopa-cli`](./packages/fopa-cli) | CLI to scaffold features (`add feature`), install AI rules (`init --ai`), and audit repos (`doctor`). |
| [`ai-rules/`](./ai-rules) | Ready-to-use AI-Native rules: `AGENTS.md`, `CLAUDE.md`, Cursor `.mdc`, and `SKILL.md`. |
| [`examples/hono-bun-sqlite`](./examples/hono-bun-sqlite) | Full runnable API (Bun + Hono + Zod + `bun:sqlite`) with `users`, `subscriptions`, transactional `billing`, and 0-mock tests. |

---

## Run the Reference App Locally (< 2 Seconds)

```bash
git clone https://github.com/fabrizhioa/function-oriented-architecture.git
cd function-oriented-architecture
bun install
bun test
bun run lint
bun run typecheck
bun run dev:example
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
