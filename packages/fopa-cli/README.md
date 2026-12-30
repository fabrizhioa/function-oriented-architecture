![FOPA — Function-Oriented Programming Architecture](https://raw.githubusercontent.com/fabrizhioa/function-oriented-architecture/main/assets/fopa-banner.jpg)

# @fabrizhioa/fopa-cli

**CLI for FOPA (Function-Oriented Programming Architecture): scaffold isolated features, install AI coding agent rules, and audit codebases for `class` / `this`.**

## Quick Usage (No Install Required)

```bash
# Scaffold FOPA directories + AI rules (AGENTS.md, CLAUDE.md, Cursor .mdc)
bunx @fabrizhioa/fopa-cli init --ai
# or with npx:
npx @fabrizhioa/fopa-cli init --ai

# Generate a new domain feature (types.ts, factory.ts, index.ts, factory.test.ts)
bunx @fabrizhioa/fopa-cli add feature billing

# Audit any folder for forbidden `class` and `this` usage
bunx @fabrizhioa/fopa-cli doctor src
```

## Commands

| Command | Description |
|---|---|
| `init [--ai]` | Creates `src/features`, `src/core`, `src/shared` and (with `--ai`) installs `AGENTS.md`, `CLAUDE.md`, and `.cursor/rules/fopa.mdc`. |
| `add feature <name>` | Scaffolds a full FOPA feature with closure-injected factory, `Result<T, E>` types, public barrel, and zero-mock unit tests. |
| `doctor [dir]` | Scans `.ts`/`.tsx`/`.js` files for forbidden `class` declarations and `this.` usage (exits with code `1` on violations, ideal for CI). |

## Full Standard & Examples

See the main repository: [fabrizhioa/function-oriented-architecture](https://github.com/fabrizhioa/function-oriented-architecture)
