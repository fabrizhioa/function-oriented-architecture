import fs from "node:fs";
import path from "node:path";
import {
  AI_AGENTS_MD,
  AI_CLAUDE_MD,
  AI_CURSOR_RULE,
  renderFeatureFactory,
  renderFeatureIndex,
  renderFeatureTest,
  renderFeatureTypes,
} from "./templates";

export type DoctorFinding = Readonly<{
  file: string;
  line: number;
  rule: "no-classes" | "no-this";
  snippet: string;
}>;

const writeIfMissing = (filePath: string, content: string): boolean => {
  if (fs.existsSync(filePath)) return false;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, content, "utf8");
  return true;
};

export const initProject = (targetDir: string, options: { ai: boolean }) => {
  const dirs = [
    path.join(targetDir, "src", "features"),
    path.join(targetDir, "src", "core"),
    path.join(targetDir, "src", "shared"),
  ];
  for (const dir of dirs) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const createdFiles: string[] = [];
  if (options.ai) {
    const aiTargets: Array<[string, string]> = [
      [path.join(targetDir, "AGENTS.md"), AI_AGENTS_MD],
      [path.join(targetDir, "CLAUDE.md"), AI_CLAUDE_MD],
      [path.join(targetDir, ".cursor", "rules", "fopa.mdc"), AI_CURSOR_RULE],
    ];
    for (const [file, content] of aiTargets) {
      if (writeIfMissing(file, content)) {
        createdFiles.push(path.relative(targetDir, file));
      }
    }
  }

  return { dirs: ["src/features", "src/core", "src/shared"], createdFiles };
};

export const addFeature = (targetDir: string, rawName: string) => {
  const name = rawName
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-|-$/g, "");

  if (!name) {
    return { ok: false as const, error: "Feature name must contain letters or numbers." };
  }

  const featureDir = path.join(targetDir, "src", "features", name);
  if (fs.existsSync(featureDir)) {
    return {
      ok: false as const,
      error: `Feature '${name}' already exists at src/features/${name}.`,
    };
  }

  fs.mkdirSync(featureDir, { recursive: true });
  const files: Array<[string, string]> = [
    ["types.ts", renderFeatureTypes(name)],
    ["factory.ts", renderFeatureFactory(name)],
    ["index.ts", renderFeatureIndex(name)],
    ["factory.test.ts", renderFeatureTest(name)],
  ];

  const created: string[] = [];
  for (const [fileName, content] of files) {
    const full = path.join(featureDir, fileName);
    fs.writeFileSync(full, content, "utf8");
    created.push(path.relative(targetDir, full));
  }

  return { ok: true as const, name, created };
};

const collectSourceFiles = (dir: string, acc: string[] = []): string[] => {
  if (!fs.existsSync(dir)) return acc;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (
      entry.name === "node_modules" ||
      entry.name === ".git" ||
      entry.name === "dist" ||
      entry.name === ".next"
    ) {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      collectSourceFiles(full, acc);
    } else if (/\.(ts|tsx|js|mjs)$/.test(entry.name)) {
      acc.push(full);
    }
  }
  return acc;
};

export const runDoctor = (targetDir: string): DoctorFinding[] => {
  const files = collectSourceFiles(targetDir);
  const findings: DoctorFinding[] = [];

  for (const file of files) {
    const content = fs.readFileSync(file, "utf8");
    const lines = content.split("\n");
    lines.forEach((rawLine, idx) => {
      const trimmed = rawLine.trim();
      if (trimmed.startsWith("//") || trimmed.startsWith("*")) return;

      if (/\bclass\s+[A-Z_$a-z]/.test(trimmed) || /=\s*class\b/.test(trimmed)) {
        findings.push({
          file: path.relative(targetDir, file),
          line: idx + 1,
          rule: "no-classes",
          snippet: trimmed,
        });
      }
      if (/\bthis\./.test(trimmed)) {
        findings.push({
          file: path.relative(targetDir, file),
          line: idx + 1,
          rule: "no-this",
          snippet: trimmed,
        });
      }
    });
  }

  return findings;
};

export const runCli = (args: string[], cwd: string): { code: number; output: string } => {
  const [command, sub, arg] = args;

  if (!command || command === "--help" || command === "-h") {
    return {
      code: 0,
      output: [
        "FOPA CLI — Function-Oriented Programming Architecture",
        "",
        "Commands:",
        "  fopa init [--ai]           Create FOPA folders (and AI rules with --ai)",
        "  fopa add feature <name>    Scaffold a new domain feature with zero-mock tests",
        "  fopa doctor [dir]          Audit a directory for forbidden `class` and `this`",
      ].join("\n"),
    };
  }

  if (command === "init") {
    const includeAi = args.includes("--ai");
    const res = initProject(cwd, { ai: includeAi });
    const lines = [
      `Initialized FOPA directories: ${res.dirs.join(", ")}`,
      ...(res.createdFiles.length > 0
        ? [`Installed AI rules: ${res.createdFiles.join(", ")}`]
        : []),
    ];
    return { code: 0, output: lines.join("\n") };
  }

  if (command === "add" && sub === "feature" && arg) {
    const res = addFeature(cwd, arg);
    if (!res.ok) return { code: 1, output: `Error: ${res.error}` };
    return {
      code: 0,
      output: `Created feature '${res.name}':\n${res.created.map((f) => `  - ${f}`).join("\n")}`,
    };
  }

  if (command === "doctor") {
    const scanDir = sub ? path.resolve(cwd, sub) : cwd;
    const findings = runDoctor(scanDir);
    if (findings.length === 0) {
      return {
        code: 0,
        output: "FOPA Doctor: 0 violations found. Zero classes, zero `this`.",
      };
    }
    const report = findings
      .map((f) => `  [${f.rule}] ${f.file}:${f.line} -> ${f.snippet}`)
      .join("\n");
    return {
      code: 1,
      output: `FOPA Doctor found ${findings.length} violation(s):\n${report}`,
    };
  }

  return {
    code: 1,
    output: `Unknown command: ${args.join(" ")}. Run 'fopa --help' for usage.`,
  };
};
