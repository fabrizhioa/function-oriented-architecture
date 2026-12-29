import { Hono } from "hono";
import { createSqliteDb, type DbClient } from "./core/db";
import { createUserActions, createUserRepository } from "./features/users";
import {
  createSubscriptionActions,
  createSubscriptionRepository,
  type PlanTier,
} from "./features/subscriptions";
import {
  createBillingActions,
  createInvoiceRepository,
} from "./features/billing";

const randomId = (prefix: string) => `${prefix}_${crypto.randomUUID().slice(0, 8)}`;

export const createApp = (db: DbClient = createSqliteDb()) => {
  const users = createUserActions({
    repo: createUserRepository(db),
    generateId: () => randomId("usr"),
    now: () => new Date().toISOString(),
  });

  const subscriptions = createSubscriptionActions({
    repo: createSubscriptionRepository(db),
    generateId: () => randomId("sub"),
    now: () => new Date(),
  });

  const billing = createBillingActions({
    invoices: createInvoiceRepository(db),
    activateSubscription: subscriptions.activateOrExtend,
    withTransaction: db.withTransaction,
    generateId: () => randomId("inv"),
    now: () => new Date().toISOString(),
  });

  const app = new Hono();

  app.get("/health", (c) => c.json({ ok: true, architecture: "FOPA" }));

  app.post("/users", async (c) => {
    const body = (await c.req.json()) as { email?: string; name?: string };
    const result = users.register({
      email: body.email ?? "",
      name: body.name ?? "",
    });

    if (!result.ok) {
      const status = result.error.code === "EMAIL_ALREADY_EXISTS" ? 409 : 400;
      return c.json({ error: result.error }, status);
    }

    return c.json(result.value, 201);
  });

  app.post("/billing/checkout", async (c) => {
    const body = (await c.req.json()) as {
      userId?: string;
      plan?: PlanTier;
      days?: number;
    };

    const userCheck = users.getById(body.userId ?? "");
    if (!userCheck.ok) {
      return c.json({ error: userCheck.error }, 404);
    }

    const result = billing.checkout({
      userId: userCheck.value.id,
      plan: body.plan ?? "starter",
      days: Number(body.days ?? 30),
    });

    if (!result.ok) {
      return c.json({ error: result.error }, 400);
    }

    return c.json(result.value, 201);
  });

  app.get("/subscriptions/:userId", (c) => {
    const result = subscriptions.getByUserId(c.req.param("userId"));
    if (!result.ok) {
      return c.json({ error: result.error }, 404);
    }
    return c.json(result.value);
  });

  app.get("/billing/invoices/:userId", (c) => {
    const items = billing.listInvoices(c.req.param("userId"));
    return c.json({ invoices: items });
  });

  return app;
};
