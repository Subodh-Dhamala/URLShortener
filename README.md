# URL Shortener

A full-stack URL shortener built with Next.js, Express, TSOA, TypeORM, PostgreSQL, and Upstash Redis. Visitors can create short links without an account; registered users can save links to their accounts and manage them from a dashboard.

## Interview overview

> This project separates the user interface, HTTP/API layer, business logic, and persistence. The Next.js client calls an Express API generated from TSOA controller definitions. The backend validates and stores links in PostgreSQL through TypeORM, and uses Redis to speed up redirects. Authentication is optional for link creation and required for account-specific features.

### Architecture

```text
Browser
  |
  | Next.js pages / Axios API client
  v
Express + TSOA
  |
  | Controllers -> Services
  |                  |        \
  |                  |         \ cache reads/writes
  |                  v          v
  |             TypeORM      Upstash Redis
  |                  |
  |                  v
  |              PostgreSQL
  |
  +-- generated routes and OpenAPI specification
```

### Main components

| Component | Responsibility |
|---|---|
| `client` | Next.js App Router UI, form validation, QR code display, dashboard, stats pages, and auth state |
| `server/src/controllers` | HTTP endpoints, request handling, response codes, and authentication requirements |
| `server/src/services` | URL shortening/redirect logic and authentication business logic |
| `server/src/entities` | TypeORM models for users, URLs, and refresh tokens |
| `server/src/lib/database.ts` | PostgreSQL DataSource, entity registration, and migration registration |
| `server/src/lib/redis.ts` | Upstash Redis client |
| `server/src/migrations` | Versioned database schema changes |
| `server/src/routes/routes.ts` | TSOA-generated Express route handlers; regenerate with the server scripts rather than editing by hand |
| `server/public/swagger.json` | Generated OpenAPI description |

## Important request flows

### Create a short URL

1. The home page sends `POST /shorten` through the Axios client.
2. The endpoint accepts an optional JWT. If valid, the new link is associated with that user; otherwise it is created as an anonymous link.
3. `UrlService` validates the URL and optional expiry. It accepts a custom code or generates a random seven-character code and checks that it is unused.
4. TypeORM saves the URL to PostgreSQL. The API returns the short code and a complete URL based on the backend's `BASE_URL`.
5. The service writes the mapping to Redis with a TTL. The database record is the persistent link record; Redis is used by the redirect path as a cache.

### Redirect and count clicks

1. A browser requests `GET /:code` on the backend host.
2. The service checks Redis for `url:<code>`. On a cache hit, it increments the PostgreSQL click count and returns the original URL.
3. On a cache miss, it reads the URL from PostgreSQL, checks its expiry, writes it to Redis, increments clicks, and returns the original URL.
4. The controller responds with a redirect to the original URL. Expired and unknown codes are redirected to frontend pages.

### Authentication

- Registration hashes passwords with bcrypt and creates an access JWT plus a random refresh token.
- Access JWTs expire after 15 minutes. Refresh tokens are stored in PostgreSQL with a 30-day expiry and are rotated when refreshed.
- The client `AuthContext` keeps the tokens in local storage, validates the access token with `/auth/me`, and attempts a refresh when needed.
- Shortening accepts optional authentication; the user's links endpoint requires a valid JWT.

## Data model

- **`users`**: UUID, username, email, password hash, and creation time.
- **`urls`**: UUID, unique short code, original URL, click count, optional user ID, creation time, and optional expiry.
- **`refresh_token`**: UUID, unique refresh token, expiry, creation time, and a user relation that cascades on user deletion.

PostgreSQL is configured with `synchronize: false`; schema changes are applied through TypeORM migrations rather than automatic schema synchronization. The current migrations create the URL/user tables and the refresh-token table.

## API

| Method | Endpoint | Authentication | Purpose |
|---|---|---|---|
| `POST` | `/shorten` | Optional | Create a short link; accepts `originalUrl`, optional `customCode`, and optional `expiresAt` |
| `GET` | `/:code` | None | Redirect to the original URL |
| `GET` | `/:code/stats` | None | Return link details and click count |
| `POST` | `/auth/register` | None | Create an account |
| `POST` | `/auth/login` | None | Log in and issue tokens |
| `GET` | `/auth/me` | Required | Return the authenticated user's identity |
| `POST` | `/auth/refresh` | Refresh token in body | Rotate the refresh token and issue a new access token |
| `POST` | `/auth/logout` | Refresh token in body | Delete the refresh token |
| `GET` | `/urls/my-links` | Required | List the authenticated user's links |

TSOA decorators on controllers are the source for the generated route handlers and OpenAPI file. Run `pnpm run routes` from `server` after changing controller definitions.

## Run locally

Use separate terminals for the backend and frontend. Install dependencies in each package directory.

### Backend

Create `server/.env`:

```dotenv
DATABASE_URL=your-postgresql-connection-string
UPSTASH_REDIS_REST_URL=your-upstash-rest-url
UPSTASH_REDIS_REST_TOKEN=your-upstash-token
JWT_SECRET=use-a-long-random-secret
BASE_URL=http://localhost:4500
FRONTEND_URL=http://localhost:3000
```

Then run:

```bash
cd server
pnpm install
pnpm run migration:run
pnpm run dev
```

The API listens on port `4500` by default. `BASE_URL` must be the backend's public origin because generated short links point to the backend redirect route.

### Frontend

Optionally create `client/.env.local`:

```dotenv
NEXT_PUBLIC_API_URL=http://localhost:4500
```

Then run:

```bash
cd client
pnpm install
pnpm run dev
```

In development, the API client defaults to `http://localhost:4500` if `NEXT_PUBLIC_API_URL` is unset. If pnpm blocks a dependency's install script, review its approval prompt and approve only dependencies you trust.

## Interview discussion: trade-offs and next steps

- **Cache availability:** Redis calls are currently awaited in the shorten and redirect flows. A Redis network failure can make a request fail even when PostgreSQL has the link, and a failed cache write can happen after the database save. A production hardening step is to treat cache operations as best-effort, log failures, and fall back to PostgreSQL.
- **Click-count writes:** Each redirect increments the database counter. This is straightforward and accurate for a small app, but can become a write bottleneck; a queue or batched counter could reduce database load at higher traffic.
- **Short-code collisions:** Codes are checked before insert, and the database has a unique index. Concurrent requests can still race between checking and inserting, so production code should handle unique-constraint conflicts and retry.
- **Token storage:** The browser currently stores access and refresh tokens in local storage, and refresh tokens are stored as plaintext in PostgreSQL. A stronger design would use secure, HttpOnly cookies and store a hash of each refresh token, with reuse detection.
- **Abuse prevention:** A public shortening endpoint should eventually add rate limits, input/domain policy, and monitoring to reduce spam and malicious-link abuse.

## Deployment shape

The project is set up around a Next.js frontend, an Express backend, PostgreSQL, and Upstash Redis. Configure production environment variables for the deployed services: `NEXT_PUBLIC_API_URL` for the frontend, and `DATABASE_URL`, Redis credentials, `JWT_SECRET`, `BASE_URL`, and `FRONTEND_URL` for the backend.
