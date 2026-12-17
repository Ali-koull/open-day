# Portail JPO — API

REST API for the UMBB Faculty of Sciences Open Day portal: public published content, an orientation helper, anonymous statistics, contact messages, a secured back-office, role workflows, media uploads, audit trail and QR code generation.

## Stack

- Node.js 20+ / Express 4
- MongoDB + Mongoose
- JWT access token (15 min) in an HttpOnly cookie `access_token` + rotating refresh token (7 days)
- Zod validation, Helmet, CORS allow-list, rate limiting, NoSQL-injection sanitization
- Multer + Sharp uploads (JPEG/PNG/WebP + PDF), sanitize-html for rich text
- Jest + Supertest + mongodb-memory-server tests
- Swagger UI at `/api/docs`, OpenAPI JSON at `/api/docs.json`

## Getting started

```bash
cp .env.example .env
# edit .env — set MONGODB_URI and strong JWT secrets
npm install
npm run seed:admin          # prints a one-time random password if ADMIN_PASSWORD is empty
npm run seed:departments    # six generic departments (draft)
npm run seed:demo           # optional demo content (never in production)
npm run dev
```

API: `http://localhost:4000/api/v1` — Health: `/api/v1/health` — Docs: `/api/docs`.

Every `POST`, `PUT`, `PATCH` and `DELETE` request must include `X-Requested-With: portal`. Authentication uses the `access_token` HttpOnly cookie (or `Authorization: Bearer <token>`).

## Roles

| Capability | Visitor | Manager | Administrator |
| --- | --- | --- | --- |
| Read published content | yes | yes | yes |
| Read draft content | no | own department | all |
| Create / edit content | no | own department | all |
| Submit for review | no | yes | yes |
| Publish / archive / delete | no | no | yes |
| Manage users, messages, statistics, audit | no | no | yes |

Status workflow: `draft → pending_review → published → archived`. A manager editing published content automatically sends it back to `pending_review`.

## Main endpoints

Public (base `/api/v1`):

- `GET /faculty`
- `GET /departments`, `GET /departments/:slug`
- `GET /programs`, `GET /programs/compare?slugs=a,b`, `GET /programs/:slug`
- `GET /careers`, `GET /careers/:slug`
- `GET /events`, `GET /events/:id`
- `GET /resources`, `GET /resources/:slug`
- `GET /faqs`, `GET /faqs/:slug`
- `GET /news`, `GET /news/:slug`
- `GET /orientation/questionnaire`, `POST /orientation/submit`
- `POST /contact` (rate limited, honeypot, deleted after 12 months)
- `POST /stats/pageview` (`204`), `GET /qr?format=png|svg&size=512`
- `GET /health`

All public content endpoints accept `?lang=fr|ar|en`; only `published` records are returned. GET responses are cacheable for 60 seconds. `/qr` encodes `PUBLIC_PORTAL_URL/?src=qr`, and `/qr?src=qr` also counts a `qr_scan`.

Authentication (`/api/v1/auth`): `POST login`, `POST refresh`, `POST logout`, `GET me`, `PATCH me`, `PATCH me/password`, `POST forgot-password`, `POST reset-password`. Login and refresh set HttpOnly cookies and never return tokens in JSON.

Administration (`/api/v1/admin`, cookie/JWT required):

- `GET dashboard`; `GET|PUT faculty`
- CRUD + `PATCH /:id/status` for `departments`, `programs`, `careers`, `events`, `resources`, `faqs`, `news`
- `PATCH faqs/reorder`
- CRUD + `PATCH orientation/questions/reorder` for `orientation/questions` (admin only)
- `GET|POST media`, `POST files`, `PUT|DELETE media/:id`
- `GET messages`, `GET messages/:id`, `PATCH|DELETE messages/:id`
- `GET|POST users`, `GET|PUT users/:id`, `PATCH users/:id/status`, `POST users/:id/reset-password` (admin only)
- `GET stats/overview`, `stats/timeseries`, `stats/pages`, `stats/breakdown`, `stats/export` (admin only)
- `GET audit-logs`, `GET qr` (admin only)

## Publication requirements

- Program: `accessConditions.fr`, `accessConditionsUpdatedAt`, `officialSourceUrl`
- Resource: `rights.holder`
- News: `body.fr`
- FAQ: `answer.fr`
- Missing requirements return `409 PUBLISH_REQUIREMENTS`.

## Security and privacy

- HttpOnly, SameSite cookies; secure cookies in production; short-lived JWT.
- Refresh token rotation with reuse detection; refresh/logout revocation.
- Progressive login lockout (5 failures → 15 min) plus rate limiting.
- Managers are scoped to their own department server-side; they cannot publish.
- Mass-assignment protection (status/review/audit fields stripped), Zod validation, `express-mongo-sanitize`, Helmet, CORS allow-list.
- Rich text sanitized; uploads validated by MIME type and Sharp parsing; media deletion blocked when referenced.
- Contact messages pre-moderated, no IP stored, TTL 12 months. Statistics are aggregate-only (no cookies, no fingerprinting). Audit logs are retained 24 months.

## Statistics

Anonymous aggregates: page views, top pages, locales (`fr/ar/en`), devices, QR scans, contact submissions and orientation completions. Only allow-listed public paths are recorded; unknown paths are ignored. CSV export available.

## Backup and restore

Requires MongoDB Database Tools (`mongodump`/`mongorestore`).

```bash
./scripts/backup.sh                 # database archive + uploads tarball in ./backups
./scripts/restore.sh backups/<timestamp>
```

Windows PowerShell equivalents: `scripts/backup.ps1`, `scripts/restore.ps1`.

## Tests

```bash
npm test
```

The suite (33 tests) starts an in-memory MongoDB and exercises authentication, RBAC/scoping, workflow/publish requirements, public content, orientation, contact, statistics, QR, media validation, audit and session rotation.

## Production notes

- Set `NODE_ENV=production`, strong secrets, `COOKIE_DOMAIN`, HTTPS and a reverse proxy.
- Serve `/uploads` with cache headers or an object store; configure `UPLOAD_DIR` outside the code directory and include it in backups.
- Run `npm run seed:admin` once, sign in, change the password immediately, then replace demo/generic content.
- The built-in scheduler removes expired tokens daily and applies the 24-month audit/statistics and 12-month message retention monthly; `npm run job:cleanup` performs an immediate cleanup.
- Docker: `docker compose up -d --build`.
