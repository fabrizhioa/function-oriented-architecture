import { createDomainError, err, ok, type Result } from "@fabrizhioa/fopa";
import type {
  PlanTier,
  Subscription,
  SubscriptionDeps,
  SubscriptionError,
} from "./types";

const addDaysIso = (base: Date, days: number): string => {
  const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
  return next.toISOString();
};

export const createSubscriptionActions = (deps: SubscriptionDeps) => {
  const activateOrExtend = (input: {
    userId: string;
    plan: PlanTier;
    days: number;
  }): Result<Subscription, SubscriptionError> => {
    if (!Number.isInteger(input.days) || input.days <= 0) {
      return err(
        createDomainError("INVALID_DAYS", "Extension days must be a positive integer", {
          days: input.days,
        })
      );
    }

    const existing = deps.repo.findByUserId(input.userId);
    const now = deps.now();
    const baseDate =
      existing && new Date(existing.expiresAt).getTime() > now.getTime()
        ? new Date(existing.expiresAt)
        : now;

    const updated: Subscription = Object.freeze({
      id: existing ? existing.id : deps.generateId(),
      userId: input.userId,
      plan: input.plan,
      status: "active",
      expiresAt: addDaysIso(baseDate, input.days),
    });

    deps.repo.upsert(updated);
    return ok(updated);
  };

  const getByUserId = (
    userId: string
  ): Result<Subscription, SubscriptionError> => {
    const found = deps.repo.findByUserId(userId);
    if (!found) {
      return err(
        createDomainError(
          "SUBSCRIPTION_NOT_FOUND",
          `No subscription found for user ${userId}`,
          { userId }
        )
      );
    }
    return ok(found);
  };

  return Object.freeze({ activateOrExtend, getByUserId });
};
