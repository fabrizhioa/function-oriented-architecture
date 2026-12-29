import type { DbClient } from "../../core/db";
import type {
  PlanTier,
  Subscription,
  SubscriptionRepository,
  SubscriptionStatus,
} from "./types";

type SubscriptionRow = {
  id: string;
  user_id: string;
  plan: PlanTier;
  status: SubscriptionStatus;
  expires_at: string;
};

const toSubscription = (row: SubscriptionRow): Subscription =>
  Object.freeze({
    id: row.id,
    userId: row.user_id,
    plan: row.plan,
    status: row.status,
    expiresAt: row.expires_at,
  });

export const createSubscriptionRepository = (
  db: DbClient
): SubscriptionRepository => {
  const findByUserId = (userId: string): Subscription | null => {
    const row = db.raw
      .query<SubscriptionRow, [string]>(
        "SELECT id, user_id, plan, status, expires_at FROM subscriptions WHERE user_id = ?"
      )
      .get(userId);
    return row ? toSubscription(row) : null;
  };

  const upsert = (sub: Subscription): void => {
    db.raw
      .query(
        `INSERT INTO subscriptions (id, user_id, plan, status, expires_at)
         VALUES (?, ?, ?, ?, ?)
         ON CONFLICT(user_id) DO UPDATE SET
           plan = excluded.plan,
           status = excluded.status,
           expires_at = excluded.expires_at`
      )
      .run(sub.id, sub.userId, sub.plan, sub.status, sub.expiresAt);
  };

  return Object.freeze({ findByUserId, upsert });
};
