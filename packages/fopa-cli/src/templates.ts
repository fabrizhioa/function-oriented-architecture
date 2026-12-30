const toPascalCase = (value: string): string =>
  value
    .split(/[-_\s]+/)
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1).toLowerCase())
    .join("");

export const renderFeatureTypes = (featureName: string): string => {
  const pascal = toPascalCase(featureName);
  return `import type { DomainError } from "@fabrizhioa/fopa";

export type ${pascal}Record = Readonly<{
  id: string;
  createdAt: string;
}>;

export type ${pascal}Error =
  | DomainError<"${featureName.toUpperCase().replace(/-/g, "_")}_NOT_FOUND">
  | DomainError<"INVALID_INPUT">;

export type ${pascal}Repository = Readonly<{
  findById: (id: string) => Promise<${pascal}Record | null>;
  save: (record: ${pascal}Record) => Promise<void>;
}>;

export type ${pascal}Deps = Readonly<{
  repo: ${pascal}Repository;
  now: () => string;
  generateId: () => string;
}>;
`;
};

export const renderFeatureFactory = (featureName: string): string => {
  const pascal = toPascalCase(featureName);
  const notFoundCode = `${featureName.toUpperCase().replace(/-/g, "_")}_NOT_FOUND`;
  return `import { createDomainError, err, ok, type Result } from "@fabrizhioa/fopa";
import type { ${pascal}Deps, ${pascal}Error, ${pascal}Record } from "./types";

export const create${pascal}Actions = (deps: ${pascal}Deps) => {
  const getById = async (
    id: string
  ): Promise<Result<${pascal}Record, ${pascal}Error>> => {
    const trimmed = id.trim();
    if (!trimmed) {
      return err(createDomainError("INVALID_INPUT", "ID must not be empty"));
    }

    const found = await deps.repo.findById(trimmed);
    if (!found) {
      return err(
        createDomainError("${notFoundCode}", \`${pascal} \${trimmed} not found\`, {
          id: trimmed,
        })
      );
    }

    return ok(found);
  };

  const create = async (): Promise<Result<${pascal}Record, ${pascal}Error>> => {
    const record: ${pascal}Record = Object.freeze({
      id: deps.generateId(),
      createdAt: deps.now(),
    });
    await deps.repo.save(record);
    return ok(record);
  };

  return { getById, create };
};
`;
};

export const renderFeatureIndex = (featureName: string): string => {
  const pascal = toPascalCase(featureName);
  return `export { create${pascal}Actions } from "./factory";
export type {
  ${pascal}Deps,
  ${pascal}Error,
  ${pascal}Record,
  ${pascal}Repository,
} from "./types";
`;
};

export const renderFeatureTest = (featureName: string): string => {
  const pascal = toPascalCase(featureName);
  return `import { describe, expect, test } from "bun:test";
import { create${pascal}Actions } from "./factory";
import type { ${pascal}Record } from "./types";

const createFakeRepo = () => {
  const store = new Map<string, ${pascal}Record>();
  return {
    findById: async (id: string) => store.get(id) ?? null,
    save: async (record: ${pascal}Record) => {
      store.set(record.id, record);
    },
  };
};

describe("${featureName} feature", () => {
  test("creates and retrieves a record with zero mocks", async () => {
    const actions = create${pascal}Actions({
      repo: createFakeRepo(),
      now: () => "2026-01-01T00:00:00.000Z",
      generateId: () => "rec_1",
    });

    const created = await actions.create();
    expect(created.ok).toBe(true);

    const fetched = await actions.getById("rec_1");
    expect(fetched).toEqual({
      ok: true,
      value: { id: "rec_1", createdAt: "2026-01-01T00:00:00.000Z" },
    });
  });

  test("returns typed error when record does not exist", async () => {
    const actions = create${pascal}Actions({
      repo: createFakeRepo(),
      now: () => "2026-01-01T00:00:00.000Z",
      generateId: () => "rec_1",
    });

    const missing = await actions.getById("missing_id");
    expect(missing.ok).toBe(false);
  });
});
`;
};

export const AI_AGENTS_MD = `# AGENTS.md — FOPA (Function-Oriented Programming Architecture)

1. Zero \`class\` keywords. Use function factories with closure injection.
2. Zero \`this\` keywords. Pass dependencies explicitly via factory arguments.
3. Return \`Result<T, E>\` (\`ok\` / \`err\` from \`fopa\`) instead of throwing domain exceptions.
4. Keep features isolated under \`src/features/<feature>/{types.ts,factory.ts,index.ts,factory.test.ts}\`.
5. Test business logic by injecting plain in-memory fakes (zero module mocks).
`;

export const AI_CLAUDE_MD = `# CLAUDE.md — FOPA Rules

- Never use \`class\` or \`this\`.
- Use closure-injected factories: \`export const createX = (deps) => ({ ... })\`.
- Return explicit \`Result<T, E>\` values from domain functions.
- Keep features isolated under \`src/features/<feature>/\`.
`;

export const AI_CURSOR_RULE = `---
description: Enforce FOPA (Function-Oriented Programming Architecture)
globs: ["src/**/*.ts", "src/**/*.tsx"]
alwaysApply: true
---

- Never write \`class\` or \`this\`.
- Inject dependencies via closure factories.
- Return \`Result<T, E>\` for expected domain errors.
- Keep features isolated in \`src/features/<feature>/\`.
`;
