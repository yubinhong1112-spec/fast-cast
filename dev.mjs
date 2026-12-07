import { DatabaseSync } from "node:sqlite";
import { createServer } from "node:http";
import { readFileSync } from "node:fs";
import worker from "./dist/server/index.js";
const port = Number(process.env.QUESTQUEST_PORT || 8769);
const db = new DatabaseSync(process.env.QUESTQUEST_DB || ":memory:");
const migrations = [
  "0000_workspace",
  "0001_ai_usage",
  "0002_onboarding",
  "0003_workspace_sessions",
];
db.exec("BEGIN IMMEDIATE");
try {
  const { user_version: version } = db.prepare("PRAGMA user_version").get();
  for (const name of migrations.slice(version)) {
    db.exec(
      readFileSync(
        new URL("./drizzle/" + name + ".sql", import.meta.url),
        "utf8",
      ),
    );
  }
  db.exec("PRAGMA user_version=" + migrations.length);
  db.exec("COMMIT");
} catch (error) {
  db.exec("ROLLBACK");
  throw error;
}
function bound(sql, args) {
  const s = db.prepare(sql);
  return {
    bind: (...a) => bound(sql, a),
    first: async () => s.get(...args),
    all: async () => ({ results: s.all(...args) }),
    run: async () => s.run(...args),
  };
}
const env = {
  LOCAL_MODEL: process.env.QUESTQUEST_LOCAL_MODEL || "",
  DB: {
    prepare: (sql) => bound(sql, []),
    batch: async (queries) => {
      db.exec("BEGIN");
      try {
        const r = await Promise.all(queries.map((q) => q.run()));
        db.exec("COMMIT");
        return r;
      } catch (e) {
        db.exec("ROLLBACK");
        throw e;
      }
    },
  },
};
createServer(async (req, res) => {
  try {
    const bytes = [];
    for await (const chunk of req) bytes.push(chunk);
    const request = new Request("http://127.0.0.1:" + port + req.url, {
      method: req.method,
      headers: req.headers,
      ...(bytes.length ? { body: Buffer.concat(bytes) } : {}),
    });
    const r = await worker.fetch(request, env);
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  } catch (e) {
    console.error(e);
    res.writeHead(500);
    res.end();
  }
}).listen(port, "127.0.0.1", () =>
  console.log("http://127.0.0.1:" + port + "/"),
);
