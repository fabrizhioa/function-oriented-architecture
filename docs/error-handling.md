# Error Handling in FOPA (`Result<T, E>`)

In traditional OOP TypeScript, throwing custom `Error` subclasses hides failure modes from the type system. Callers have no compiler guarantee that they handled `"EMAIL_ALREADY_EXISTS"` or `"INSUFFICIENT_FUNDS"`.

FOPA models every expected domain failure as a **value** using `Result<T, E>` and `createDomainError` from `fopa`.

## Pattern

```ts
import { createDomainError, err, ok, type DomainError, type Result } from "@fabrizhioa/fopa";

export type UserError =
  | DomainError<"INVALID_USER_INPUT">
  | DomainError<"EMAIL_ALREADY_EXISTS">;

export const createUserActions = (deps: UserDeps) => {
  const register = (input: CreateUserInput): Result<User, UserError> => {
    if (deps.repo.findByEmail(input.email)) {
      return err(
        createDomainError("EMAIL_ALREADY_EXISTS", "Email already registered", {
          email: input.email,
        })
      );
    }
    const user = Object.freeze({ id: deps.generateId(), ...input });
    deps.repo.insert(user);
    return ok(user);
  };

  return Object.freeze({ register });
};
```

## Handling External Exceptions

Wrap third-party SDKs or network calls at the boundary with `tryAsync` / `trySync`:

```ts
import { createDomainError, tryAsync } from "@fabrizhioa/fopa";

const chargeResult = await tryAsync(
  () => stripe.paymentIntents.create({ amount: 3000, currency: "usd" }),
  (cause) =>
    createDomainError(
      "PAYMENT_GATEWAY_ERROR",
      cause instanceof Error ? cause.message : "Unexpected payment failure"
    )
);
```

## Benefits
- Exhaustive TypeScript narrowing on `result.ok` and `result.error.code`.
- Zero `class CustomError extends Error` prototype hacks.
- HTTP/RPC handlers map `error.code` to status codes deterministically in 3 lines.
