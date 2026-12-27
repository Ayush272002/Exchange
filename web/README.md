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
messages/           text in each language
src/app/            routes only: pages, layouts and metadata
src/features/       one folder per feature, holding its logic and components
src/components/ui/  basic controls, adapted from shadcn/ui
src/components/     form fields and page layout shared by features
src/i18n/           languages and translated navigation
src/lib/            API client and settings
e2e/                browser tests
```

- The market on the home page is simulated in the browser by
  `src/features/market/model`. It doesn't use the backend.
- The browser only calls `/api` on this site, which forwards to the backend, so
  the session cookie stays first-party.
- Zod schemas use keys from the `Validation` messages as their errors, so forms are
  translated without extra code.
- To add a language, add its file in `messages/`, its code in `src/i18n/routing.ts`
  and its name in `locale-switcher.tsx`.

## Checks

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm test:e2e   # needs JDK 25, Docker and Chrome
```

`test:e2e` builds the site and starts the backend with a temporary database.
