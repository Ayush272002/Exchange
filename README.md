# Exchange

A simulated cryptocurrency exchange. A C++ engine matches orders, a Java backend
owns accounts and balances, and Kafka carries trades to everything downstream. It
never handles real funds.

**This is a rewrite in progress.** The original TypeScript version is at
[`cf02c9f`](https://github.com/Ayush272002/Exchange/tree/cf02c9f).

| Part | Technology | Status |
|---|---|---|
| Backend | Java 25, Spring Boot, Hibernate, PostgreSQL | In progress |
| Web | Next.js, TypeScript, Tailwind CSS | In progress |
| Matching engine | C++23 | Planned |
| Event streaming | Kafka | Planned |
| Analytics | ClickHouse | Planned |

## Running the backend

You need JDK 25 installed and Docker running.

```bash
cd backend
./gradlew bootTestRun
```

This starts the app on port 8080 with a temporary PostgreSQL container.

## Running the website

With the backend running, and with Node 24 or later and pnpm installed:

```bash
cd web
pnpm install
pnpm dev
```

Open http://localhost:3000. There is more in [web/README.md](web/README.md).

## Tests

```bash
cd backend && ./gradlew test
cd web && pnpm test
```

## Licence

[MIT](LICENSE)
