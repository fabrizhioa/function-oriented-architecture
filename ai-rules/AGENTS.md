# AGENTS.md — FOPA (Function-Oriented Programming Architecture)

> Drop this file in the root of your repository so AI coding agents (Antigravity, Cursor, Claude Code, Codex, Copilot) generate 100% FOPA-compliant TypeScript.

## Non-Negotiable Rules

1. **Zero `class` keywords.** Never write `class Foo {}`, `new Foo()`, or `class extends Error`. Use function factories and plain frozen objects instead.
2. **Zero `this` keywords.** Never reference `this`. Inject dependencies via **closure injection**:
   ```ts
   export const createBillingActions = (deps: BillingDeps) => {
     const charge = async (input: ChargeInput) => { ... };
     return { charge };
   };
   ```
3. **Explicit `Result<T, E>` instead of hidden `throw`.** Domain functions return `ok(value)` or `err(createDomainError(code, message))`. Catch external exceptions at infrastructure boundaries using `tryAsync` / `trySync`.
4. **Feature-Based Isolation.** Group code by domain under `src/features/<feature>/`:
   - `types.ts`: pure readonly types & error codes
   - `factory.ts`: closure-injected business logic
   - `repository.ts` (optional): database adapter implementing a narrow port
   - `routes.ts` / `actions.ts`: HTTP/RPC/Server Action boundary
   - `index.ts`: public API of the feature
   - `factory.test.ts`: zero-mock unit tests injecting plain in-memory fakes
5. **No cross-feature internal imports.** `features/a` may only import from `features/b` (`index.ts`) or `features/b/types.ts` — never `features/b/factory.ts` or `features/b/repository.ts`.
6. **Zero-mock unit tests.** Never use `jest.mock` or module patching for business logic. Pass plain object fakes directly into `create<Feature>Actions(fakeDeps)`.
