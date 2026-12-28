import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import test from "node:test";
import { community } from "../api/community.ts";
import { photos } from "../api/photos.ts";

const origin = "https://www.antonflorendo.ca";
const blobUrl = "https://abc123.public.blob.vercel-storage.com/life/2026-12-20-snow-x1y2.jpg";

// Sign-in goes through /api/community; both handlers share one database, as in production.
function setup(extra = {}) {
  const config = {
    url: "file:" + path.join(mkdtempSync(path.join(tmpdir(), "photos-")), "test.db"),
    clientId: "client",
    clientSecret: "secret",
    ...extra,
  };
  const handlers = { community: community(config), photos: photos(config) };
  return async (name, body, { url = "/api/" + name, cookie, requestOrigin = origin } = {}) => {
    let status, data, headers;
    await handlers[name](
      {
        method: body ? "POST" : "GET",
        body, url,
        socket: { remoteAddress: "127.0.0.1" },
        headers: { "content-type": "application/json", cookie, host: new URL(origin).host, origin: requestOrigin },
      },
      {
        setHeader() {},
        writeHead(code, values) {
          headers = values;
          status = code;
        },
        end(raw) {
          data = raw && JSON.parse(raw);
        },
      },
    );
    return { status, data, headers };
  };
}

async function login(t, call) {
  const start = await call("community", undefined, { url: "/api/community?auth=login&next=life" });
  const state = new URL(start.headers.Location).searchParams.get("state");
  const flow = start.headers["Set-Cookie"][0].split(";")[0];
  t.mock.method(globalThis, "fetch", async (target) =>
    target === "https://github.com/login/oauth/access_token"
      ? Response.json({ access_token: "mock-token" })
      : Response.json({ id: 139613133 }),
  );
  const done = await call("community", undefined, { url: "/api/community?auth=callback&code=test&state=" + state, cookie: flow });
  t.mock.restoreAll();
  return done.headers;
}

const add = { action: "add", url: blobUrl, pathname: "life/2026-12-20-snow-x1y2.jpg", kind: "image", caption: " Snow ", taken: "2026-12-20" };

test("sign-in from the life page returns there", async (t) => {
  const headers = await login(t, setup());
  assert.equal(headers.Location, "/life?manage");
});

test("only the owner can add or delete photos, and everyone can list them", async (t) => {
  const call = setup();
  assert.deepEqual((await call("photos")).data, { photos: [] });
  assert.deepEqual((await call("photos", undefined, { url: "/api/photos?manage" })).data, { photos: [], owner: false, uploads: false });
  assert.equal((await call("photos", add)).status, 401);

  const cookie = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  assert.equal((await call("photos", add, { cookie, requestOrigin: "https://other.example" })).status, 403);
  assert.equal((await call("photos", { ...add, url: "https://evil.example/x.jpg" }, { cookie })).status, 400);
  assert.equal((await call("photos", { ...add, taken: "yesterday" }, { cookie })).status, 400);
  assert.equal((await call("photos", { ...add, pathname: "other/x.jpg" }, { cookie })).status, 400);
  assert.equal((await call("photos", add, { cookie })).status, 201);
  assert.equal((await call("photos", undefined, { url: "/api/photos?manage", cookie })).data.owner, true);

  const [photo] = (await call("photos")).data.photos;
  assert.equal(photo.caption, "Snow");
  assert.equal(photo.url, blobUrl);
  assert.equal((await call("photos", { action: "delete", id: photo.id })).status, 401);
  assert.equal((await call("photos", { action: "delete", id: photo.id }, { cookie })).status, 503);
  assert.equal((await call("photos")).data.photos.length, 1, "the row stays while its file can't be deleted");
});

test("upload tokens need the owner and a configured Blob store", async (t) => {
  const call = setup();
  const token = { type: "blob.generate-presigned-url", payload: { pathname: "life/a.jpg", multipart: false, clientPayload: null } };
  assert.equal((await call("photos", token)).status, 401);
  const cookie = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  assert.equal((await call("photos", token, { cookie })).status, 503);
});

test("photos newest first by date", async (t) => {
  const call = setup();
  const cookie = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  await call("photos", { ...add, taken: "2026-01-01" }, { cookie });
  await call("photos", { ...add, taken: "2026-12-01" }, { cookie });
  assert.deepEqual((await call("photos")).data.photos.map((p) => p.taken), ["2026-12-01", "2026-01-01"]);
});

test("a connected Blob store signs uploads and deletes files", async (t) => {
  const call = setup({ blobStoreId: "store_abc123", blobPublicKey: "test-key", oidcToken: "test-oidc" });
  const cookie = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  assert.equal((await call("photos", undefined, { url: "/api/photos?manage", cookie })).data.uploads, true);

  const requests = [];
  const validUntil = Date.now() + 3600_000;
  const delegation = Buffer.from(JSON.stringify({ storeId: "store_abc123", operations: ["put"], pathname: "life/a.jpg", validUntil })).toString("base64url") + ".signature";
  t.mock.method(console, "error", () => {});
  t.mock.method(globalThis, "fetch", async (target, init) => {
    requests.push({ url: String(target), body: JSON.parse(init.body), auth: new Headers(init.headers).get("authorization") });
    return Response.json({ delegationToken: delegation, clientSigningToken: "signing", validUntil });
  });
  const sign = (pathname) =>
    call("photos", { type: "blob.generate-presigned-url", payload: { pathname, multipart: false, clientPayload: null } }, { cookie });

  assert.equal((await sign("other/a.jpg")).status, 503);
  assert.equal(requests.length, 0);
  const signed = await sign("life/a.jpg");
  assert.equal(signed.status, 200);
  assert.equal(signed.data.presignedUrlPayload.delegationToken, delegation);
  assert.match(requests[0].url, /\/signed-token/);
  assert.equal(requests[0].auth, "Bearer test-oidc");
  assert.deepEqual(requests[0].body.operations, ["put"]);
  assert.equal(requests[0].body.pathname, "life/a.jpg");

  const { id } = (await call("photos", add, { cookie })).data;
  assert.equal((await call("photos")).data.photos.length, 1);
  assert.equal((await call("photos", { action: "delete", id }, { cookie })).status, 200);
  assert.match(requests[1].url, /\/delete/);
  assert.deepEqual(requests[1].body.urls, [blobUrl]);
  assert.deepEqual((await call("photos")).data.photos, []);
});
