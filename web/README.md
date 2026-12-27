# Exchange web

Next.js 16, React 19, TypeScript, Tailwind CSS and shadcn/ui.

## Running it

You need Node 24 or later, pnpm, and the backend on port 8080
(see the [main README](../README.md)).

```bash
pnpm install
pnpm dev
```

Then open http://localhost:3000. To use a backend somewhere else, copy
`.env.example` to `.env.local` and change `BACKEND_URL`.

## Layout

```
src/app/            routes only: pages, layouts and metadata
src/components/     everything on screen, grouped by area (auth, market, home...)
src/components/ui/  basic controls, adapted from shadcn/ui
src/lib/            logic without any UI: API client, login rules, matching
src/i18n/           the text on the site, language setup and navigation
src/lib/            API client and settings
src/test/           helpers for the tests
e2e/                tests of the whole app in a real browser
```

- The markets on the home and trade pages are simulated in the browser by
  `src/lib/market`. It doesn't use the backend.
- The browser only calls `/api` on this site, which forwards to the backend, so
  the session cookie stays first-party.
- Zod schemas use keys from the `Validation` messages as their errors, so forms are
  translated without extra code.
- The site is in English. To add a language, add its file in
  `src/i18n/messages/` and its code in `src/i18n/routing.ts`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:coverage
pnpm test:e2e   # needs JDK 25, Docker and Chrome
```

Tests live in a `__tests__` folder next to the code they check, and `pnpm test` runs
them all. `test:e2e` builds the site and starts the backend with a temporary database.
CI only checks that the site builds, so run the tests yourself.
