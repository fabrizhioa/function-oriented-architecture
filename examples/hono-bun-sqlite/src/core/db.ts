import { Database } from "bun:sqlite";

export type DbClient = Readonly<{
  raw: Database;
  withTransaction: <T>(fn: () => T) => T;
  close: () => void;
}>;

export const createSqliteDb = (filename = ":memory:"): DbClient => {
  const raw = new Database(filename, { create: true });

  raw.exec(`
    PRAGMA foreign_keys = ON;

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS subscriptions (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL UNIQUE,
      plan TEXT NOT NULL,
      status TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );

    CREATE TABLE IF NOT EXISTS invoices (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      amount_cents INTEGER NOT NULL,
      currency TEXT NOT NULL,
      paid_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id)
    );
  `);

  const withTransaction = <T>(fn: () => T): T => {
    const tx = raw.transaction(fn);
    return tx();
  };

  return Object.freeze({
    raw,
    withTransaction,
    close: () => raw.close(),
  });
};
