import { createClient, type Client } from "@libsql/client";
import { del, issueSignedToken } from "@vercel/blob";
import { handleUploadPresigned, type HandleUploadPresignedBody } from "@vercel/blob/client";
import { randomUUID } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

import { ownerAccess, type OwnerConfig } from "../server/owner.ts";

type Config = OwnerConfig & {
  url?: string;
  authToken?: string;
  blobStoreId?: string;
  blobPublicKey?: string;
  /** Local development only; on Vercel the SDK reads a fresh token for each request. */
  oidcToken?: string;
};
type Request = IncomingMessage & { body?: unknown };

/** What the life page can show, by MIME type. Images are re-encoded in the browser before upload. */
export const allowedTypes = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
];
const maxBytes = 200 * 1024 * 1024;
const blobHost = /^[a-z0-9]+\.public\.blob\.vercel-storage\.com$/;

async function open(config: Config) {
  if (!config.url) throw new Error("Missing database configuration");
  const db = createClient({ url: config.url, authToken: config.authToken });
  await db.batch(
    [
      "CREATE TABLE IF NOT EXISTS owner_sessions (id TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
      `CREATE TABLE IF NOT EXISTS photos (id TEXT PRIMARY KEY, url TEXT NOT NULL, pathname TEXT NOT NULL,
        kind TEXT NOT NULL, caption TEXT, taken TEXT NOT NULL, created INTEGER NOT NULL)`,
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
    if (raw.length > 8192) throw new Error("Too large");
  }
  return JSON.parse(raw);
}

export function photos(config: Config) {
  let client: Promise<Client> | undefined;
  const uploads = Boolean(config.blobStoreId && config.blobPublicKey);
  const store = { storeId: config.blobStoreId, oidcToken: config.oidcToken };
  return async (req: Request, res: ServerResponse) => {
    function send(status: number, value: unknown) {
      res.writeHead(status, { "Content-Type": "application/json", "Cache-Control": "no-store" });
      res.end(JSON.stringify(value));
    }
    const owner = ownerAccess(config, req, res);
    if (req.method !== "GET" && req.method !== "POST") return send(405, {});
    try {
      const db = await (client ??= open(config).catch((error) => {
        client = undefined;
        throw error;
      }));

      if (req.method === "GET") {
        const rows = (
          await db.execute("SELECT id,url,kind,caption,taken FROM photos ORDER BY taken DESC, created DESC")
        ).rows;
        if (!new URL(req.url ?? "/", owner.origin).searchParams.has("manage")) return send(200, { photos: rows });
        return send(200, { photos: rows, owner: await owner.signedIn(db), uploads });
      }

      if (!req.headers["content-type"]?.startsWith("application/json")) return send(400, {});
      if (req.headers.origin !== owner.origin) return send(403, { error: "Invalid origin." });
      if (!(await owner.signedIn(db))) return send(401, { error: "Sign in to manage photos." });
      const data = await readBody(req).catch(() => null);
      if (!data || typeof data !== "object") return send(400, {});

      // The browser asks for a short-lived signed URL, then sends the file straight to Blob storage.
      if (data.type === "blob.generate-presigned-url") {
        if (!uploads) return send(503, { error: "Uploads are not set up yet." });
        const result = await handleUploadPresigned({
          request: req,
          body: data as HandleUploadPresignedBody,
          webhookPublicKey: config.blobPublicKey,
          getSignedToken: async (pathname) => {
            if (!/^life\/[\w.-]+$/.test(pathname)) throw new Error("Invalid path");
            const token = await issueSignedToken({
              ...store,
              pathname,
              operations: ["put"],
              allowedContentTypes: allowedTypes,
              maximumSizeInBytes: maxBytes,
            });
            return { token, urlOptions: { addRandomSuffix: true } };
          },
        });
        return send(200, result);
      }

      if (data.action === "add") {
        const { url, pathname, kind, caption = "", taken } = data;
        let host = "";
        try {
          host = new URL(url).host;
        } catch {
          /* not a URL */
        }
        if (
          !blobHost.test(host) ||
          typeof pathname !== "string" ||
          !pathname.startsWith("life/") ||
          (kind !== "image" && kind !== "video") ||
          typeof caption !== "string" ||
          caption.length > 120 ||
          typeof taken !== "string" ||
          !/^\d{4}-\d{2}-\d{2}$/.test(taken)
        )
          return send(400, { error: "Check the file, caption and date." });
        const id = randomUUID();
        await db.execute({
          sql: "INSERT INTO photos (id,url,pathname,kind,caption,taken,created) VALUES (?,?,?,?,?,?,?)",
          args: [id, url, pathname, kind, caption.trim() || null, taken, Date.now()],
        });
        return send(201, { id });
      }

      if (data.action === "delete") {
        if (typeof data.id !== "string") return send(400, {});
        const row = (await db.execute({ sql: "SELECT url FROM photos WHERE id = ?", args: [data.id] })).rows[0];
        if (!row) return send(404, {});
        // Keep the row until the file is gone, so a failed delete can be retried.
        if (!config.blobStoreId) return send(503, { error: "Photo storage is not connected." });
        await del(String(row.url), store);
        await db.execute({ sql: "DELETE FROM photos WHERE id = ?", args: [data.id] });
        return send(200, { ok: true });
      }

      return send(400, {});
    } catch (error) {
      console.error("Photos request failed", error);
      return send(503, { error: "Photos are temporarily unavailable. Please try again later." });
    }
  };
}

export default photos({
  clientId: process.env.GUESTBOOK_GITHUB_CLIENT_ID,
  clientSecret: process.env.GUESTBOOK_GITHUB_CLIENT_SECRET,
  url: process.env.TURSO_DATABASE_URL,
  authToken: process.env.TURSO_AUTH_TOKEN,
  blobStoreId: process.env.BLOB_STORE_ID,
  blobPublicKey: process.env.BLOB_WEBHOOK_PUBLIC_KEY,
});
