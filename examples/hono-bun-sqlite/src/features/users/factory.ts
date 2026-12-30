import { createDomainError, err, ok, type Result } from "@fabrizhioa/fopa";
import { z } from "zod";
import type { CreateUserInput, User, UserDeps, UserError } from "./types";

const createUserSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  name: z.string().trim().min(2).max(100),
});

export const createUserActions = (deps: UserDeps) => {
  const register = (input: CreateUserInput): Result<User, UserError> => {
    const parsed = createUserSchema.safeParse(input);
    if (!parsed.success) {
      return err(
        createDomainError("INVALID_USER_INPUT", "Invalid email or name", {
          issues: parsed.error.issues.map((i) => i.message),
        })
      );
    }

    const existing = deps.repo.findByEmail(parsed.data.email);
    if (existing) {
      return err(
        createDomainError("EMAIL_ALREADY_EXISTS", "Email is already registered", {
          email: parsed.data.email,
        })
      );
    }

    const user: User = Object.freeze({
      id: deps.generateId(),
      email: parsed.data.email,
      name: parsed.data.name,
      createdAt: deps.now(),
    });

    deps.repo.insert(user);
    return ok(user);
  };

  const getById = (id: string): Result<User, UserError> => {
    const user = deps.repo.findById(id);
    if (!user) {
      return err(
        createDomainError("USER_NOT_FOUND", `User ${id} was not found`, { id })
      );
    }
    return ok(user);
  };

  return Object.freeze({ register, getById });
};
