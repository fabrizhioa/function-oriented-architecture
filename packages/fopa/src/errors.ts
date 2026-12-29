export type DomainError<
  Code extends string = string,
  Details extends Record<string, unknown> = Record<string, unknown>,
> = Readonly<{
  code: Code;
  message: string;
  details?: Readonly<Details>;
}>;

export const createDomainError = <
  Code extends string,
  Details extends Record<string, unknown> = Record<string, unknown>,
>(
  code: Code,
  message: string,
  details?: Details
): DomainError<Code, Details> =>
  Object.freeze(
    details !== undefined
      ? { code, message, details: Object.freeze({ ...details }) }
      : { code, message }
  );
