# Cross-Feature Transactions in FOPA

A common question from senior engineers evaluating functional architectures is:
*"How do you run an atomic database transaction across two different features without decorators, Unit-of-Work classes, or tight coupling?"*

## The Pattern: Inject `withTransaction` + Public Action Ports

1. `core/db.ts` exposes a plain `withTransaction: <T>(fn: () => T) => T` function.
2. `features/billing/types.ts` declares the narrow function signature it needs from `subscriptions` (`activateSubscription`), importing **only types** from `../subscriptions/types`.
3. The composition root (`src/app.ts`) wires `subscriptions.activateOrExtend` and `db.withTransaction` into `createBillingActions`.

```ts
return deps.withTransaction(() => {
  const subResult = deps.activateSubscription({
    userId: input.userId,
    plan: input.plan,
    days: input.days,
  });

  if (!subResult.ok) return subResult;

  const invoice = Object.freeze({
    id: deps.generateId(),
    userId: input.userId,
    amountCents: PLAN_DAILY_CENTS[input.plan] * input.days,
    currency: "USD",
    paidAt: deps.now(),
  });

  deps.invoices.insert(invoice);
  return ok(Object.freeze({ invoice, subscription: subResult.value }));
});
```

See the full runnable implementation in [`examples/hono-bun-sqlite/src/features/billing/factory.ts`](../examples/hono-bun-sqlite/src/features/billing/factory.ts).
