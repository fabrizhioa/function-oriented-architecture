import { describe, expect, test } from "bun:test";
import { createUserActions } from "./factory";
import type { User, UserRepository } from "./types";

const createInMemoryUserRepo = (): UserRepository => {
  const byId = new Map<string, User>();
  return {
    findById: (id) => byId.get(id) ?? null,
    findByEmail: (email) =>
      [...byId.values()].find((u) => u.email === email) ?? null,
    insert: (user) => {
      byId.set(user.id, user);
    },
  };
};

describe("users feature (zero-mock closure tests)", () => {
  test("registers a new user and prevents duplicate emails", () => {
    let seq = 1;
    const users = createUserActions({
      repo: createInMemoryUserRepo(),
      generateId: () => `usr_${seq++}`,
      now: () => "2026-12-29T00:00:00.000Z",
    });

    const first = users.register({
      email: "  Ada@Example.com ",
      name: "Ada Lovelace",
    });
    expect(first.ok).toBe(true);
    if (first.ok) {
      expect(first.value.email).toBe("ada@example.com");
    }

    const duplicate = users.register({
      email: "ada@example.com",
      name: "Ada Clone",
    });
    expect(duplicate.ok).toBe(false);
    if (!duplicate.ok) {
      expect(duplicate.error.code).toBe("EMAIL_ALREADY_EXISTS");
    }
  });
});
