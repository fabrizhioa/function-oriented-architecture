![FOPA — Function-Oriented Programming Architecture](https://raw.githubusercontent.com/fabrizhioa/function-oriented-architecture/main/assets/fopa-banner.jpg)

# @fabrizhioa/fopa

**Zero-dependency core primitives for FOPA (Function-Oriented Programming Architecture): `Result<T, E>` and immutable `DomainError`.**

No classes. No `this`. No hidden `throw` statements. ~1.2 KB ESM, works in Bun, Node.js, Deno, Edge, and browsers.

## Install

```bash
npm install @fabrizhioa/fopa
# or
bun add @fabrizhioa/fopa
```

## Quick Example

```ts
import {
  createDomainError,
  err,
  ok,
  match,
  tryAsync,
  type DomainError,
  type Result,
} from "@fabrizhioa/fopa";

type UserError =
  | DomainError<"EMAIL_ALREADY_EXISTS">
  | DomainError<"USER_NOT_FOUND">;

export const createUserActions = (deps: { findByEmail: (e: string) => boolean }) => {
  const register = (email: string): Result<{ email: string }, UserError> => {
    if (deps.findByEmail(email)) {
      return err(createDomainError("EMAIL_ALREADY_EXISTS", "Email already in use", { email }));
    }
    return ok({ email });
  };

  return Object.freeze({ register });
};

const result = createUserActions({ findByEmail: () => false }).register("ada@fopa.dev");

const message = match(result, {
  ok: (user) => `Registered ${user.email}`,
  err: (error) => `[${error.code}] ${error.message}`,
});
```

## API

- `ok(value)` / `err(error)` — Frozen immutable `Result<T, E>` constructors
- `isOk(res)` / `isErr(res)` — Type guards
- `map(res, fn)` / `mapErr(res, fn)` / `flatMap(res, fn)` — Composable transformations
- `unwrapOr(res, fallback)` / `match(res, { ok, err })` — Exhaustive unwrapping
- `trySync(fn, onThrow)` / `tryAsync(fn, onThrow)` — Capture external exceptions at boundaries
- `createDomainError(code, message, details?)` — Plain frozen domain error objects (zero `class extends Error`)

## Full Standard & Examples

See the main repository: [fabrizhioa/function-oriented-architecture](https://github.com/fabrizhioa/function-oriented-architecture)
