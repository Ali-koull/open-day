# Backend Guide: Open Day Portal

Faculty of Sciences, University M’Hamed Bougara of Boumerdès (UMBB)

**Stack:** Node.js · Express.js · MongoDB (Mongoose) **Companion document:** Frontend Guide (React · Next.js · Tailwind CSS · JavaScript) **Source:** *Cahier des charges, preliminary version, to be validated by the Faculty*

## 1. What the backend must deliver

The backend is a REST API (JSON) that:

1. Serves **published** content to the public portal: Faculty, six departments, programs, careers, Open Day events, FAQ, news, resources.
2. Powers the **orientation helper** (questionnaire and suggestions) without storing personal data.
3. Receives optional visitor questions and anonymous visit statistics.
4. Secures the **admin area**: authentication, roles, content workflow, uploads, audit trail, user management.
5. Generates the **QR code** that points to the official portal URL.
6. Is safe to run, back up and restore (a deliverable of the project).

Base path: `/api/v1`. Format: JSON, UTF-8. All dates in ISO 8601 (UTC).

## 2. Actors and permissions

| Actor | Authentication | Scope |
| --- | --- | --- |
| Visitor | None | Read published content, submit questionnaire, contact form, anonymous page view. |
| Department Manager (`manager`) | Email and password | Create and edit content of **their own department** only. Cannot publish. Can submit for review. |
| Faculty Administrator (`admin`) | Email and password | Full access: all departments, publishing, users, settings, statistics, audit. |

**Permission matrix** (C = create, R = read, U = update, S = submit for review, P = publish or archive, D = hard delete)

| Resource | Visitor | Manager (own department) | Administrator |
| --- | --- | --- | --- |
| Faculty info | R (published) | R | R, U |
| Departments | R | R, U, S | C, R, U, S, P |
| Programs | R | C, R, U, S | C, R, U, S, P, D (drafts) |
| Careers | R | C, R, U, S | C, R, U, S, P, D (drafts) |
| Events | R | C, R, U, S | C, R, U, S, P, D (drafts) |
| Resources | R | C, R, U, S | C, R, U, S, P, D (drafts) |
| Media | none | C, R (own uploads) | C, R, U, D |
| FAQ | R | R | C, R, U, P, D |
| News | R | R | C, R, U, P, D |
| Questionnaire | R (active) | R | C, R, U, D |
| Messages | C (send) | R, U (status, own department) | R, U, D |
| Users | none | R (self) | C, R, U, deactivate |
| Statistics | none | none | R |
| Audit log | none | none | R |

Authorization is enforced **in the backend on every request** (role and department checks), never only in the UI.

## 3. Stack and packages

| Need | Package | Use |
| --- | --- | --- |
| Runtime and framework | Node.js (LTS), `express` | HTTP server and routing |
| Database | MongoDB, `mongoose` | Schemas, validation, indexes |
| Config | `dotenv` | Environment variables |
| Auth | `jsonwebtoken`, `bcrypt` | Access and refresh tokens, password hashing |
| Cookies | `cookie-parser` | httpOnly cookies |
| Validation | `zod` | Request body, query and params validation |
| Security headers | `helmet` | Secure HTTP headers |
| CORS | `cors` | Only the frontend origin |
| Rate limit | `express-rate-limit` | Login, contact, questionnaire, stats |
| NoSQL injection | `express-mongo-sanitize` | Strip `$` and `.` keys |
| HTML sanitizing | `sanitize-html` | Clean rich text from the admin |
| Uploads | `multer`, `sharp` | Receive files, resize and convert images to WebP |
| QR code | `qrcode` | PNG and SVG generation |
| Email | `nodemailer` | Password reset, optional notifications |
| Logging | `pino` or `winston`, `morgan` | Structured logs and request logs |
| API docs | `swagger-ui-express` | Interactive documentation at `/api/docs` |
| Process | `pm2` or Docker | Run and restart |
| Tests | `jest`, `supertest`, `mongodb-memory-server` | Unit and API tests |

## 4. Project structure

```
backend/
├─ src/
│  ├─ server.js                 # starts the HTTP server
│  ├─ app.js                    # express app, middleware, routes
│  ├─ config/    (env.js, db.js, cors.js)
│  ├─ models/    (User, RefreshToken, Faculty, Department, Program, Career,
│  │               Event, Resource, Media, Faq, News, Question, Message,
│  │               StatDaily, AuditLog)
│  ├─ routes/
│  │  ├─ public/ (faculty, departments, programs, careers, events, resources,
│  │  │           faqs, news, orientation, contact, stats, qr)
│  │  ├─ auth.routes.js
│  │  └─ admin/  (one file per admin resource)
│  ├─ controllers/              # read request, call service, send response
│  ├─ services/                 # business rules (workflow, scoring, stats, qr)
│  ├─ middleware/ (authenticate, authorize, scopeDepartment, validate,
│  │                rateLimiters, errorHandler, notFound, audit, upload)
│  ├─ validators/               # zod schemas
│  ├─ utils/ (ApiError, asyncHandler, localize, slugify, sanitize, pagination)
│  ├─ jobs/ (cleanupMessages.js)  # scheduled tasks
│  └─ seed/ (seedAdmin.js, seedDepartments.js, seedDemoContent.js)
├─ uploads/                     # image and document files (or object storage)
├─ tests/
├─ scripts/ (backup.sh, restore.sh)
├─ .env, .env.example
└─ package.json
```

**Layering rule:** route → middleware (auth, validation) → controller → service → model. Controllers stay thin; business rules live in services.

## 5. Environment variables

| Variable | Example | Use |
| --- | --- | --- |
| `NODE_ENV` | `production` | Mode |
| `PORT` | `5000` | Server port |
| `MONGODB_URI` | `mongodb://user:pass@host:27017/portail_jpo` | Database |
| `JWT_ACCESS_SECRET` | long random string | Sign access tokens |
| `JWT_REFRESH_SECRET` | another long random string | Sign refresh tokens |
| `ACCESS_TOKEN_TTL` | `15m` | Access token life |
| `REFRESH_TOKEN_TTL` | `7d` | Refresh token life |
| `CLIENT_URL` | `https://portal.example` | CORS origin and reset links |
| `PUBLIC_PORTAL_URL` | `https://portal.example` | URL encoded in the QR code |
| `FRONTEND_REVALIDATE_URL` | `https://portal.example/api/revalidate` | Cache refresh hook |
| `REVALIDATE_SECRET` | long random string | Shared secret with the frontend |
| `UPLOAD_DIR` | `./uploads` | File storage path |
| `MAX_UPLOAD_MB` | `5` | Upload limit |
| `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `MAIL_FROM` |  | Email sending |
| `COOKIE_DOMAIN` | `.portal.example` | Cookie scope |

`.env` is never committed. Provide `.env.example`.

## 6. API conventions

### 6.1 Response format

Success:

```json
{ "success": true, "data": { }, "meta": { "page": 1, "limit": 12, "total": 48, "totalPages": 4 } }
```

Error:

```json
{ "success": false, "error": { "code": "VALIDATION_ERROR", "message": "Invalid data", "details": [ { "field": "title.fr", "message": "Required" } ] } }
```

| HTTP | `code` | When |
| --- | --- | --- |
| 400 | `VALIDATION_ERROR` | Body, query or params invalid |
| 401 | `UNAUTHENTICATED` | Missing or expired token, wrong credentials |
| 403 | `FORBIDDEN` | Role or department not allowed |
| 404 | `NOT_FOUND` | Resource missing or not published (for public calls) |
| 409 | `CONFLICT` | Duplicate slug or email, invalid status transition |
| 413 | `FILE_TOO_LARGE` | Upload above limit |
| 415 | `UNSUPPORTED_MEDIA` | Wrong file type |
| 429 | `RATE_LIMITED` | Too many requests |
| 500 | `SERVER_ERROR` | Unexpected error (details never exposed) |

### 6.2 Pagination, sorting, filtering

- `page` (default 1), `limit` (default 12, max 50), `sort` (for example `-createdAt`, `order`).
- Filters are plain query params (for example `department`, `level`, `status`, `q`).
- `q` performs a text search on indexed fields.

### 6.3 Languages

All visitor-facing text fields are stored as an object `{ fr, ar, en }` (type **Localized**). French is required, others optional.

- **Public endpoints** read `?lang=fr|ar|en` (or the `Accept-Language` header) and return plain strings, falling back to French when a translation is missing.
- **Admin endpoints** always return the full localized object so editors can edit all languages.

### 6.4 Content status workflow

Content types with a `status`: Department, Program, Career, Event, Resource, FAQ, News.

| From | To | Who | Notes |
| --- | --- | --- | --- |
| `draft` | `pending_review` | Manager or admin | Submit for review |
| `pending_review` | `published` | Admin | Approve. Sets `publishedAt`, triggers cache revalidation |
| `pending_review` | `draft` | Admin | Reject, with a `comment` |
| `draft` | `published` | Admin | Direct publish |
| `published` | `draft` | Manager or admin | Editing a published item by a manager moves it back to `pending_review` |
| any | `archived` | Admin | Soft delete, hidden from public |
| `archived` | `draft` | Admin | Restore |

Public endpoints return **only** `published` items. Information about programs and orientation must be validated by the responsible person before publication, which this workflow guarantees.

### 6.5 Department scoping for managers

The `scopeDepartment` middleware reads `req.user.departmentId`. For a manager, list queries are filtered on that department, and create, update and status changes are rejected with 403 when the target belongs to another department. Faculty-wide items (no department) are read-only for managers.

## 7. Data model

All collections use Mongoose `timestamps` (`createdAt`, `updatedAt`). “L” means a Localized object `{ fr, ar, en }`. “ref” means an ObjectId reference.

### 7.1 User

| Field | Type | Rules |
| --- | --- | --- |
| `name` | String | required |
| `email` | String | required, unique, lowercase |
| `passwordHash` | String | bcrypt, never returned |
| `role` | String | `admin` or `manager` |
| `departmentId` | ref Department | required when role is `manager` |
| `active` | Boolean | default true |
| `failedLoginCount`, `lockUntil` | Number, Date | brute-force protection |
| `lastLoginAt` | Date |  |
| `passwordChangedAt` | Date | invalidates older tokens |
| `resetTokenHash`, `resetTokenExpires` | String, Date | password reset |

Indexes: `email` unique.

### 7.2 RefreshToken

`userId` (ref), `tokenHash`, `expiresAt` (TTL index), `revokedAt`, `userAgent`. One document per active session. Rotated on every refresh.

### 7.3 Faculty (single document)

| Field | Type |
| --- | --- |
| `name`, `presentation`, `deanMessage`, `slogan`, `studentLife` | L |
| `logo`, `heroImage`, `buildingImage` | ref Media |
| `infrastructures` | array of `{ title: L, description: L, image: ref Media }` |
| `contacts` | `{ phone, email, address: L }` |
| `access` | `{ directions: L, transport: L, parking: L, mapUrl }` |
| `socialLinks` | array of `{ platform, url }` |
| `publicUrl` | String |

### 7.4 Department (six documents)

| Field | Type | Rules |
| --- | --- | --- |
| `slug` | String | unique, URL-safe |
| `name`, `tagline`, `description`, `studyOrganization` | L | name required |
| `accentColor` | String | hex, for example `#1D4ED8` |
| `coverImage`, `cardImage` | ref Media |  |
| `domains`, `skills` | array of L |  |
| `activities` | array of `{ type: lab, project or club, title: L, description: L }` |  |
| `contacts` | `{ email, phone, location }` |  |
| `managerId` | ref User | content owner |
| `order` | Number | display order 1 to 6 |
| `status`, `publishedAt`, `review` |  | `review` = `{ submittedAt, reviewedBy, comment }` |

Indexes: `slug` unique, `order`.

### 7.5 Program (formation)

| Field | Type | Rules |
| --- | --- | --- |
| `slug` | String | unique |
| `title`, `objectives`, `accessConditions`, `outline`, `furtherStudies` | L | `outline` is sanitized rich text |
| `department` | ref Department | required |
| `level` | String | `licence`, `master` or `other` |
| `duration` | `{ value: Number, unit: semesters or years }` |  |
| `skills` | array of L |  |
| `accessConditionsUpdatedAt` | Date | shown to visitors |
| `officialSourceUrl` | String | link to the official source |
| `careers` | array of ref Career |  |
| `tags` | array of String | used by the orientation scoring |
| `status`, `publishedAt`, `review` |  |  |

Indexes: `slug` unique; `department + level + status`; text index on `title.fr`, `title.ar`, `title.en`.

### 7.6 Career (débouché)

`title`, `sector`, `description`, `furtherStudies` (all L), `departments` (array of ref), `status`, `publishedAt`.

### 7.7 Event

| Field | Type | Rules |
| --- | --- | --- |
| `title`, `description`, `location`, `stand` | L |  |
| `type` | String | `conference`, `presentation`, `visit`, `demonstration`, `other` |
| `date` | Date | day of the event |
| `startTime`, `endTime` | String | `HH:mm`, end after start |
| `department` | ref Department or null | null means faculty-wide |
| `featured` | Boolean | shown on the home page |
| `status`, `publishedAt` |  |  |

Indexes: `date + startTime`, `department`.

### 7.8 Resource

`title` (L), `type` (`pdf`, `video`, `link`, `gallery`), `file` (ref Media) or `url`, `department` (ref or null), `rights` (`{ holder, license, notes }`), `updatedDate`, `status`, `publishedAt`. A resource cannot be published without `rights` filled in.

### 7.9 Media

`filename`, `url`, `mime`, `size`, `width`, `height`, `alt` (L), `rights` (`{ holder, license }`), `uploadedBy` (ref User). Images are converted to WebP in three sizes (400, 800, 1600 px wide).

### 7.10 Faq

`question`, `answer` (L), `category` (`new_students`, `parents`, `orientation`, `practical`), `order`, `status`.

### 7.11 News

`slug` (unique), `title`, `summary`, `body` (L, sanitized HTML), `coverImage` (ref Media), `status`, `publishedAt`.

### 7.12 Question (orientation questionnaire)

| Field | Type |
| --- | --- |
| `text` | L |
| `type` | `single` or `multiple` |
| `options` | array of `{ _id, label: L, weights: [ { department: ref, tag: String, points: Number } ] }` |
| `order`, `active` | Number, Boolean |

A weight adds `points` to a department, and/or to every program that carries the given `tag`.

### 7.13 Message (optional visitor question)

`name` (optional), `email` (optional), `department` (ref, optional), `body` (required, 10 to 1000 chars), `status` (`new`, `read`, `answered`). TTL index deletes messages after 12 months. IP addresses are **not** stored.

### 7.14 StatDaily (aggregated statistics)

| Field | Type | Rules |
| --- | --- | --- |
| `date` | String | `YYYY-MM-DD` |
| `metric` | String | `pageview`, `orientation_completed`, `qr_scan`, `download` |
| `path` | String | normalized route, for example `/departments/department-1` |
| `locale` | String | `fr`, `ar`, `en` |
| `device` | String | `mobile`, `tablet`, `desktop` |
| `count` | Number | incremented with `$inc` and upsert |

Unique index: `date + metric + path + locale + device`. No user identifier, no IP, no cookie: counters only.

### 7.15 AuditLog

`userId`, `action` (`create`, `update`, `status_change`, `delete`, `login`, `logout`, `user_change`), `resource` (collection name), `resourceId`, `summary`, `createdAt`. Written by the `audit` middleware on every admin write. Kept 24 months.

### 7.16 Relations at a glance

- Department 1—N Program; Program N—N Career; Department N—N Career.
- Department 1—N Event, Resource, Message (all optional links).
- User (manager) N—1 Department.
- Media is referenced by Faculty, Department, Program, News, Resource.
- Question options point to Department and to Program tags.

## 8. Authentication and sessions

**How it works**

- Login with email and password. Passwords are hashed with bcrypt (cost 12). Minimum 10 characters.
- On success the API sets two `httpOnly`, `Secure`, `SameSite=Lax` cookies: `access_token` (JWT, 15 min) and `refresh_token` (7 days, path `/api/v1/auth`).
- The access token payload holds `sub` (user id), `role`, `departmentId`. Nothing else.
- Refresh tokens are **rotated**: each refresh issues a new one and revokes the old one. If a revoked token is reused, all sessions of that user are revoked.
- After 5 failed logins the account is locked for 15 minutes (`lockUntil`). The error message is always generic.
- Deactivated users (`active=false`) cannot log in and their sessions are revoked.
- Cross-site request protection: strict CORS (only `CLIENT_URL`, with credentials) plus `SameSite=Lax`, and every `POST`, `PUT`, `PATCH`, `DELETE` must send the header `X-Requested-With: portal`.
- Middleware: `authenticate` (verifies cookie, loads user) then `authorize("admin")` or `authorize("admin","manager")`, then `scopeDepartment` where needed.

| Method | Path | Access | Body | Behavior |
| --- | --- | --- | --- | --- |
| POST | `/auth/login` | public (rate limited) | `{ email, password }` | Sets cookies, returns `{ user: { id, name, role, departmentId } }` |
| POST | `/auth/refresh` | refresh cookie | none | Rotates tokens |
| POST | `/auth/logout` | logged in | none | Revokes refresh token, clears cookies |
| GET | `/auth/me` | logged in | none | Current user |
| PATCH | `/auth/me/password` | logged in | `{ currentPassword, newPassword }` | Changes password, revokes other sessions |
| POST | `/auth/forgot-password` | public (rate limited) | `{ email }` | Always answers 200. Sends reset link valid 1 hour if the account exists |
| POST | `/auth/reset-password` | public | `{ token, newPassword }` | Sets new password, revokes sessions |

## 9. Public endpoints (no login)

Only `published` data is returned. All accept `?lang=fr|ar|en`. Responses are cacheable (`Cache-Control: public, max-age=60`) except `POST` calls.

| Method | Path | Query or body | Returns |
| --- | --- | --- | --- |
| GET | `/health` | none | `{ status: "ok", db: "up" }` |
| GET | `/faculty` | none | Faculty info: name, presentation, dean’s message, slogan, images, infrastructures, contacts, access, social links |
| GET | `/departments` | none | The six departments sorted by `order`: `slug, name, tagline, accentColor, cardImage` |
| GET | `/departments/:slug` | none | Full department page data, including its published programs summary, domains, skills, activities, contacts |
| GET | `/programs` | `department` (slug), `level`, `q`, `page`, `limit`, `sort` | Paginated program cards |
| GET | `/programs/:slug` | none | Full program sheet with careers and department summary |
| GET | `/programs/compare` | `slugs` (2 to 3, comma separated) | Comparable fields side by side. 400 if fewer than 2 or more than 3 |
| GET | `/careers` | `department` (slug) | Careers list |
| GET | `/events` | `department`, `day` (`YYYY-MM-DD`), `featured` | Events sorted by date and start time |
| GET | `/events/:id` | none | One event |
| GET | `/resources` | `department`, `type` | Documents, videos, links, galleries |
| GET | `/faqs` | `category` | FAQ sorted by `order` |
| GET | `/news` | `limit`, `page` | Paginated news, newest first |
| GET | `/news/:slug` | none | One news item with body |
| GET | `/orientation/questionnaire` | none | Active questions and options (weights are **not** exposed) |
| POST | `/orientation/submit` | `{ answers: [ { questionId, optionIds: [] } ] }` | Ranked suggestions (see section 11). Nothing about the visitor is stored |
| POST | `/contact` | `{ name?, email?, departmentId?, message, website }` | 201. `website` is a honeypot: if filled, answer 201 and discard |
| POST | `/stats/pageview` | `{ path, locale, device }` | 204. Increments an anonymous daily counter |
| GET | `/qr` | `format` (`png` or `svg`), `size` | QR image of `PUBLIC_PORTAL_URL`. Counts a `qr_scan` metric when `?src=qr` is present |

**Example: `GET /departments?lang=fr`**

```json
{
  "success": true,
  "data": [
    {
      "id": "66f1...",
      "slug": "department-1",
      "name": "Département 1",
      "tagline": "Découvrez le domaine",
      "accentColor": "#1D4ED8",
      "cardImage": { "url": "/uploads/dept1-800.webp", "alt": "Laboratoire" }
    }
  ]
}
```

**Example: `POST /orientation/submit`**

```json
// request
{ "answers": [ { "questionId": "q1", "optionIds": ["q1-a"] }, { "questionId": "q2", "optionIds": ["q2-b", "q2-c"] } ] }

// response
{
  "success": true,
  "data": {
    "departments": [ { "slug": "department-3", "name": "...", "score": 82 } ],
    "programs": [ { "slug": "...", "title": "...", "department": "department-3", "score": 74 } ],
    "disclaimer": "These suggestions are informative and do not replace the official orientation and assignment rules."
  }
}
```

**Rate limits:** `/contact` 5 per hour per IP; `/orientation/submit` 30 per hour per IP; `/stats/pageview` 300 per minute per IP; other public reads 200 per minute per IP.

## 10. Admin endpoints (login required)

Prefix `/admin`. Every call goes through `authenticate`, `authorize`, `scopeDepartment`, `validate` and `audit`.

### 10.1 Standard CRUD pattern

Used by: departments, programs, careers, events, resources, faqs, news.

| Method | Path | Access | Description |
| --- | --- | --- | --- |
| GET | `/admin/{resource}` | admin, manager (scoped) | List with `page`, `limit`, `sort`, `q`, `status`, `department` |
| GET | `/admin/{resource}/:id` | admin, manager (scoped) | One item, all languages, any status |
| POST | `/admin/{resource}` | admin, manager (scoped) | Create. New items start as `draft`. Manager items are forced to their department |
| PUT | `/admin/{resource}/:id` | admin, manager (scoped) | Update. If a manager edits a `published` item, status becomes `pending_review` |
| PATCH | `/admin/{resource}/:id/status` | see workflow | Body `{ status, comment? }`. Invalid transitions return 409 |
| DELETE | `/admin/{resource}/:id` | admin | Hard delete, only if `draft`. Otherwise archive instead |

### 10.2 Resource specifics

| Resource path | Who can write | Required fields | Extra rules |
| --- | --- | --- | --- |
| `/admin/departments` | admin (all), manager (own, no create) | `name.fr`, `slug`, `accentColor`, `order` | Exactly six departments expected; `slug` unique; manager cannot change `slug`, `order`, `managerId` |
| `/admin/programs` | admin, manager (own) | `title.fr`, `slug`, `department`, `level` | Cannot publish without `accessConditions.fr`, `accessConditionsUpdatedAt` and `officialSourceUrl` |
| `/admin/careers` | admin, manager (own) | `title.fr`, `sector.fr` | `departments` must include the manager’s department |
| `/admin/events` | admin, manager (own) | `title.fr`, `type`, `date`, `startTime`, `endTime`, `location.fr` | `endTime` after `startTime`; `department` null only for admin |
| `/admin/resources` | admin, manager (own) | `title.fr`, `type`, `file` or `url`, `rights` | Cannot publish without `rights.holder` |
| `/admin/faqs` | admin | `question.fr`, `answer.fr`, `category` | `PATCH /admin/faqs/reorder` body `{ ids: [] }` |
| `/admin/news` | admin | `title.fr`, `slug`, `summary.fr`, `body.fr` | Body sanitized with `sanitize-html` |

### 10.3 Other admin endpoints

| Method | Path | Access | Body or query | Description |
| --- | --- | --- | --- | --- |
| GET | `/admin/faculty` | admin, manager | none | Full Faculty document |
| PUT | `/admin/faculty` | admin | Faculty fields | Update, triggers revalidation of `faculty` tag |
| GET | `/admin/media` | admin, manager | `page`, `limit`, `q` | Library (manager sees own uploads) |
| POST | `/admin/media` | admin, manager | multipart: `file`, `alt[fr]`, `alt[ar]`, `alt[en]`, `rights[holder]` | Uploads and processes an image (section 12) |
| PUT | `/admin/media/:id` | admin, owner | alt, rights | Update metadata |
| DELETE | `/admin/media/:id` | admin | none | Refused with 409 if the file is still referenced |
| POST | `/admin/files` | admin, manager | multipart: `file` (PDF) | Uploads a document, returns a Media record |
| GET | `/admin/orientation/questions` | admin | none | All questions with weights |
| POST | `/admin/orientation/questions` | admin | question object | Create |
| PUT | `/admin/orientation/questions/:id` | admin | question object | Update |
| PATCH | `/admin/orientation/questions/reorder` | admin | `{ ids: [] }` | Reorder |
| DELETE | `/admin/orientation/questions/:id` | admin | none | Delete |
| GET | `/admin/messages` | admin, manager (own dept) | `status`, `department`, `page` | List visitor questions |
| PATCH | `/admin/messages/:id` | admin, manager (own dept) | `{ status }` | Mark read or answered |
| DELETE | `/admin/messages/:id` | admin | none | Delete |
| GET | `/admin/users` | admin | `role`, `q`, `page` | List users |
| POST | `/admin/users` | admin | `{ name, email, role, departmentId?, password? }` | Create. If no password, sends an invitation email with a reset link |
| PUT | `/admin/users/:id` | admin | `{ name, role, departmentId }` | Update. Cannot remove the last active admin |
| PATCH | `/admin/users/:id/status` | admin | `{ active }` | Activate or deactivate, revokes sessions |
| POST | `/admin/users/:id/reset-password` | admin | none | Sends reset email |
| GET | `/admin/stats/overview` | admin | `from`, `to` | Totals: visits, orientation completions, QR scans, downloads |
| GET | `/admin/stats/timeseries` | admin | `metric`, `from`, `to`, `interval` | Counts per day |
| GET | `/admin/stats/pages` | admin | `from`, `to`, `limit` | Top paths |
| GET | `/admin/stats/breakdown` | admin | `by` (`device`, `locale`, `department`), `from`, `to` | Split of visits |
| GET | `/admin/stats/export` | admin | `from`, `to` | CSV file |
| GET | `/admin/audit-logs` | admin | `userId`, `resource`, `action`, `from`, `to`, `page` | Audit trail |
| GET | `/admin/dashboard` | admin, manager | none | Counts of items per status, pending reviews, new messages |
| GET | `/admin/qr` | admin | `format`, `size` | QR image for download |

## 11. Orientation suggestions (scoring logic)

The helper is **informative only**. It never claims eligibility or assignment.

1. The client sends `answers`. The service loads the active questions with weights.
2. Each answer is checked: the question exists, is active, the options belong to it, and a `single` question has exactly one option.
3. For each selected option, for each weight:
   - if `department` is set, add `points` to that department’s score;
   - if `tag` is set, add `points` to every published program whose `tags` contain it (and to its department at half value).
4. Scores are normalized to 0–100 (score divided by the highest score, times 100).
5. Return the top 3 departments and the top 6 programs, sorted by score, only `published` items, plus the fixed `disclaimer`.
6. Increment the anonymous counter `orientation_completed`. **Nothing from the answers is stored.**

If all scores are zero (everything skipped), return the six departments in default order with score 0 and a message inviting the visitor to browse.

## 12. Uploads and media

- Accepted images: `jpg`, `png`, `webp`. Documents: `pdf`. Limit: `MAX_UPLOAD_MB` (default 5 MB). Wrong type returns 415, too large returns 413.
- The real type is checked from the file content (magic bytes), not only the extension or `Content-Type`.
- File names are replaced by random ids. Original names are never used on disk.
- Images are processed with `sharp`: auto-rotate, strip metadata (EXIF), convert to WebP, generate widths 400, 800, 1600.
- Files are served from `/uploads` with long cache headers. PDFs are served with `Content-Disposition` set so they download safely.
- `alt` text is required for images before they can be used in a published item.
- A media item cannot be deleted while it is referenced by another document.
- For production, prefer object storage (S3-compatible) or a persistent volume that is part of the backup.

## 13. Statistics and privacy

- The frontend calls `POST /stats/pageview` with `{ path, locale, device }`. The backend normalizes the path (removes ids and query strings), validates it against an allow-list of known route patterns, and runs `updateOne` with `$inc` and `upsert` on `StatDaily`.
- **Never stored:** IP address, user agent, cookies, session ids, search text, questionnaire answers.
- Downloads are counted when a resource file is requested through `/uploads/...?dl=1` or via a dedicated redirect.
- Dashboards read only aggregated counters. Minimum granularity is one day.
- Messages are deleted automatically after 12 months (TTL index). A monthly job also removes expired reset tokens and revoked refresh tokens.

## 14. QR code

- `GET /qr?format=png&size=512` generates the QR of `PUBLIC_PORTAL_URL` with the `qrcode` package, error correction level `M`, 4-module quiet zone.
- The encoded URL is `PUBLIC_PORTAL_URL/?src=qr`. The frontend sends that `src` on the first page view, which lets the backend count `qr_scan`.
- The admin screen `/admin/qr` shows a preview and downloads PNG (print) and SVG (posters).
- **Delivery rule:** the QR must be generated from the final production URL. Test it with two real phones before printing.

## 15. Cache refresh hook (backend to frontend)

After publishing, archiving or editing published content, the service calls `POST FRONTEND_REVALIDATE_URL` with header `x-revalidate-secret` and body `{ tag }`.

| Content changed | Tag sent |
| --- | --- |
| Faculty | `faculty` |
| Department | `departments` |
| Program | `programs`, `departments` |
| Career | `careers`, `programs` |
| Event | `events` |
| Resource | `resources` |
| FAQ | `faqs` |
| News | `news` |

A failed hook never blocks the admin action: log a warning and rely on the frontend’s time-based revalidation (5 minutes).

## 16. Security checklist

| Area | Measures |
| --- | --- |
| Transport | HTTPS only, HSTS, secure cookies |
| Headers | `helmet` defaults, strict `Content-Security-Policy` for API responses |
| Authentication | bcrypt, short access token, rotated refresh token, lockout, generic errors |
| Authorization | Role and department checks in middleware and in services (never trust the client) |
| Input | `zod` validation on body, query and params; reject unknown fields; max body size 1 MB (JSON) |
| Injection | `express-mongo-sanitize`, no string-built queries, whitelist sortable fields |
| XSS | `sanitize-html` on all rich text, allow-list of tags (`p`, `h2`, `h3`, `ul`, `ol`, `li`, `a`, `strong`, `em`, `img`, `br`) |
| Abuse | Rate limiters on login, forgot-password, contact, orientation, stats; honeypot on contact |
| Uploads | Type sniffing, size limit, random names, image re-encoding |
| CORS | Only `CLIENT_URL`, credentials allowed, no wildcard |
| Secrets | Only in environment variables, rotated if leaked |
| Dependencies | `npm audit` in CI, lockfile committed, regular updates |
| Errors | No stack traces to clients, generic 500 message |
| Accounts | Least privilege, at least two active admins, no shared accounts |
| Data | Collect the minimum, no IP storage, TTL on messages |
| Database | MongoDB authentication on, bound to private network, dedicated app user with read/write on one database only |

Basic security tests required for acceptance: login brute-force blocked, manager cannot read or write another department, public endpoints never return drafts, NoSQL injection payloads rejected, oversized and wrong-type uploads rejected.

## 17. Logging, monitoring, scheduled jobs

- `morgan` for access logs, `pino` for application logs (JSON, with request id). Never log passwords, tokens or message bodies.
- `GET /health` for uptime checks (also verifies the database connection).
- Scheduled jobs (`node-cron`): daily cleanup of expired tokens; monthly cleanup of old audit logs and messages (backup of TTL).
- Alert (email or chat) when the health check fails twice in a row, especially around the Open Day.

## 18. Backup and restore (required deliverable)

| Item | Procedure |
| --- | --- |
| What to back up | MongoDB database, `uploads/` folder, `.env` (stored securely, not with the code) |
| Frequency | Daily automatic backup; extra backup right before the Open Day and before every release |
| Backup command | `mongodump --uri="$MONGODB_URI" --gzip --archive=backup-YYYYMMDD.gz` and archive `uploads/` as `.tar.gz` |
| Retention | 7 daily, 4 weekly, 3 monthly copies, stored off the server |
| Restore command | `mongorestore --uri="$MONGODB_URI" --gzip --archive=backup-YYYYMMDD.gz --drop`, then extract `uploads/` |
| Test | A restore test on a clean machine **before acceptance** and after each major change; result recorded in the test report |
| Incident plan | If the server fails: start a fresh server, restore the last backup, point the domain, run `/health`, check the home page and QR code |

Provide `scripts/backup.sh` and `scripts/restore.sh`, and document them in the administration guide.

## 19. First run and seed data

1. Create `.env` from `.env.example`.
2. `npm run seed:admin` creates the first administrator (email and one-time password printed once, must be changed at first login).
3. `npm run seed:departments` creates the six departments as “Department 1” to “Department 6” with slugs `department-1` … `department-6`, distinct accent colors and status `draft`. The official names from the Faculty replace them.
4. `npm run seed:demo` (development only) adds sample programs, events, FAQ and one sample questionnaire.
5. Create one manager account per department and assign `departmentId`.

## 20. Testing

| Type | Tools | What to cover |
| --- | --- | --- |
| Unit | Jest | Scoring service, status transitions, localization fallback, slug and sanitize helpers |
| API | Supertest + mongodb-memory-server | Every endpoint: success, validation error, 401, 403, 404, 409 |
| Security | Jest/Supertest | Role and department isolation, drafts hidden, injection payloads, rate limits, upload rejection |
| Backup | Manual scripted | Dump, restore on clean machine, compare counts |
| Load | k6 or autocannon | Home page endpoints (`/faculty`, `/departments`, `/events`) under peak Open Day traffic; target p95 under 300 ms |

## 21. Deployment

- One Linux server or container host with Node.js LTS, MongoDB (or Atlas), a reverse proxy (Nginx) and HTTPS (Let’s Encrypt).
- The API runs under `pm2` or Docker with automatic restart.
- Separate environments: development, staging (for the Faculty to validate), production.
- Gzip or Brotli compression at the proxy; static `/uploads` served by Nginx with cache headers.
- Before the Open Day: freeze content changes 24 hours before, warm the cache, run the full checklist, take a backup.

## 22. Development order

| Phase | Work | Done when |
| --- | --- | --- |
| 1. Foundation | Express app, config, error handling, MongoDB connection, logging, validation helpers | `/health` works, errors are uniform |
| 2. Users and auth | User model, login, refresh, logout, reset, roles, lockout | Admin can sign in; protected route returns 401 and 403 correctly |
| 3. Core content | Faculty, Department, Program, Career models and public and admin endpoints, workflow, scoping | Six departments with programs visible through the public API |
| 4. Events and extras | Event, Resource, FAQ, News, Media uploads | Open Day program and documents available |
| 5. Orientation | Question model, admin editor endpoints, scoring service, public endpoints | Suggestions returned with disclaimer |
| 6. Contact and stats | Message, StatDaily, pageview, dashboards, CSV export | Anonymous counters visible in admin |
| 7. QR, audit, hooks | QR endpoint, audit log, revalidation hook | QR scans correctly; frontend refreshes after publish |
| 8. Hardening | Rate limits, security tests, load test, backup and restore test, Swagger docs | Security and restore checks pass |
| 9. Delivery | Seed official content, production config, documentation, handover | Faculty signs the acceptance report |

## 23. Acceptance checklist (backend side)

- Public API returns the six departments with name, tagline, image and accent color.
- Only validated (`published`) content is exposed.
- Programs, careers, events, resources, FAQ and news are served in French and Arabic (English if enabled).
- Managers edit only their department; administrators manage everything and publish.
- Authentication, roles, lockout and password reset work.
- Uploads are validated and processed; files and links work.
- Statistics are anonymous and aggregated.
- QR endpoint produces a working code for the production URL.
- Backup and restore procedure executed successfully and documented.
- Basic security tests pass; technical documentation and administration guide delivered.

## 24. Assumptions and open points

- Official department names, program lists, access conditions and the first user accounts must come from the Faculty.
- The specification does not define the number of Open Day days, the languages that will actually be filled in, or whether the contact form is kept (“si retenu”). The API supports all of them; unused features can simply be hidden.
- Email sending (password reset, invitations) needs an SMTP account from the university.
- A user may be both a department manager and an administrator in practice; the model uses one role per user, so create separate accounts if needed.
- The specification’s section numbering skips chapters 7, 11 and 14 (and “Organisation et responsabilités” is empty). Confirm with the Faculty whether any requirement is missing.
