import type { DbClient } from "../../core/db";
import type { Invoice, InvoiceRepository } from "./types";

type InvoiceRow = {
  id: string;
  user_id: string;
  amount_cents: number;
  currency: "USD";
  paid_at: string;
};

const toInvoice = (row: InvoiceRow): Invoice =>
  Object.freeze({
    id: row.id,
    userId: row.user_id,
    amountCents: row.amount_cents,
    currency: row.currency,
    paidAt: row.paid_at,
  });

export const createInvoiceRepository = (db: DbClient): InvoiceRepository => {
  const insert = (invoice: Invoice): void => {
    db.raw
      .query(
        "INSERT INTO invoices (id, user_id, amount_cents, currency, paid_at) VALUES (?, ?, ?, ?, ?)"
      )
      .run(
        invoice.id,
        invoice.userId,
        invoice.amountCents,
        invoice.currency,
        invoice.paidAt
      );
  };

  const listByUserId = (userId: string): Invoice[] => {
    const rows = db.raw
      .query<InvoiceRow, [string]>(
        "SELECT id, user_id, amount_cents, currency, paid_at FROM invoices WHERE user_id = ? ORDER BY paid_at DESC"
      )
      .all(userId);
    return rows.map(toInvoice);
  };

  return Object.freeze({ insert, listByUserId });
};
