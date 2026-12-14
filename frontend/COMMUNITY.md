# Portfolio services

Run `npm run dev` from this directory for the site and its two API endpoints. The production build can also be tested with `npm run preview`. Both use the same local SQLite file at `~/.local/share/anton-portfolio/community.db`, separate from production.

## Guestbook and live presence

For a fresh checkout, create a gitignored `.env.local` containing `GUESTBOOK_ADMIN_KEY` with a long random value and restart Vite. Use a different key for production. No database account is required for local development.

For the hosted site, use `frontend` as the Vercel root and set these server-only environment variables before deploying.

| Setting | Value |
| --- | --- |
| TURSO_DATABASE_URL | URL of a dedicated Turso database |
| TURSO_AUTH_TOKEN | Read and write token for that database |
| GUESTBOOK_ADMIN_KEY | Private random key for the moderator |

Keep these values out of the browser bundle. Use separate storage for preview deployments if enabled. The first API request creates the tables. Without a database, presence stays hidden and the guestbook reports that it is unavailable.

Open `/guestbook?review` and enter the key to approve or delete notes. Pending notes come first. Deleting a note is permanent. The public list shows up to 100 approved notes. The server limits submissions to one per minute per hashed network address. It stores the temporary hash separately from messages and removes expired limits on subsequent submissions.

The live count estimates active browser sessions, including the current visitor. Visible pages refresh every 30 seconds. Tabs share a random ID through local storage. Old sessions expire after 75 seconds and are removed on the next heartbeat. The database does not keep navigation history.

## Content and tests

- Edit `src/pages/NowPage.tsx` to refresh the personal update and its date.
- Add dated entries to the start of `src/data/log.ts`. Keep existing slugs stable so links continue working.
- Project filters come from each project's stack in `src/data/portfolio.tsx`.
- `/api/github` uses the public GitHub contribution calendar and public commit search, cached for 15 minutes. Neither requires a token. If GitHub changes the calendar markup, check the parser fixture in `tests/community.test.mjs`.
- Run `node --experimental-strip-types --test tests/community.test.mjs` on Node 22.13 or newer for isolated API tests.
