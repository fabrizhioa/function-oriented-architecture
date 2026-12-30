#!/usr/bin/env node
import { runCli } from "./cli";

const result = runCli(process.argv.slice(2), process.cwd());
if (result.output) {
  console.log(result.output);
}
process.exit(result.code);
