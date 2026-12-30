import type { DomainError } from "@fabrizhioa/fopa";

export type User = Readonly<{
  id: string;
  email: string;
  name: string;
  createdAt: string;
}>;

export type CreateUserInput = Readonly<{
  email: string;
  name: string;
}>;

export type UserError =
  | DomainError<"INVALID_USER_INPUT">
  | DomainError<"EMAIL_ALREADY_EXISTS">
  | DomainError<"USER_NOT_FOUND">;

export type UserRepository = Readonly<{
  findById: (id: string) => User | null;
  findByEmail: (email: string) => User | null;
  insert: (user: User) => void;
}>;

export type UserDeps = Readonly<{
  repo: UserRepository;
  generateId: () => string;
  now: () => string;
}>;
