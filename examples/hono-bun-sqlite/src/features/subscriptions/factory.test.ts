import { describe, expect, test } from "bun:test";
import { createSubscriptionActions } from "./factory";
import type { Subscription, SubscriptionRepository } from "./types";

const createFakeSubRepo = (): SubscriptionRepository => {
  const store = new Map<string, Subscription>();
  return {
    findByUserId: (userId) => store.get(userId) ?? null,
    upsert: (sub) => {
      store.set(sub.userId, sub);
    },
  };
};

describe("subscriptions feature (zero-mock closure tests)", () => {
  test("activates and stacks extension days cleanly", () => {
    const subs = createSubscriptionActions({
      repo: createFakeSubRepo(),
      generateId: () => "sub_1",
      now: () => new Date("2026-01-01T00:00:00.000Z"),
    });

    const first = subs.activateOrExtend({
      userId: "usr_1",
      plan: "pro",
      days: 30,
    });
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.value.expiresAt).toBe("2026-01-31T00:00:00.000Z");
    }

    const second = subs.activateOrExtend({
      userId: "usr_1",
      plan: "pro",
      days: 30,
    });
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.value.expiresAt).toBe("2026-03-02T00:00:00.000Z");
    }
  });
});
