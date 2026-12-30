import type { DomainError } from "@fabrizhioa/fopa";

export type PlanTier = "starter" | "pro" | "enterprise";
export type SubscriptionStatus = "active" | "canceled";

export type Subscription = Readonly<{
  id: string;
  userId: string;
  plan: PlanTier;
  status: SubscriptionStatus;
  expiresAt: string;
}>;

export type SubscriptionError =
  | DomainError<"INVALID_DAYS">
  | DomainError<"SUBSCRIPTION_NOT_FOUND">;

export type SubscriptionRepository = Readonly<{
  findByUserId: (userId: string) => Subscription | null;
  upsert: (subscription: Subscription) => void;
}>;

export type SubscriptionDeps = Readonly<{
  repo: SubscriptionRepository;
  generateId: () => string;
  now: () => Date;
}>;
