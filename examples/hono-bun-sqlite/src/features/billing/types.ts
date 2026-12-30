import type { DomainError, Result } from "@fabrizhioa/fopa";
import type {
  PlanTier,
  Subscription,
  SubscriptionError,
} from "../subscriptions/types";

export type Invoice = Readonly<{
  id: string;
  userId: string;
  amountCents: number;
  currency: "USD";
  paidAt: string;
}>;

export type CheckoutInput = Readonly<{
  userId: string;
  plan: PlanTier;
  days: number;
}>;

export type CheckoutReceipt = Readonly<{
  invoice: Invoice;
  subscription: Subscription;
}>;

export type BillingError =
  | DomainError<"INVALID_CHECKOUT_INPUT">
  | SubscriptionError;

export type InvoiceRepository = Readonly<{
  insert: (invoice: Invoice) => void;
  listByUserId: (userId: string) => Invoice[];
}>;

export type BillingDeps = Readonly<{
  invoices: InvoiceRepository;
  activateSubscription: (input: {
    userId: string;
    plan: PlanTier;
    days: number;
  }) => Result<Subscription, SubscriptionError>;
  withTransaction: <T>(fn: () => T) => T;
  generateId: () => string;
  now: () => string;
}>;
