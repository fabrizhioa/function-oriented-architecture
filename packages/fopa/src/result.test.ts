import { describe, expect, test } from "bun:test";
import {
  createDomainError,
  err,
  flatMap,
  isErr,
  isOk,
  map,
  mapErr,
  match,
  ok,
  tryAsync,
  trySync,
  unwrapOr,
} from "./index";

describe("fopa Result primitives", () => {
  test("creates immutable Ok and Err values", () => {
    const success = ok(42);
    const failure = err("NOT_FOUND");

    expect(isOk(success)).toBe(true);
    expect(isErr(success)).toBe(false);
    expect(Object.isFrozen(success)).toBe(true);

    expect(isErr(failure)).toBe(true);
    expect(isOk(failure)).toBe(false);
    expect(Object.isFrozen(failure)).toBe(true);
  });

  test("maps and flatMaps values cleanly without throwing", () => {
    const doubled = map(ok(10), (n) => n * 2);
    expect(doubled).toEqual({ ok: true, value: 20 });

    const chained = flatMap(doubled, (n) =>
      n > 15 ? ok(`big:${n}`) : err("TOO_SMALL")
    );
    expect(chained).toEqual({ ok: true, value: "big:20" });

    const shortCircuited = map(err("BOOM"), (n: number) => n * 2);
    expect(shortCircuited).toEqual({ ok: false, error: "BOOM" });
  });

  test("maps errors, unwraps with fallback, and matches exhaustively", () => {
    const remapped = mapErr(err("db_down"), (code) =>
      createDomainError("INFRA_ERROR", `Upstream failed: ${code}`, { code })
    );

    expect(isErr(remapped)).toBe(true);
    if (isErr(remapped)) {
      expect(remapped.error.code).toBe("INFRA_ERROR");
      expect(remapped.error.details?.code).toBe("db_down");
    }

    expect(unwrapOr(ok("active"), "fallback")).toBe("active");
    expect(unwrapOr(err("missing"), "fallback")).toBe("fallback");

    const label = match(ok(3), {
      ok: (v) => `count=${v}`,
      err: () => "failed",
    });
    expect(label).toBe("count=3");
  });

  test("captures sync and async exceptions into Result", async () => {
    const syncFail = trySync(
      () => JSON.parse("{bad"),
      () => createDomainError("INVALID_JSON", "Could not parse payload")
    );
    expect(isErr(syncFail)).toBe(true);

    const asyncOk = await tryAsync(
      async () => Promise.resolve("ready"),
      () => "ERR"
    );
    expect(asyncOk).toEqual({ ok: true, value: "ready" });

    const asyncFail = await tryAsync(
      async () => Promise.reject(new Error("timeout")),
      (cause) =>
        createDomainError(
          "TIMEOUT",
          cause instanceof Error ? cause.message : "unknown"
        )
    );
    expect(isErr(asyncFail)).toBe(true);
    if (isErr(asyncFail)) {
      expect(asyncFail.error.code).toBe("TIMEOUT");
    }
  });
});
