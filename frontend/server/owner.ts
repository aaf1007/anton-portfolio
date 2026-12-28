import type { Client } from "@libsql/client";
import { createHash, randomBytes } from "node:crypto";
import type { IncomingMessage, ServerResponse } from "node:http";

export type OwnerConfig = {
  clientId?: string;
  clientSecret?: string;
  origin?: string;
};

const ownerId = 139613133; // aaf1007
// Pages the owner can return to after signing in, named by ?next= on the login link.
const pages: Record<string, string> = { review: "/guestbook?review", life: "/life?manage" };
const sessionSeconds = 24 * 60 * 60;
const randomToken = () => randomBytes(32).toString("base64url");
const digest = (value: string) => createHash("sha256").update(value).digest("base64url");

export function ownerAccess(config: OwnerConfig, req: IncomingMessage, res: ServerResponse) {
  const origin = config.origin ?? "https://www.antonflorendo.ca";
  const secure = origin.startsWith("https:");
  const prefix = secure ? "__Host-" : "";
  const url = new URL(req.url ?? "/", origin);
  const auth = url.searchParams.get("auth");
  const callback = origin + "/api/community?auth=callback";
  const { clientId, clientSecret } = config;

  function readCookie(name: string): string {
    const key = prefix + name + "=";
    return req.headers.cookie?.split(/;\s*/).find((part) => part.startsWith(key))?.slice(key.length) ?? "";
  }

  function cookie(name: string, value: string, seconds: number): string {
    return `${prefix}${name}=${value}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${seconds}${secure ? "; Secure" : ""}`;
  }

  function redirect(location: string, cookies: string[]): void {
    res.writeHead(303, {
      Location: location,
      "Set-Cookie": cookies,
      "Cache-Control": "no-store",
      "Referrer-Policy": "no-referrer",
    });
    res.end();
  }

  const sessionId = readCookie("guestbook-session");

  async function signedIn(db: Client): Promise<boolean> {
    if (!sessionId || !clientId || !clientSecret) return false;
    const result = await db.execute({
      sql: "SELECT 1 FROM owner_sessions WHERE id = ? AND expires > ?",
      args: [digest(sessionId), Date.now()],
    });
    return result.rows.length === 1;
  }

  async function logout(db: Client): Promise<void> {
    await db.execute({ sql: "DELETE FROM owner_sessions WHERE id = ?", args: [digest(sessionId)] });
    res.setHeader("Set-Cookie", cookie("guestbook-session", "", 0));
  }

  /**
   * Ends every session, for a lost device. The session is checked in the same statement, so a
   * request whose session was just revoked can't end newer ones. Returns false if not signed in.
   */
  async function logoutEverywhere(db: Client): Promise<boolean> {
    if (!sessionId) return false;
    const result = await db.execute({
      sql: "DELETE FROM owner_sessions WHERE EXISTS (SELECT 1 FROM owner_sessions WHERE id = ? AND expires > ?)",
      args: [digest(sessionId), Date.now()],
    });
    if (!result.rowsAffected) return false;
    res.setHeader("Set-Cookie", cookie("guestbook-session", "", 0));
    return true;
  }

  async function authenticate(db: Client): Promise<void> {
    const clearFlow = cookie("guestbook-login", "", 0);
    const [state, verifier, flowNext] = readCookie("guestbook-login").split(".");
    const next = (auth === "login" ? url.searchParams.get("next") : flowNext) ?? "";
    const page = Object.hasOwn(pages, next) ? pages[next] : pages.review;
    const fail = () => redirect(page + "&error=signin", [clearFlow]);
    if (!clientId || !clientSecret || req.headers.host !== new URL(origin).host) return fail();

    if (auth === "login") {
      const loginVerifier = randomToken();
      const loginState = randomToken();
      const params = new URLSearchParams({
        client_id: clientId,
        redirect_uri: callback,
        state: loginState,
        code_challenge: digest(loginVerifier),
        code_challenge_method: "S256",
        allow_signup: "false",
      });
      return redirect("https://github.com/login/oauth/authorize?" + params, [
        cookie("guestbook-login", loginState + "." + loginVerifier + "." + (Object.hasOwn(pages, next) ? next : "review"), 600),
      ]);
    }

    const code = url.searchParams.get("code");
    if (!state || !verifier || !code || url.searchParams.get("state") !== state) return fail();
    try {
      const tokenResponse = await fetch("https://github.com/login/oauth/access_token", {
        method: "POST",
        headers: { Accept: "application/json" },
        body: new URLSearchParams({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: callback,
          code_verifier: verifier,
        }),
        signal: AbortSignal.timeout(8000),
      });
      if (!tokenResponse.ok) return fail();
      const token = (await tokenResponse.json() as { access_token?: string }).access_token;
      if (!token) return fail();
      const profile = await fetch("https://api.github.com/user", {
        headers: { Authorization: "Bearer " + token, "User-Agent": "anton-portfolio" },
        signal: AbortSignal.timeout(8000),
      });
      if (!profile.ok) return fail();
      if ((await profile.json() as { id: number }).id !== ownerId) {
        return redirect(page + "&error=denied", [clearFlow]);
      }
      const session = randomToken();
      const now = Date.now();
      await db.batch([
        { sql: "DELETE FROM owner_sessions WHERE expires <= ? OR id = ?", args: [now, digest(sessionId)] },
        { sql: "INSERT INTO owner_sessions (id, expires) VALUES (?, ?)", args: [digest(session), now + sessionSeconds * 1000] },
      ], "write");
      redirect(page, [clearFlow, cookie("guestbook-session", session, sessionSeconds)]);
    } catch {
      fail();
    }
  }

  return { auth, origin, authenticate, signedIn, logout, logoutEverywhere };
}
