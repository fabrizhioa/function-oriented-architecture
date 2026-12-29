import { describe, expect, test } from "bun:test";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { runCli } from "./cli";

const createTempDir = () =>
  fs.mkdtempSync(path.join(os.tmpdir(), "fopa-cli-test-"));

describe("fopa-cli", () => {
  test("init --ai creates FOPA directories and AI rule files", () => {
    const dir = createTempDir();
    try {
      const res = runCli(["init", "--ai"], dir);
      expect(res.code).toBe(0);
      expect(fs.existsSync(path.join(dir, "src/features"))).toBe(true);
      expect(fs.existsSync(path.join(dir, "AGENTS.md"))).toBe(true);
      expect(fs.existsSync(path.join(dir, "CLAUDE.md"))).toBe(true);
      expect(fs.existsSync(path.join(dir, ".cursor/rules/fopa.mdc"))).toBe(
        true
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("add feature scaffolds types, factory, index, and test", () => {
    const dir = createTempDir();
    try {
      const res = runCli(["add", "feature", "invoices"], dir);
      expect(res.code).toBe(0);
      expect(
        fs.existsSync(path.join(dir, "src/features/invoices/factory.ts"))
      ).toBe(true);
      expect(
        fs.existsSync(path.join(dir, "src/features/invoices/factory.test.ts"))
      ).toBe(true);

      const doctorRes = runCli(["doctor"], dir);
      expect(doctorRes.code).toBe(0);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  test("doctor catches forbidden class and this usage", () => {
    const dir = createTempDir();
    try {
      fs.mkdirSync(path.join(dir, "src"), { recursive: true });
      fs.writeFileSync(
        path.join(dir, "src/legacy.ts"),
        "export class LegacyService {\n  save() { return this.db; }\n}\n",
        "utf8"
      );

      const res = runCli(["doctor"], dir);
      expect(res.code).toBe(1);
      expect(res.output).toContain("no-classes");
      expect(res.output).toContain("no-this");
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});
