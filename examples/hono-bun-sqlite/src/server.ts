import { createApp } from "./app";
import { createSqliteDb } from "./core/db";

const db = createSqliteDb("fopa-example.sqlite");
const app = createApp(db);

const port = Number(process.env.PORT ?? 3001);

export default {
  port,
  fetch: app.fetch,
};

console.log(`FOPA Hono + Bun SQLite server running on http://localhost:${port}`);
