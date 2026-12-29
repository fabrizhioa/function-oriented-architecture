# Contributing to FOPA

Contributions are welcome! Because this repository dogfoods FOPA on itself, every contribution must obey the same rules:

1. **Zero `class` and zero `this`** across `packages/` and `examples/`.
2. **Explicit `Result<T, E>`** for domain errors.
3. **Zero-mock tests** for every new rule, CLI command, or example feature.

## Local Workflow

```bash
bun install
bun run typecheck
bun run lint
bun test
```

Open a pull request using [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`, `test:`).
