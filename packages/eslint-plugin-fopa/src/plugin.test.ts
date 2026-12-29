import { describe } from "bun:test";
import { RuleTester } from "eslint";
import plugin from "./index.js";

const tester = new RuleTester({
  languageOptions: {
    ecmaVersion: 2022,
    sourceType: "module",
  },
});

describe("eslint-plugin-fopa", () => {
  tester.run("no-classes", plugin.rules["no-classes"], {
    valid: [
      "export const createUserRepo = (db) => ({ find: (id) => db.get(id) });",
    ],
    invalid: [
      {
        code: "export class UserService {}",
        errors: [{ messageId: "noClass" }],
      },
      {
        code: "const Manager = class {};",
        errors: [{ messageId: "noClass" }],
      },
    ],
  });

  tester.run("no-this", plugin.rules["no-this"], {
    valid: ["const greet = (name) => `hello ${name}`;"],
    invalid: [
      {
        code: "function save() { return this.db; }",
        errors: [{ messageId: "noThis" }],
      },
    ],
  });

  tester.run(
    "no-cross-feature-imports",
    plugin.rules["no-cross-feature-imports"],
    {
      valid: [
        {
          filename: "/app/src/features/billing/factory.ts",
          code: "import { createSubscription } from '../subscriptions';",
        },
        {
          filename: "/app/src/features/billing/factory.ts",
          code: "import { Subscription } from '../subscriptions/types';",
        },
        {
          filename: "/app/src/features/billing/actions.ts",
          code: "import { createBilling } from './factory';",
        },
      ],
      invalid: [
        {
          filename: "/app/src/features/billing/factory.ts",
          code: "import { internalHelper } from '../subscriptions/factory';",
          errors: [{ messageId: "crossFeature" }],
        },
        {
          filename: "/app/src/features/billing/factory.ts",
          code: "import { repo } from '@/features/users/repository';",
          errors: [{ messageId: "crossFeature" }],
        },
      ],
    }
  );
});
