# AI-Native Architecture: Why Coding Agents Excel at FOPA

Modern teams ship with AI coding agents (Antigravity, Cursor, Claude Code, Codex, Copilot). Traditional OOP architectures fight against how LLMs reason:

- **Hidden context:** Inheritance chains, decorators, and DI containers scatter behavior across 6+ files.
- **`this` ambiguity:** Agents frequently detach methods or lose binding in callbacks and Server Actions.
- **Mocking hallucinations:** Agents invent fake `jest.mock()` paths that silently pass broken tests.

## Why FOPA Is AI-Friendly
1. **Everything is local and explicit:** A feature lives in 3–4 flat files (`types.ts`, `factory.ts`, `index.ts`, `factory.test.ts`).
2. **Compiler + Linter guardrails:** `eslint-plugin-fopa` immediately rejects `class`, `this`, and cross-feature internal imports.
3. **Zero-mock tests:** Agents write 15-line tests with plain in-memory fakes that verify real behavior.

## Install the FOPA AI Pack

Run inside any TypeScript project:

```bash
bunx @fabrizhioa/fopa-cli init --ai
```

Or copy the files directly from [`ai-rules/`](../ai-rules/):
- [`ai-rules/AGENTS.md`](../ai-rules/AGENTS.md) — Universal agent instructions
- [`ai-rules/CLAUDE.md`](../ai-rules/CLAUDE.md) — Claude Code contract
- [`ai-rules/cursor/fopa.mdc`](../ai-rules/cursor/fopa.mdc) — Cursor always-apply rule
- [`ai-rules/SKILL.md`](../ai-rules/SKILL.md) — Agent Skill specification
