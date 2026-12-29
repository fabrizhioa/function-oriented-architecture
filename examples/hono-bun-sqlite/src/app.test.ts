import { describe, expect, test } from "bun:test";
import { createApp } from "./app";
import { createSqliteDb } from "./core/db";

describe("Hono + Bun SQLite end-to-end FOPA app", () => {
  test("registers a user, completes transactional checkout, and queries subscription", async () => {
    const db = createSqliteDb(":memory:");
    const app = createApp(db);

    try {
      const userRes = await app.request("/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ email: "dev@fopa.dev", name: "FOPA Dev" }),
      });
      expect(userRes.status).toBe(201);
      const user = (await userRes.json()) as { id: string; email: string };

      const checkoutRes = await app.request("/billing/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ userId: user.id, plan: "pro", days: 30 }),
      });
      expect(checkoutRes.status).toBe(201);
      const receipt = (await checkoutRes.json()) as {
        invoice: { amountCents: number };
        subscription: { plan: string; status: string };
      };
      expect(receipt.invoice.amountCents).toBe(3000);
      expect(receipt.subscription.plan).toBe("pro");

      const subRes = await app.request(`/subscriptions/${user.id}`);
      expect(subRes.status).toBe(200);

      const invRes = await app.request(`/billing/invoices/${user.id}`);
      const invJson = (await invRes.json()) as { invoices: unknown[] };
      expect(invJson.invoices).toHaveLength(1);
    } finally {
      db.close();
    }
  });
});
