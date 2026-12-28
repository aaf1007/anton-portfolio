import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import test from "node:test";
import { community } from "../api/community.ts";
import { parseCalendar } from "../api/github.ts";

const origin = "https://www.antonflorendo.ca";
const review = "/api/community?auth=review";
function setup(config = { url: ":memory:", adminKey: "test-only", clientId: "client", clientSecret: "secret" }) {
  const handle = community(config);
  return async (body, { url = "/api/community", cookie, requestOrigin = origin } = {}) => {
    let status, data, headers;
    await handle(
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

test("visitors count visible browser sessions once, then expire", async (t) => {
  let now = 1_000_000;
  t.mock.method(Date, "now", () => now);
  const call = setup();
  const a = { action: "visit", id: randomUUID() };
  const b = { action: "visit", id: randomUUID() };
  assert.equal((await call(a)).data.count, 1);
  assert.equal((await call(a)).data.count, 1);
  now += 30000;
  assert.equal((await call(b)).data.count, 2);
  now += 45000;
  assert.equal((await call(b)).data.count, 1);
});

const note = { action: "sign", name: " Visitor ", emoji: "🌱", message: "Thanks for sharing!" };
async function login(t, call, id = 139613133) {
  const start = await call(undefined, { url: "/api/community?auth=login" });
  const params = new URL(start.headers.Location).searchParams;
  const cookie = start.headers["Set-Cookie"][0].split(";")[0];
  const url = "/api/community?auth=callback&code=test&state=" + params.get("state");
  t.mock.method(globalThis, "fetch", async (target, options) => {
    if (target === "https://github.com/login/oauth/access_token") {
      const verifier = options.body.get("code_verifier");
      assert.equal(createHash("sha256").update(verifier).digest("base64url"), params.get("code_challenge"));
      return Response.json({ access_token: "mock-token" });
    }
    assert.equal(target, "https://api.github.com/user");
    assert.equal(options.headers.Authorization, "Bearer mock-token");
    return Response.json({ id });
  });
  const result = await call(undefined, { url, cookie });
  return result.headers;
}

test("invalid state and other GitHub accounts cannot open the queue", async (t) => {
  const call = setup();
  const bad = await call(undefined, { url: "/api/community?auth=callback&code=test&state=bad", cookie: "__Host-guestbook-login=other.verifier" });
  assert.match(bad.headers.Location, /error=signin/);
  const denied = await login(t, call, 42);
  assert.match(denied.Location, /error=denied/);
  assert.equal(denied["Set-Cookie"].length, 1);
  assert.equal((await call(undefined, { url: review, cookie: "__Host-guestbook-session=invalid" })).status, 401);
});

test("only the owner can moderate, public reads stay public and logout revokes the session", async (t) => {
  const call = setup();
  assert.equal((await call(note)).status, 201);
  const headers = await login(t, call);
  assert.equal(headers.Location, "/guestbook?review");
  const session = headers["Set-Cookie"][1];
  assert.match(session, /HttpOnly; SameSite=Lax; Max-Age=86400; Secure/);
  const cookie = session.split(";")[0];
  assert.deepEqual((await call(undefined, { cookie })).data, []);
  const [pending] = (await call(undefined, { url: review, cookie })).data;
  assert.equal(pending.name, "Visitor");
  assert.equal(pending.approved, 0);
  const approve = { action: "approve", id: pending.id };
  assert.equal((await call(approve)).status, 401);
  assert.equal((await call(approve, { cookie, requestOrigin: "https://other.example" })).status, 403);
  assert.equal((await call(approve, { cookie })).status, 200);
  assert.equal((await call()).data[0].message, note.message);
  const remove = { action: "delete", id: pending.id };
  assert.equal((await call(remove)).status, 401);
  assert.equal((await call(remove, { cookie })).status, 200);
  assert.deepEqual((await call()).data, []);
  assert.equal((await call({ action: "logout" }, { cookie })).status, 200);
  assert.equal((await call(undefined, { url: review, cookie })).status, 401);
});

test("signing out everywhere needs the owner and ends every session", async (t) => {
  const call = setup();
  const first = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  const second = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  const everywhere = { action: "logout-everywhere" };
  assert.equal((await call(everywhere)).status, 401);
  assert.equal((await call(everywhere, { cookie: first, requestOrigin: "https://other.example" })).status, 403);
  assert.equal((await call(undefined, { url: review, cookie: second })).status, 200);
  assert.equal((await call(everywhere, { cookie: first })).status, 200);
  for (const cookie of [first, second])
    assert.equal((await call(undefined, { url: review, cookie })).status, 401);

  // A revoked session can't end one created after it.
  const fresh = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  assert.equal((await call(everywhere, { cookie: first })).status, 401);
  assert.equal((await call(undefined, { url: review, cookie: fresh })).status, 200);
});

test("owner sessions expire after one day", async (t) => {
  const call = setup();
  const headers = await login(t, call);
  const cookie = headers["Set-Cookie"][1].split(";")[0];
  const future = Date.now() + 86400000;
  t.mock.method(Date, "now", () => future);
  assert.equal((await call(undefined, { url: review, cookie })).status, 401);
});

test("reject invalid notes before the cooldown and accept one submission at a time", async (t) => {
  const call = setup();
  for (const invalid of [
    { message: " " },
    { message: "https://example.com" },
    { name: "x".repeat(33) },
    { emoji: "oops" },
    { message: "a".repeat(201) },
  ]) {
    assert.equal((await call({ ...note, ...invalid })).status, 400);
  }
  const results = await Promise.all([call(note), call(note)]);
  assert.deepEqual(results.map((r) => r.status).sort(), [201, 429]);
  const cookie = (await login(t, call))["Set-Cookie"][1].split(";")[0];
  assert.equal((await call(undefined, { url: review, cookie })).data.length, 1);
});

test("missing shared storage reports an outage", async () => {
  assert.equal((await setup({})()).status, 503);
});

test("calendar joins counts to days by ID in chronological order", () => {
  const html = `
  <td data-date="2026-12-02" id="contribution-day-b" data-level="2"></td>
  <td data-date="2026-12-01" id="contribution-day-a" data-level="0"></td>
  <tool-tip for="contribution-day-a">No contributions on December 1st.</tool-tip>
  <tool-tip for="contribution-day-b">1 contribution on December 2nd.</tool-tip>`;
  assert.deepEqual(parseCalendar(html), [
    { date: "2026-12-01", count: 0, level: 0 },
    { date: "2026-12-02", count: 1, level: 2 },
  ]);
});
