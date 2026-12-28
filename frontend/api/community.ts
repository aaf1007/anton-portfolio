import { createClient, type Client } from "@libsql/client";
import { createHmac, randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import { ownerAccess, type OwnerConfig } from "../server/owner.ts";

type Config = OwnerConfig & { url?: string; authToken?: string; adminKey?: string };
type Request = IncomingMessage & { body?: unknown };

async function open(config: Config) {
  if (!config.url) throw new Error("Missing database configuration");
  const db = createClient({ url: config.url, authToken: config.authToken });
  await db.batch(
    [
      "CREATE TABLE IF NOT EXISTS owner_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS visitors (id TEXT PRIMARY KEY, seen INTEGER NOT NULL)",
      "CREATE TABLE IF NOT EXISTS notes (id TEXT PRIMARY KEY, name TEXT, message TEXT, emoji TEXT, created INTEGER, approved INTEGER DEFAULT 0)",
      "CREATE TABLE IF NOT EXISTS cooldowns (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
    ],
    "write",
  );
  return db;
}

async function readBody(req: Request) {
  if (req.body !== undefined) return typeof req.body === "string" ? JSON.parse(req.body) : req.body;
  let raw = "";
  req.setEncoding("utf8");
  for await (const chunk of req) {
    raw += chunk;
    if (raw.length > 2048) throw new Error("Too large");
  }
  return JSON.parse(raw);
}

export function community(config: Config) {
  let client: Promise<Client> | undefined;
  return async (req: Request, res: ServerResponse) => {
    function send(status: number, value: unknown) {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(value));
    }
    const invalid = () => send(400, { error: "Check your name and message. Links are disabled." });
    const owner = ownerAccess(config, req, res);
    if (req.method !== "GET" && req.method !== "POST") return send(405, {});
    const now = Date.now();
    try {
      const db = await (client ??= open(config).catch((error) => {
        client = undefined;
        throw error;
      }));
      if (req.method === "GET") {
        if (owner.auth === "login" || owner.auth === "callback") return await owner.authenticate(db);
        const admin = owner.auth === "review";
        if (admin && !(await owner.signedIn(db))) return send(401, { error: "Sign in to review notes." });
        const result = await db.execute(`SELECT id,name,message,emoji,created,approved FROM notes
          ${admin ? "" : "WHERE approved = 1"} ORDER BY approved, created DESC LIMIT 100`);
        return send(200, result.rows);
      }
      if (
        !req.headers["content-type"]?.startsWith("application/json") ||
        Number(req.headers["content-length"]) > 4096
      )
        return invalid();
      const data = await readBody(req).catch(() => null);
      if (!data || typeof data !== "object") return invalid();
      if (data.action === "visit") {
        if (typeof data.id !== "string" || !/^[a-f0-9-]{36}$/.test(data.id)) return invalid();
        const results = await db.batch(
          [
            { sql: "DELETE FROM visitors WHERE seen <= ?", args: [now - 75000] },
            { sql: "INSERT OR REPLACE INTO visitors VALUES (?,?)", args: [data.id, now] },
            "SELECT COUNT(*) AS count FROM visitors",
          ],
          "write",
        );
        return send(200, results[2].rows[0]);
      }
      if (["logout", "logout-everywhere", "approve", "delete"].includes(data.action) && req.headers.origin !== owner.origin)
        return send(403, { error: "Invalid origin." });
      if (data.action === "logout") {
        await owner.logout(db);
        return send(200, { ok: true });
      }
      if (data.action === "logout-everywhere") {
        if (!(await owner.signedIn(db))) return send(401, { error: "Sign in to end your other sessions." });
        await owner.logoutEverywhere(db);
        return send(200, { ok: true });
      }
      if (data.action === "approve" || data.action === "delete") {
        if (!(await owner.signedIn(db))) return send(401, { error: "Sign in to review notes." });
        if (typeof data.id !== "string") return invalid();
        const sql =
          data.action === "approve"
            ? "UPDATE notes SET approved = 1 WHERE id = ?"
            : "DELETE FROM notes WHERE id = ?";
        await db.execute({ sql, args: [data.id] });
        return send(200, { ok: true });
      }
      if (data.action !== "sign" || typeof data.name !== "string" || typeof data.message !== "string")
        return invalid();
      if (!config.adminKey) return send(503, { error: "Signing is temporarily unavailable." });
      const name = data.name.trim();
      const message = data.message.trim();
      if (
        !name ||
        !message ||
        name.length > 32 ||
        message.length > 200 ||
        /https?:|www\.|\b[\w-]+\.[a-z]{2,}\b/i.test(name + " " + message) ||
        !["👋", "💚", "☕", "🏀", "🚀", "🌱"].includes(data.emoji)
      )
        return invalid();
      const ip = req.headers["x-vercel-forwarded-for"] || req.socket.remoteAddress || "local";
      const fingerprint = createHmac("sha256", config.adminKey).update(String(ip)).digest("hex");
      const result = await db.batch(
        [
          { sql: "DELETE FROM cooldowns WHERE expires <= ?", args: [now] },
          { sql: "INSERT OR IGNORE INTO cooldowns VALUES (?,?)", args: [fingerprint, now + 60000] },
          {
            sql: "INSERT INTO notes (id,name,message,emoji,created) SELECT ?,?,?,?,? WHERE changes() = 1",
            args: [randomUUID(), name, message, data.emoji, now],
          },
        ],
        "write",
      );
      if (!result[2].rowsAffected) return send(429, { error: "Please wait a minute before signing again." });
      return send(201, { ok: true });
    } catch {
      return send(503, { error: "The guestbook is temporarily unavailable. Please try again later." });
    }
  };
}

export default community({
  clientId: process.env.GUESTBOOK_GITHUB_CLIENT_ID,
  clientSecret: process.env.GUESTBOOK_GITHUB_CLIENT_SECRET,
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
  adminKey: process.env.GUESTBOOK_ADMIN_KEY,
});
