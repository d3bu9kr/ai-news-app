# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project status

An AI news collector: it fetches overseas AI news over RSS, has Claude translate/summarize/categorize it in Korean, and shows it as cards that can be saved to Notion.

[PRD.md](PRD.md) is the source of truth for features, DB schema, API routes, directory layout, environment variables and the implementation phases. Read the relevant section before implementing a phase.

So far only the `create-next-app` template and the PRD's libraries are installed. `app/` is still the default template; none of the architecture below exists until its phase is implemented. Update this file as phases land.

## Commands

```bash
npm run dev      # dev server (Turbopack), http://localhost:3000
npm run build    # production build (Turbopack)
npm run start    # serve the production build
npm run lint     # ESLint for the whole project
npx eslint app/page.js   # lint a single file
```

No test framework is configured.

Node is managed with nvm (v24.22.0). If `node` is not found in a non-interactive shell, prepend `$HOME/.nvm/versions/node/v24.22.0/bin` to `PATH`.

## Code conventions (from the PRD)

- JavaScript only, no TypeScript
- camelCase, 2-space indentation, comments in Korean
- Tailwind CSS, light mode only. The template's `app/globals.css` still has a `prefers-color-scheme: dark` block that conflicts with this.
- No `src/` directory; `@/*` maps to the project root

## Planned architecture

The main pipeline is `POST /api/news/fetch`, which spans several modules:

1. `lib/rss/parser.js` fetches all feeds in parallel. One feed failing must not stop the others.
2. Articles whose RSS `guid` is already in the DB are dropped **before** the Claude step, so no article is processed (and paid for) twice.
3. `lib/claude/processor.js` processes 3–5 articles at a time: Korean translation, 3–4 sentence summary, and a category chosen from those currently in the DB, falling back to '기타'.
4. Results are stored through Drizzle (`lib/db/`, Neon PostgreSQL).

Other cross-cutting points:

- Categories are user-editable data, so never hardcode the list in prompts or UI; the seven defaults are only seed data. Deleting a category keeps its articles as uncategorized, so `articles.category_id` must be nullable.
- Saving to Notion goes through an MCP server (`lib/notion/mcp.js` using `@modelcontextprotocol/sdk`), not the Notion REST API. `articles.notion_page_id` records that an article has been saved and drives the card's disabled/checked state.
- Clerk protects `/dashboard` through the root `middleware.js`. Route groups: `(auth)` for sign-in/sign-up, `(main)` for the app.

## Version constraints and gotchas

- Stay on Next.js 15, as the PRD specifies. Do not run `npm audit fix --force`: it upgrades Next.js to 16 and downgrades `drizzle-kit`. The known audit findings come from `postcss` bundled in Next.js and `esbuild` under `drizzle-kit`.
- `@clerk/nextjs` 7 requires React `~19.1.4` or later within 19.1; do not pin React back to the template's 19.1.0.
- `@clerk/nextjs` cannot be imported directly in plain Node; verify it through `next build` or `next dev`.
- The PRD's `NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL` and `NEXT_PUBLIC_CLERK_AFTER_SIGN_UP_URL` are not read by the installed Clerk version. Use `NEXT_PUBLIC_CLERK_SIGN_IN_FALLBACK_REDIRECT_URL` and `NEXT_PUBLIC_CLERK_SIGN_UP_FALLBACK_REDIRECT_URL`.
- `drizzle-kit` runs outside Next.js, so `drizzle.config.js` and seed scripts must load `.env.local` explicitly with `dotenv`.
- The PRD text says three RSS feeds but its table lists two (TechCrunch AI, The Verge Tech). Ask the user before adding a third.
