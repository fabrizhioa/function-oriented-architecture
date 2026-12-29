export {
  ok,
  err,
  isOk,
  isErr,
  map,
  mapErr,
  flatMap,
  unwrapOr,
  match,
  trySync,
  tryAsync,
  type Ok,
  type Err,
  type Result,
} from "./result";

export { createDomainError, type DomainError } from "./errors";
