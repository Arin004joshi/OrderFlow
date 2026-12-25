# Exchange Backend

Express API, matching-engine worker, and WebSocket gateway for the exchange v0.

The project uses the **Prisma 8 contract flow**:

- Data model: `src/prisma/contract.prisma`
- Generated contract artifacts: `src/prisma/contract.json`, `src/prisma/contract.d.ts`
- Database client: `src/prisma/db.ts`
- Do **not** create `schema.prisma`, install `@prisma/client`, or run `prisma generate`.

## Requirements

- Node.js 24 or newer
- Docker Desktop with Docker Compose
- npm

## First run

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create your local environment file from the template:

   ```bash
   cp .env.example .env
   ```

   Fill in every blank value in `.env`. This file is ignored by Git and must never be committed.

   Required configuration:

   - `PORT` and `WS_PORT`: API and WebSocket ports for the Node processes.
   - `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`: PostgreSQL credentials.
   - `POSTGRES_BIND_ADDRESS` and `POSTGRES_PORT`: host address and port mapped to PostgreSQL.
   - `REDIS_BIND_ADDRESS` and `REDIS_PORT`: host address and port mapped to Redis.
   - `DATABASE_URL`: must match the PostgreSQL credentials and host port.
   - `REDIS_URL`: must match the Redis host port.
   - `JWT_SECRET`: use a long random value.
   - `CLIENT_ORIGIN`: origin of the browser client.

   Use `127.0.0.1` for bind addresses when only this machine should reach the services. The URLs must match the configured host ports. If the password contains URL-special characters, percent-encode it inside `DATABASE_URL`.

3. On a new machine, create the external PostgreSQL volume before the first start (skip this if the volume already exists):

   ```bash
   docker volume create orderflow_pgdata_v0
   ```

   The Compose PostgreSQL service uses `POSTGRES_DB` and preserves data in the external `orderflow_pgdata_v0` volume.

4. Start PostgreSQL and Redis:

   ```bash
   docker compose up -d --wait
   ```

   Docker Compose reads `backend/.env`, substitutes the configured credentials and ports into `docker-compose.yml`, and waits for both health checks. Compose fails fast if a required value is missing. Do not delete the PostgreSQL volume or reset the database.

5. Verify the database against the emitted contract:

   ```bash
   npm run db:verify
   ```

   Only run `npm run db:init` for a new, empty database. Use `npm run db:update` for non-destructive schema changes. Never reset the database when existing data should be preserved.

6. Start the development processes:

   ```bash
   npm run dev
   ```

   The API listens on the configured `PORT`, the WebSocket gateway on the configured `WS_PORT`, and the engine worker consumes `order_queue` from `REDIS_URL`.

## Development workflow

Run all three processes together:

```bash
npm run dev
```

Run individual processes:

```bash
npm run dev:api
npm run dev:engine
npm run dev:ws
```

`npm run dev` uses `tsx watch`, so no compile step is required during development.

## Compiled workflow

Build once, then run the compiled processes:

```bash
npm run build
npm run start
```

Or run them individually in separate terminals:

```bash
npm run start:api
npm run start:engine
npm run start:ws
```

The compiled entry points are:

- `dist/index.js` — API
- `dist/engine/index.js` — engine worker
- `dist/ws/index.js` — WebSocket gateway

## Available scripts

### Runtime

- `npm run dev` — run API, engine, and WebSocket in watch mode
- `npm run dev:api` / `dev:engine` / `dev:ws` — run one process in watch mode
- `npm run build` — compile TypeScript to `dist/`
- `npm run start` — run all compiled processes
- `npm run start:api` / `start:engine` / `start:ws` — run one compiled process
- `npm run typecheck` — run `tsc --noEmit`

### Tests

- `npm test` — run the Vitest suite once
- `npm run test:watch` — run Vitest in watch mode

The test runner is configured for Node and passes when no tests exist yet.

### Database and Prisma 8

- `npm run contract:emit` — regenerate `contract.json` and `contract.d.ts` after editing `contract.prisma`
- `npm run db:init` — initialize and sign a new, empty database
- `npm run db:update` — apply non-destructive schema updates to the database
- `npm run db:verify` — verify the live database schema and contract signature

## Docker Compose

Start infrastructure:

```bash
docker compose up -d --wait
```

Check status:

```bash
docker compose ps
```

View logs:

```bash
docker compose logs -f postgres redis
```

Stop containers without deleting data:

```bash
docker compose down
```

The PostgreSQL volume `orderflow_pgdata_v0` is external, so Compose does not own or remove it. Never remove that volume if you need to keep existing users, balances, orders, or trades.

### Environment substitution

`docker-compose.yml` contains no credentials or host ports. Compose loads `backend/.env` automatically and substitutes:

- `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`
- `POSTGRES_BIND_ADDRESS`, `POSTGRES_PORT`
- `REDIS_BIND_ADDRESS`, `REDIS_PORT`

`DATABASE_URL` and `REDIS_URL` are read by the Node processes and Prisma CLI. Keep them consistent with the values used by Compose.

For v1 and deployed environments, provide `DATABASE_URL`, `REDIS_URL`, `JWT_SECRET`, `PORT`, and `WS_PORT` through the deployment environment or a secret manager. Local `.env` files and this development Compose file are not production secret storage.
