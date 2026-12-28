# Portfolio services

Run `npm run dev` from this directory for the site and its two API endpoints. The production build can also be tested with `npm run preview`. Both use the same local SQLite file at `~/.local/share/anton-portfolio/community.db`, separate from production.

## Guestbook and live presence

For a fresh checkout, create a gitignored `.env.local` containing `GUESTBOOK_ADMIN_KEY` with a long random value and restart Vite. Use a different key for production. No database account is required for local development.

For the hosted site, use `frontend` as the Vercel root and set these server-only environment variables before deploying.

| Setting | Value |
| --- | --- |
| TURSO_DATABASE_URL | URL of a dedicated Turso database |
| TURSO_AUTH_TOKEN | Read and write token for that database |
| GUESTBOOK_ADMIN_KEY | Random secret used to hash submission rate limits |
| GUESTBOOK_GITHUB_CLIENT_ID | GitHub OAuth app client ID |
| GUESTBOOK_GITHUB_CLIENT_SECRET | GitHub OAuth app client secret |
| BLOB_STORE_ID, BLOB_WEBHOOK_PUBLIC_KEY | Set by Vercel when a public Blob store is connected; both are needed for photo uploads |

Keep these values out of the browser bundle. Use separate storage for preview deployments if enabled. The first API request creates the tables. Without a database, presence stays hidden and the guestbook reports that it is unavailable.

Register a GitHub OAuth app with homepage `https://www.antonflorendo.ca` and callback `https://www.antonflorendo.ca/api/community?auth=callback`. For local sign-in, use a separate app with callback `http://localhost:4000/api/community?auth=callback` and put its credentials in `.env.local`. Set `GUESTBOOK_ORIGIN` if using a different local origin. Public notes and presence work without GitHub credentials.

Open `/guestbook?review` and sign in with GitHub to approve or delete notes. The server checks the numeric GitHub ID of @aaf1007. It discards the GitHub token after checking the profile and stores a hash of a random session ID in the database. Sign out to revoke the session, which otherwise expires after one day. Sign out everywhere ends the sessions on every device. The old review key no longer grants access.

Pending notes come first. Deleting a note is permanent. The public list shows up to 100 approved notes. The server limits submissions to one per minute per hashed network address. It stores the temporary hash separately from messages and removes expired limits on subsequent submissions.

The live count estimates active browser sessions, including the current visitor. Visible pages refresh every 30 seconds. Tabs share a random ID through local storage. Old sessions expire after 75 seconds and are removed on the next heartbeat. The database does not keep navigation history.

## Life page uploads

Open `/upload` (or **Add photos** at the bottom of the Life page; both lead to `/life?manage`) and sign in with GitHub (the same owner session as guestbook review) to add or delete photos and videos without a deploy. Photos are resized in the browser to 2000px and saved as JPEG; HEIC works where the browser can read it (Safari). Videos up to 200 MB upload as they are; MP4 plays everywhere, while HEVC `.mov` files may not play in Chrome.

Files go straight from the browser to Vercel Blob using a short-lived signed URL from `/api/photos`, so they never pass through the function's 4.5 MB body limit. The photo list (URL, caption, date) lives in the `photos` table of the same Turso database, newest date first, and shows ahead of the bundled photos in `src/assets/gallery/`. Deleting removes both the row and the file.

To turn uploads on, in Vercel open Storage, create a Blob store with public access and connect it to this project, then redeploy. To test uploads locally, enable the store for the Development environment too, then run `vercel env pull .env.local`. This also fetches `VERCEL_OIDC_TOKEN`, which expires after about 12 hours, so pull again when uploads start failing. Local uploads go to that same store. The API signs in to Blob with that OIDC token, so no `BLOB_READ_WRITE_TOKEN` is needed.

## Content and tests

- Add updates to the start of the `news` array in `src/data/portfolio.tsx`. The homepage shows the first four by default.
- Project filters come from each project's stack in `src/data/portfolio.tsx`.
- `/api/github` uses the public GitHub contribution calendar and public commit search, cached for 15 minutes. Neither requires a token. If GitHub changes the calendar markup, check the parser fixture in `tests/community.test.mjs`.
- Run `node --experimental-strip-types --test tests/*.test.mjs` on Node 22.13 or newer for isolated API tests.
