import { createDomainError, err, ok, type Result } from "@fabrizhioa/fopa";
import type { PlanTier } from "../subscriptions/types";
import type {
  BillingDeps,
  BillingError,
  CheckoutInput,
  CheckoutReceipt,
  Invoice,
} from "./types";

const PLAN_DAILY_CENTS: Record<PlanTier, number> = {
  starter: 50,
  pro: 100,
  enterprise: 300,
};

export const createBillingActions = (deps: BillingDeps) => {
  const checkout = (
    input: CheckoutInput
  ): Result<CheckoutReceipt, BillingError> => {
    if (!input.userId.trim() || !Number.isInteger(input.days) || input.days <= 0) {
      return err(
        createDomainError(
          "INVALID_CHECKOUT_INPUT",
          "Checkout requires a valid userId and positive days"
        )
      );
    }

    return deps.withTransaction(() => {
      const subResult = deps.activateSubscription({
        userId: input.userId,
        plan: input.plan,
        days: input.days,
      });

      if (!subResult.ok) {
        return subResult;
      }

      const invoice: Invoice = Object.freeze({
        id: deps.generateId(),
        userId: input.userId,
        amountCents: PLAN_DAILY_CENTS[input.plan] * input.days,
        currency: "USD",
        paidAt: deps.now(),
      });

      deps.invoices.insert(invoice);

      return ok(
        Object.freeze({
          invoice,
          subscription: subResult.value,
        })
      );
    });
  };

  const listInvoices = (userId: string): Invoice[] =>
    deps.invoices.listByUserId(userId);

  return Object.freeze({ checkout, listInvoices });
};
