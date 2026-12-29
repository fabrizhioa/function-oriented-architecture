# Zero-Mock Testing in FOPA

One of FOPA's biggest practical advantages is **testing speed and simplicity**.

Because dependencies are injected as plain function arguments (closures) rather than hidden inside class constructors or DI containers (`@Inject`, `Test.createTestingModule`, `jest.mock`), unit tests require **zero mocking libraries**.

## Example (15 lines, runs in < 1ms)

```ts
import { describe, expect, test } from "bun:test";
import { createSubscriptionActions } from "./factory";

test("stacks extension days on an active subscription", () => {
  const store = new Map();
  const subs = createSubscriptionActions({
    repo: {
      findByUserId: (id) => store.get(id) ?? null,
      upsert: (sub) => store.set(sub.userId, sub),
    },
    generateId: () => "sub_1",
    now: () => new Date("2026-01-01T00:00:00.000Z"),
  });

  const result = subs.activateOrExtend({ userId: "u1", plan: "pro", days: 30 });
  expect(result.ok).toBe(true);
});
```

## Why This Matters
- **No module patching:** `jest.mock` and `vi.mock` break on refactors and hide coupling.
- **Deterministic clocks & IDs:** Passing `now` and `generateId` into the factory eliminates flaky date tests.
- **Real integration tests are equally trivial:** Swap the in-memory map for `createSqliteDb(":memory:")` (see `examples/hono-bun-sqlite/src/app.test.ts`).
