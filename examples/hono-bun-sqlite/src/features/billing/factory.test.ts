import { describe, expect, test } from "bun:test";
import { ok } from "@fabrizhioa/fopa";
import { createBillingActions } from "./factory";
import type { Invoice, InvoiceRepository } from "./types";

const createFakeInvoiceRepo = (): InvoiceRepository => {
  const rows: Invoice[] = [];
  return {
    insert: (inv) => {
      rows.push(inv);
    },
    listByUserId: (userId) => rows.filter((r) => r.userId === userId),
  };
};

describe("billing feature (cross-feature composition without mocks)", () => {
  test("creates invoice and activates subscription inside a transaction", () => {
    const repo = createFakeInvoiceRepo();
    let txCalls = 0;

    const billing = createBillingActions({
      invoices: repo,
      activateSubscription: ({ userId, plan }) =>
        ok({
          id: "sub_1",
          userId,
          plan,
          status: "active",
          expiresAt: "2026-02-01T00:00:00.000Z",
        }),
      withTransaction: (fn) => {
        txCalls += 1;
        return fn();
      },
      generateId: () => "inv_1",
      now: () => "2026-01-01T00:00:00.000Z",
    });

    const receipt = billing.checkout({
      userId: "usr_1",
      plan: "pro",
      days: 30,
    });

    expect(txCalls).toBe(1);
    expect(receipt.ok).toBe(true);
    if (receipt.ok) {
      expect(receipt.value.invoice.amountCents).toBe(3000);
      expect(receipt.value.subscription.plan).toBe("pro");
    }
    expect(billing.listInvoices("usr_1")).toHaveLength(1);
  });
});
