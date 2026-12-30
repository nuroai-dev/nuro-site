# Nuro website

Astro serves English at `/` and Swedish at `/sv/` using the standalone Node adapter. The Atlas homepage, lesson, navigation and styles live in `src/atlas`. The waitlist and contact drawer use the existing React forms and server endpoints. Open `/?join=1` or `/sv/?join=1` to preview signup.

Publish articles in `src/content/blog` and `src/content/blog-sv`. The homepage reads the latest four published stories from the same collection as its blog index. Update press coverage in `src/data/press.ts` and openings in `src/data/careers.ts`. The team appears on About and `/team` redirects there.

## Local development

Use Node 22.23.4 or newer (`.node-version` / `.nvmrc`). With nvm, run `nvm install` and `nvm use` before installing dependencies.

```sh
npm ci
WAITLIST_DIR=/tmp/nuro-site-data CONTACT_DIR=/tmp/nuro-site-data npm run dev
```

The dev server defaults to port 3300. A missing Resend key in development stores contact messages locally without sending mail. Use synthetic data only for tests.

```sh
npm run check
PUBLIC_SITE_TEST_URL=http://localhost:3300 npm run check:forms
npm run build
npm run check:production
```

The form checks require a loopback server with temporary data directories and no live mail key. They create test registrations and a test contact message.

After building, run `npx playwright install chromium` once and `npm run check:atlas` to include browser tests for both languages, article links, signup, contact and mobile lesson gestures. This runs the production checks on a temporary local server with isolated data and intercepted email.

Lesson credits live in `public/credits.txt`. Review the original demo voice clips, branding and font usage before public release.

## Deploy with the existing hosting stack

Use a persistent Node container, with one application process writing to a mounted `/data` volume, as defined in `gate.json`. The storage queue coordinates writes within that process; do not run multiple independent writers or serverless replicas against these files.

1. Install with `npm ci` and build with `npm run build`.
2. Mount a durable, backed-up volume at `/data`, outside the repository and static web root. Keep the same volume across restarts and releases. To preserve existing registrations, mount or securely migrate the current site’s `waitlist.jsonl` and `contact.jsonl` before switching traffic.
3. Configure server-only environment variables from `.env.example` on the hosting platform:
   - `RESEND_API_KEY`: the existing site’s Resend key.
   - `CONTACT_FROM`: a sender on the verified Resend domain.
   - `CONTACT_TO`: the team’s existing contact inbox.
   - `WAITLIST_DIR` and `CONTACT_DIR`: `/data` by default.
   - `WAITLIST_EXPORT_TOKEN`: a long random bearer token for administrative exports.
   - `CONTACT_EXPORT_TOKEN`: optional separate token; defaults to the waitlist token.
4. Start with `npm start`. This checks required configuration and writable storage before serving traffic. `HOST` defaults to `0.0.0.0`; `PORT` defaults to `3000`. Gate runs build and start using this same entry point.
5. Before linking the public site, verify a real registration persists across a restart, and verify contact delivery to the configured inbox using an approved test address/message. A successful build and writable-directory check cannot verify the host’s volume persistence, backups or Resend domain configuration.

Do not deploy only `dist/client` to static hosting. The earlier Vercel review URL was a static demo; it has no registration backend. This version has no demo-success bypass: forms call the API and show errors if it fails. A new GitHub repository alone does not replace or activate that older deployment.

## Form behavior

- `POST /api/waitlist` stores an email immediately. Optional adult roles and age bands are saved by `PATCH` using a per-signup edit token. The token hash is stored server-side. Duplicate emails are rejected case-insensitively.
- Student/Elev is unavailable in both new and legacy forms and is rejected by the API. The site’s waitlist is for adults; age bands refer to their children or students.
- Waitlist registration does **not** send an immediate email, matching the existing site. It saves the subscriber for future Nuro updates. The UI confirms only after the save succeeds.
- `POST /api/contact` stores the message, then delivers it with the existing Resend integration and reply-to address. A delivery failure returns an error, and the stored message remains available for recovery.
- `GET /api/waitlist-export` and `/api/contact-export` require their bearer tokens. Never put tokens or exported personal data in Git or browser code.

The repository contains no production credentials or form submissions. Keep `/data` out of source control. Hosting and DNS remain separate from this source repository.

## Ad measurement (off by default)

`PUBLIC_META_PIXEL_ID` turns on the Meta Pixel, and it is read when the site is built, so changing it needs a new build. Unset or not all digits, the build contains no pixel, banner or script. With an id, the front page asks for consent. After Accept, Meta's script runs in a sandboxed frame (`src/pixel/frame.astro`, served at `/measure`) that cannot read the page, and only `PageView` and `Lead` are sent. No other page loads it. The privacy policy always describes the measurement; its "not switched on yet" paragraph shows only without an id.

`npm run check:pixel` proves this in a browser. It needs a build made with the dummy id in `scripts/check-pixel.mjs` and answers for facebook.com itself, so no event reaches Meta.

## Signups per ad

Give each ad its own link, `https://nuroai.dev/sv?k=a1`. The codes are the list in `src/lib/waitlist/ad-code.mjs`, shared by browser, server and count. The code follows the visitor in the address only (`src/scripts/ad-link.ts`), with no cookie or storage, and is never added to links that leave the site. A new signup is saved with it as `ad_code`. An unknown code is dropped and the signup still succeeds; a duplicate keeps what it had. Nothing is sent to Meta.

`WAITLIST_EXPORT_TOKEN=... npm run count:ads` prints signups per code from the protected export; add `-- http://localhost:3300` for another server. After a build, `npm run check:ads` tests all of this in a browser on a temporary local server.

## Remaining launch checks

The refreshed build and local integration checks passed on 28 October 2026, including stored registrations surviving a Node restart and mocked Resend delivery/error handling. Live hosting, durable-volume retention and actual inbox delivery still need verification with the site’s deployment credentials.

The security update is complete: Astro 7.4.3, Node adapter 11.1.9, React integration 7.1.2, Satori 0.63.2, and compatible Tailwind/Vite tooling. The full `npm audit` reports **0 known vulnerabilities** at verification time. The scoped `satori → fflate` override selects patched 0.7.5 for both Satori and its OpenType dependency until upstream updates their pins. Keep the lockfile and run `npm ci` for reproducible installations.

The [Astro 6](https://docs.astro.build/en/guides/upgrade-to/v6/) and [Astro 7](https://docs.astro.build/en/guides/upgrade-to/v7/) migrations were applied together: the content schema uses `astro/zod`, and `compressHTML: true` preserves the existing inline spacing. The site remains on Astro, React and the standalone Node adapter, with the same routes, navigation and storage/email technology.

There is no hosted CI: the GitHub Actions workflow was removed on 31 October 2026, because GitHub mailed people about its runs. Before a PR, run the checks under Local development and `npm audit` yourself: nothing else runs them. Live hosting credentials and a provider project link are still needed to complete the public deployment; the old static Vercel review has not been made live by these code changes.
