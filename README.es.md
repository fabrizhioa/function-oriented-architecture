<p align="center">
  <img src="./assets/fopa-x-launch.jpg" alt="FOPA v1.0 — Arquitectura Orientada a Funciones en TypeScript" width="100%" />
</p>

# FOPA — Arquitectura Orientada a Funciones (Function-Oriented Programming Architecture)

**El estándar pragmático en TypeScript para Serverless, Edge, React Server Actions y agentes de IA: Cero clases, cero `this`, cero mocks.**

[![CI](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml/badge.svg)](https://github.com/fabrizhioa/function-oriented-architecture/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-green.svg)](./LICENSE)

> [Read in English (README.md)](./README.md)

---

## ¿Por qué FOPA?

<p align="center">
  <img src="./assets/fopa-x-flow.jpg" alt="Cómo funciona FOPA en 4 pasos" width="100%" />
</p>

Durante años se forzó la Programación Orientada a Objetos (`class`, `this`, decoradores, contenedores DI pesados) dentro de JavaScript y TypeScript, desperdiciando su mayor fortaleza: **funciones de primera clase y closures**.

FOPA reemplaza la burocracia OOP por un estándar limpio y **verificado por linter** sobre 4 pilares:

1. **Inyección por Closures (Cero `class`, Cero `this`):** Las dependencias entran como argumentos simples de una función fábrica. Sin constructores ni contenedores mágicos.
2. **Errores explícitos con `Result<T, E>`:** Los errores de negocio son valores tipados (`ok` / `err`), nunca `throw` ocultos.
3. **Aislamiento por Feature:** Cada dominio vive en `src/features/<nombre>/` y expone únicamente su `index.ts`.
4. **Testing sin Mocks y Arquitectura AI-Native:** Los tests unitarios pasan objetos fake planos directamente a la factory, y el pack `ai-rules/` (`AGENTS.md`, `CLAUDE.md`, Cursor, `SKILL.md`) hace que los agentes de IA respeten la arquitectura desde el primer intento.

---

## Demo Animado del Flujo

<p align="center">
  <img src="./assets/fopa-demo.svg" alt="Demo animado de FOPA CLI y tests sin mocks" width="100%" />
</p>

> 🎬 **Video de Lanzamiento 1080p (MP4):** [Ver / Descargar `assets/fopa-demo.mp4`](./assets/fopa-demo.mp4) (listo para X, LinkedIn y Reddit)

## Inicio Rápido (< 2 segundos)

```bash
git clone https://github.com/fabrizhioa/function-oriented-architecture.git
cd function-oriented-architecture
bun install
bun test
bun run lint
bun run typecheck
```

Levantar la API de referencia (**Hono + Bun SQLite** con `users`, `subscriptions` y `billing` transaccional):

```bash
bun run dev:example
```

---

## Qué incluye este Monorepo

- [`packages/fopa`](./packages/fopa): Primitivas core sin dependencias (`Result<T, E>`, `ok`, `err`, `map`, `flatMap`, `match`, `tryAsync`, `createDomainError`).
- [`packages/eslint-plugin-fopa`](./packages/eslint-plugin-fopa): Plugin ESLint 9 con `fopa/no-classes`, `fopa/no-this` y `fopa/no-cross-feature-imports`.
- [`packages/fopa-cli`](./packages/fopa-cli): CLI para crear features (`fopa add feature billing`), instalar reglas de IA (`fopa init --ai`) y auditar repos (`fopa doctor`).
- [`ai-rules/`](./ai-rules): Reglas listas para copiar o instalar (`AGENTS.md`, `CLAUDE.md`, Cursor `.mdc` y `SKILL.md`).
- [`examples/hono-bun-sqlite`](./examples/hono-bun-sqlite): App real ejecutable con 3 features de dominio, transacciones SQLite y tests unitarios e integración sin mocks.
- [`docs/`](./docs): Guías técnicas sobre manejo de errores, testing sin mocks, transacciones, FOPA vs OOP/NestJS y desarrollo AI-Native.

---

## Licencia

MIT © [Fabrizhio Al Chariti](https://github.com/fabrizhioa)
