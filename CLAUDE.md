# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

An AI news collector: it fetches overseas AI news over RSS, has Claude translate/summarize/categorize it in Korean, and shows it as cards that can be saved to Notion.

[PRD.md](PRD.md) is the source of truth for features, DB schema, API routes, directory layout, environment variables and the implementation phases. Read the relevant section before implementing a phase.

Implemented so far: Phase 1 (Clerk authentication, the header, a placeholder dashboard) and Phase 2 (Neon connection, Drizzle schema, seed data). No page or API route reads the database yet. Everything under "Planned architecture" does not exist until its phase is implemented. Update this file as phases land.

## Commands

```bash
npm run dev      # dev server (Turbopack), http://localhost:3000
npm run build    # production build (Turbopack)
npm run start    # serve the production build
npm run lint     # ESLint for the whole project
npx eslint app/page.js   # lint a single file

npx drizzle-kit generate --name <change>   # create a migration from lib/db/schema.js
npx drizzle-kit migrate                    # apply pending migrations to DATABASE_URL
node scripts/seedSample.js                 # insert default categories and sample articles
```

No test framework is configured.

Node is managed with nvm (v24.22.0). If `node` is not found in a non-interactive shell, prepend `$HOME/.nvm/versions/node/v24.22.0/bin` to `PATH`.

## Code conventions (from the PRD)

- JavaScript only, no TypeScript
- camelCase, 2-space indentation, comments in Korean
- Tailwind CSS, light mode only.
- No `src/` directory; `@/*` maps to the project root

## Authentication

- Sign-in and sign-up both happen in one Clerk modal on `/` (`components/auth/LoginModal.js`), which opens automatically. By the user's decision this modal replaces the PRD's separate sign-in/sign-up pages as the entry point.
- `app/(auth)/sign-in/[[...sign-in]]` must stay even though users start in the modal: after Google OAuth, Clerk returns to `NEXT_PUBLIC_CLERK_SIGN_IN_URL` + `#/sso-callback`, and only a mounted `<SignIn>` there can finish the sign-in or create a first-time account. Without it, new Google users get "Account not found".
- `middleware.js` makes only `/` and `/sign-in` public. Signed-out page requests redirect to `/`, signed-out `/api/*` requests get a 401 JSON response, and signed-in users on `/` go to `/dashboard`. Pages and API routes should also check `auth()` themselves.
- Signed-in pages live in the `(main)` route group, which adds the header.

## Database

- `lib/db/schema.js` defines `categories` and `articles`; `lib/db/index.js` exports `db` (Neon HTTP driver, server only).
- `DATABASE_URL` points at the `production` branch of the Neon project `ai-news`, its only branch, so migrations and seeds run locally change that database directly.
- Change the schema through `generate` + `migrate` and commit `drizzle/`. Do not use `drizzle-kit push`: it bypasses the migration history.
- `lib/db/index.js` checks `DATABASE_URL` at import time, so scripts must load `.env.local` first and then import it dynamically, as `scripts/seedSample.js` does.
- The seed script skips existing rows. Its articles are fictional and have a `guid` starting with `sample-`; delete them with `DELETE FROM articles WHERE guid LIKE 'sample-%'` before collecting real news.

## Planned architecture

The main pipeline is `POST /api/news/fetch`, which spans several modules:

1. `lib/rss/parser.js` fetches all feeds in parallel. One feed failing must not stop the others.
2. Articles whose RSS `guid` is already in the DB are dropped **before** the Claude step, so no article is processed (and paid for) twice.
3. `lib/claude/processor.js` processes 3–5 articles at a time: Korean translation, 3–4 sentence summary, and a category chosen from those currently in the DB, falling back to '기타'.
4. Results are stored through Drizzle (`lib/db/`, Neon PostgreSQL).

Other cross-cutting points:

- Categories are user-editable data, so never hardcode the list in prompts or UI; the seven defaults are only seed data. Deleting a category keeps its articles as uncategorized, so `articles.category_id` is nullable with `ON DELETE SET NULL`.
- Saving to Notion goes through an MCP server (`lib/notion/mcp.js` using `@modelcontextprotocol/sdk`), not the Notion REST API. `articles.notion_page_id` records that an article has been saved and drives the card's disabled/checked state.

## Version constraints and gotchas

- Stay on Next.js 15, as the PRD specifies. Do not run `npm audit fix --force`: it upgrades Next.js to 16 and downgrades `drizzle-kit`. The known audit findings come from `postcss` bundled in Next.js and `esbuild` under `drizzle-kit`.
- `@clerk/nextjs` 7 requires React `~19.1.4` or later within 19.1; do not pin React back to the template's 19.1.0.
- `@clerk/nextjs` cannot be imported directly in plain Node; verify it through `next build` or `next dev`.
- The PRD's `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` are not read by the installed Clerk version. Use `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL` (`/dashboard`). Leave `NEXT_PUBLIC_CLERK_SIGN_UP_URL` unset (the PRD sets it): sign-up is combined into the `/sign-in` flow.
- Clerk 7 removed `SignedIn`, `SignedOut` and `Protect`; use `Show` or `auth()`.
- `drizzle-kit` runs outside Next.js, so `drizzle.config.js` and seed scripts must load `.env.local` explicitly with `dotenv`.
- The PRD text says three RSS feeds but its table lists two (TechCrunch AI, The Verge Tech). Ask the user before adding a third.
