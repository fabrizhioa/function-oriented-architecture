# FOPA vs OOP / NestJS / Classic Clean Architecture

FOPA is not an academic invention — it unifies **Closure Injection**, **Functional Core / Imperative Shell**, **Data-Oriented Design**, and **Feature-Based Isolation** into one opinionated, lint-enforced standard for modern TypeScript.

| Dimension | FOPA | NestJS / OOP DI | Classic Clean Architecture |
|---|---|---|---|
| **Dependency Injection** | Plain function arguments (closures) | Decorators + reflection metadata + DI container | Constructor injection + interfaces + factories |
| **Runtime overhead** | ~0 KB (just functions) | Heavy container bootstrap & metadata reflection | Moderate (class instantiation graphs) |
| **Edge / Serverless / Server Actions** | Native fit (exportable functions) | Awkward (module bootstrap on cold start) | Verbose wiring per endpoint |
| **Unit Testing** | Pass plain object fakes (0 mocks) | `Test.createTestingModule()` + provider tokens | Mock classes / manual stubs |
| **Error Handling** | Explicit `Result<T, E>` | `throw new HttpException(...)` | Mixed (exceptions or Result) |
| **AI Coding Agent Accuracy** | Very high (flat files, zero hidden magic) | Medium (decorators, module graphs, `this` pitfalls) | Medium (deep folder indirection) |
| **Enforcement** | `eslint-plugin-fopa` + `fopa doctor` | Framework conventions | Manual code review |

## When NOT to Use FOPA
- Teams deeply invested in a class-based framework (e.g., an existing 200k-line NestJS or Angular monolith).
- Low-level game engines or WebGL scenes where mutable object pools / structs are performance-critical.
