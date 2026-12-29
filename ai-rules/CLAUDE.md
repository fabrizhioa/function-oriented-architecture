# CLAUDE.md — FOPA Architectural Contract

This repository follows **FOPA (Function-Oriented Programming Architecture)**.

- **Forbidden:** `class`, `this`, `extends Error`, global mutable singletons, `jest.mock` for domain logic, and deep cross-feature imports (`features/a` -> `features/b/factory`).
- **Required:**
  - Closure-injected factories: `export const create<Domain>Actions = (deps) => ({ ... })`.
  - Explicit `Result<T, E>` return values (`ok` / `err` from `fopa`).
  - Domain folders under `src/features/<domain>/{types.ts,factory.ts,index.ts,factory.test.ts}`.
  - Unit tests pass plain fake objects directly to the factory with zero mocking libraries.
- **Verification:** Run `bun run lint` (enforces `eslint-plugin-fopa`) and `bun test` before finishing any task.
