import type { DbClient } from "../../core/db";
import type { User, UserRepository } from "./types";

type UserRow = {
  id: string;
  email: string;
  name: string;
  created_at: string;
};

const toUser = (row: UserRow): User =>
  Object.freeze({
    id: row.id,
    email: row.email,
    name: row.name,
    createdAt: row.created_at,
  });

export const createUserRepository = (db: DbClient): UserRepository => {
  const findById = (id: string): User | null => {
    const row = db.raw
      .query<UserRow, [string]>(
        "SELECT id, email, name, created_at FROM users WHERE id = ?"
      )
      .get(id);
    return row ? toUser(row) : null;
  };

  const findByEmail = (email: string): User | null => {
    const row = db.raw
      .query<UserRow, [string]>(
        "SELECT id, email, name, created_at FROM users WHERE email = ?"
      )
      .get(email);
    return row ? toUser(row) : null;
  };

  const insert = (user: User): void => {
    db.raw
      .query(
        "INSERT INTO users (id, email, name, created_at) VALUES (?, ?, ?, ?)"
      )
      .run(user.id, user.email, user.name, user.createdAt);
  };

  return Object.freeze({ findById, findByEmail, insert });
};
