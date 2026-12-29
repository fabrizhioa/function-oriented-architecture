export type Ok<T> = Readonly<{
  ok: true;
  value: T;
}>;

export type Err<E> = Readonly<{
  ok: false;
  error: E;
}>;

export type Result<T, E> = Ok<T> | Err<E>;

export const ok = <T>(value: T): Ok<T> => Object.freeze({ ok: true, value });

export const err = <E>(error: E): Err<E> => Object.freeze({ ok: false, error });

export const isOk = <T, E>(result: Result<T, E>): result is Ok<T> => result.ok;

export const isErr = <T, E>(result: Result<T, E>): result is Err<E> => !result.ok;

export const map = <T, U, E>(
  result: Result<T, E>,
  fn: (value: T) => U
): Result<U, E> => (result.ok ? ok(fn(result.value)) : result);

export const mapErr = <T, E, F>(
  result: Result<T, E>,
  fn: (error: E) => F
): Result<T, F> => (result.ok ? result : err(fn(result.error)));

export const flatMap = <T, U, E, F>(
  result: Result<T, E>,
  fn: (value: T) => Result<U, F>
): Result<U, E | F> => (result.ok ? fn(result.value) : result);

export const unwrapOr = <T, E>(result: Result<T, E>, fallback: T): T =>
  result.ok ? result.value : fallback;

export const match = <T, E, R>(
  result: Result<T, E>,
  handlers: {
    ok: (value: T) => R;
    err: (error: E) => R;
  }
): R => (result.ok ? handlers.ok(result.value) : handlers.err(result.error));

export const trySync = <T, E>(
  fn: () => T,
  onThrow: (thrown: unknown) => E
): Result<T, E> => {
  try {
    return ok(fn());
  } catch (thrown) {
    return err(onThrow(thrown));
  }
};

export const tryAsync = async <T, E>(
  fn: () => Promise<T>,
  onThrow: (thrown: unknown) => E
): Promise<Result<T, E>> => {
  try {
    return ok(await fn());
  } catch (thrown) {
    return err(onThrow(thrown));
  }
};
