---
name: fopa
description: Enforce Function-Oriented Programming Architecture (zero classes, zero `this`, closure injection, explicit Result<T, E>, feature isolation, and zero-mock testing) in TypeScript apps.
---

# FOPA — Function-Oriented Programming Architecture

Use this skill whenever adding features, refactoring services, or writing tests in a FOPA TypeScript codebase.

## Feature Blueprint

Every domain feature lives in `src/features/<name>/`:

1. `types.ts` — Readonly data contracts, narrow dependency ports, and union of `DomainError` codes.
2. `factory.ts` — `export const create<Name>Actions = (deps) => ({ ... })` using closure injection and returning `Result<T, E>`.
3. `index.ts` — Public exports only.
4. `factory.test.ts` — Fast unit tests injecting plain in-memory fakes (no module mocks).

## Checklist

- [ ] Zero `class` and zero `this` keywords.
- [ ] All domain errors modeled as `Result<T, E>` (`ok`/`err`).
- [ ] No deep imports into another feature's internal files.
- [ ] Unit tests pass without mocking modules or spinning up a database.
