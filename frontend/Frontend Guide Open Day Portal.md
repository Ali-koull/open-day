# Frontend Guide: Open Day Portal

Faculty of Sciences, University M’Hamed Bougara of Boumerdès (UMBB)

**Stack:** React · Next.js · Tailwind CSS · JavaScript **Companion document:** Backend Guide (Node.js · Express.js · MongoDB) **Source:** *Cahier des charges, preliminary version, to be validated by the Faculty*

## 1. What the frontend must deliver

The frontend is one Next.js application with two surfaces:

1. **Public portal**: an attractive, fast, mobile-first website for new baccalaureate holders, parents and teachers. It presents the Faculty, the six departments, the programs, the careers, the Open Day program and practical information.
2. **Admin area** (`/admin`): a secured back-office where authorized people create, edit, publish and archive content.

The heart of the project is the **home page**: the Faculty building sits in the center, and six illustrated department cards are arranged around it and visually connected to it.

The frontend never talks to the database. It only calls the REST API described in the Backend Guide (base path `/api/v1`).

## 2. Actors

| Actor | Who they are | What they do in the frontend | Login needed |
| --- | --- | --- | --- |
| Visitor | Future student, parent, teacher | Browse the home page, departments, programs and careers. Compare programs. Take the orientation questionnaire. Read the Open Day program and FAQ. Download documents. Scan the QR code. Send an optional question. | No |
| Department Manager | Person in charge of one department’s content | Edit **only their own department** and its programs, careers, events and resources. Submit changes for review. Read messages for their department. | Yes |
| Faculty Administrator | Faculty-level owner of the portal | Everything a manager can do for all departments, plus: publish content, manage users and roles, edit Faculty information, manage FAQ, news, questionnaire, settings, statistics and the QR code. | Yes |

Rule: **least privilege**. The UI hides what a role cannot do, but the backend is always the real gatekeeper.

## 3. Stack and libraries

| Need | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js (App Router), JavaScript | Use `jsconfig.json` with the `@/` alias. No TypeScript. |
| UI | React function components and hooks |  |
| Styling | Tailwind CSS | Use **logical utilities** (`ms-`, `me-`, `ps-`, `pe-`, `text-start`) so Arabic RTL works for free. |
| Languages | `next-intl` | French (default), Arabic, English (optional). |
| Public data fetching | Native `fetch` in Server Components | Cached with ISR and tags. |
| Admin data fetching | SWR | Client side, with revalidate and optimistic updates. |
| Forms and validation | `react-hook-form` + `zod` | Same rules as the backend. |
| Rich text (admin) | Tiptap | Stores sanitized HTML. |
| Charts (admin) | Recharts | Statistics dashboard. |
| Animation | Framer Motion | Subtle only, respect `prefers-reduced-motion`. |
| Icons | `lucide-react` |  |
| Toasts | `sonner` |  |
| QR preview | `qrcode.react` | The real QR image comes from the backend. |
| Dates | `date-fns` |  |
| Quality | ESLint, Prettier, Jest, React Testing Library, Playwright |  |

## 4. Project structure

```
frontend/
├─ app/
│  ├─ [locale]/
│  │  ├─ layout.js                 # header, footer, dir=rtl/ltr, fonts
│  │  ├─ page.js                   # Home
│  │  ├─ faculty/page.js
│  │  ├─ departments/[slug]/page.js
│  │  ├─ programs/page.js          # catalogue
│  │  ├─ programs/[slug]/page.js
│  │  ├─ compare/page.js
│  │  ├─ orientation/page.js
│  │  ├─ orientation/results/page.js
│  │  ├─ open-day/page.js          # program + schedule
│  │  ├─ access/page.js            # map and practical info
│  │  ├─ faq/page.js
│  │  ├─ news/page.js, news/[slug]/page.js
│  │  ├─ resources/page.js
│  │  ├─ contact/page.js
│  │  ├─ legal/page.js, accessibility/page.js, privacy/page.js
│  │  └─ admin/                    # protected area (see section 8)
│  ├─ api/revalidate/route.js      # called by the backend after publishing
│  ├─ not-found.js, error.js, loading.js
├─ components/
│  ├─ layout/    (Header, Footer, LanguageSwitcher, Breadcrumbs)
│  ├─ home/      (HeroBanner, FacultyHub, DepartmentCard, HubConnectors, QuickAccess, DeanMessage, QrBlock)
│  ├─ ui/        (Button, Card, Badge, Modal, Tabs, Accordion, Skeleton, EmptyState, Pagination)
│  ├─ programs/  (ProgramCard, ProgramFilters, CompareTable, LastUpdatedBadge)
│  ├─ events/    (ScheduleList, EventCard, DayTabs)
│  ├─ orientation/ (QuestionStep, ProgressBar, ResultsList, Disclaimer)
│  └─ admin/     (Sidebar, DataTable, StatusBadge, RichTextEditor, ImagePicker, ConfirmDialog, LocalizedField)
├─ lib/  (api.js, auth.js, i18n.js, utils.js, validators.js)
├─ hooks/ (useAuth, useDebounce, useCompareSelection)
├─ messages/ (fr.json, ar.json, en.json)
├─ middleware.js                   # locale + admin route protection
├─ tailwind.config.js, next.config.js, jsconfig.json
└─ .env.local
```

## 5. Design system

**Style:** institutional, modern, uncluttered. Short texts, clear hierarchy, obvious buttons. Never show a logo, photo or text that the Faculty has not validated.

**Colors** (set as Tailwind theme tokens):

| Token | Use |
| --- | --- |
| `brand-900` / `brand-700` / `brand-500` | Institutional blue (header, headings, primary buttons) |
| `white` / `slate-50` | Backgrounds |
| `dept-1` … `dept-6` | One accent color per department (card border, connector line, page header, badges) |

The accent color is stored in the department record (`accentColor`), so changing it needs no code change.

**Typography:** a clean sans-serif for French/English (for example Inter or Poppins) and an Arabic font (for example Cairo or Tajawal). Load with `next/font`.

**Breakpoints:** `sm` 640, `md` 768, `lg` 1024, `xl` 1280. Build mobile first.

**Reusable UI states (every data screen must have all four):** loading (skeleton), empty (friendly message), error (message and retry button), success.

## 6. Route map

### 6.1 Public routes

| Route | Page | Rendering | API used |
| --- | --- | --- | --- |
| `/` | Home | ISR | `GET /faculty`, `GET /departments`, `GET /events?featured=true`, `GET /news?limit=3` |
| `/faculty` | Faculty presentation | ISR | `GET /faculty` |
| `/departments/:slug` | Department page | ISR | `GET /departments/:slug`, `GET /programs?department=`, `GET /careers?department=`, `GET /events?department=`, `GET /resources?department=` |
| `/programs` | Program catalogue with filters | SSR (query driven) | `GET /programs`, `GET /departments` |
| `/programs/:slug` | Program sheet | ISR | `GET /programs/:slug` |
| `/compare` | Compare 2 to 3 programs | SSR | `GET /programs/compare?slugs=` |
| `/orientation` | Questionnaire | CSR | `GET /orientation/questionnaire`, `POST /orientation/submit` |
| `/orientation/results` | Suggestions | CSR | result held in React state |
| `/open-day` | Program, schedule, stands | ISR | `GET /events`, `GET /departments` |
| `/access` | Map, directions, practical info | ISR | `GET /faculty` |
| `/faq` | FAQ | ISR | `GET /faqs` |
| `/news`, `/news/:slug` | Announcements | ISR | `GET /news`, `GET /news/:slug` |
| `/resources` | Documents, brochures, videos | ISR | `GET /resources` |
| `/contact` | Optional question form | CSR | `POST /contact` |
| `/legal`, `/accessibility`, `/privacy` | Static pages | SSG | none |

Every public route exists under `/fr`, `/ar` and (optionally) `/en`.

### 6.2 Admin routes

| Route | Purpose | Roles |
| --- | --- | --- |
| `/admin/login` | Sign in | everyone |
| `/admin` | Dashboard (counts, pending reviews, quick links) | admin, manager |
| `/admin/faculty` | Faculty information | admin |
| `/admin/departments`, `/admin/departments/:id` | List and edit the six departments | admin (all), manager (own) |
| `/admin/programs`, `/admin/programs/new`, `/admin/programs/:id` | Programs CRUD | admin, manager (own department) |
| `/admin/careers` | Careers CRUD | admin, manager (own) |
| `/admin/events` | Open Day program CRUD | admin, manager (own) |
| `/admin/resources` | Documents and links | admin, manager (own) |
| `/admin/media` | Image library | admin, manager |
| `/admin/faqs` | FAQ CRUD | admin |
| `/admin/news` | News CRUD | admin |
| `/admin/orientation` | Questionnaire editor | admin |
| `/admin/messages` | Visitor questions | admin, manager (own department) |
| `/admin/users` | Users and roles | admin |
| `/admin/stats` | Aggregated statistics | admin |
| `/admin/qr` | QR code preview and download | admin |
| `/admin/audit` | Who changed what | admin |
| `/admin/profile` | Change own password | admin, manager |

## 7. Public pages in detail

### 7.1 Home page (most important)

Sections from top to bottom:

| # | Section | Content | Data |
| --- | --- | --- | --- |
| 1 | Header | UMBB and Faculty logos, menu, language switcher (FR / AR / EN) | static + faculty logo |
| 2 | Hero banner | Real photo of the Faculty, title “Journée portes ouvertes”, slogan, button “Explore” (scrolls to the hub) | `faculty.heroImage`, `faculty.sloganX` |
| 3 | **Faculty hub** | Building in the center, six department cards around it, connector lines | `departments[]` |
| 4 | Quick access | Tiles: Program, Programs, Orientation, Access map, FAQ, Contact | static |
| 5 | Institutional zone | Dean’s message, short presentation, infrastructures, student life | `faculty` |
| 6 | Open Day highlights and latest news | 3 featured events, 3 news | `events`, `news` |
| 7 | QR code block | QR image and short text “Open on your phone” | `GET /qr` |
| 8 | Footer | Contacts, institutional links, accessibility, legal, official social networks | `faculty.contacts` |

**The Faculty hub (section 3)** is built as follows:

- **Desktop (lg and up):** a 3-column grid. Left column: 3 department cards. Center: the building photo. Right column: 3 department cards. An absolutely positioned `<svg aria-hidden="true">` overlay draws one curved path from each card to the building. Each path uses the department accent color.
- **How the lines are computed:** `HubConnectors` stores refs to the 6 cards and the building, reads their positions in `useLayoutEffect`, and recomputes on resize with `ResizeObserver`. If JavaScript is slow or disabled, the cards still display without lines.
- **Tablet (md):** building on top, cards in a 2×3 grid below, short vertical connectors made with CSS.
- **Mobile (below md):** building banner, then a single-column list. A vertical line along the start edge with a dot per card represents the link to the Faculty.
- **Hover and focus:** hovering or focusing a card highlights its connector and lifts the card.
- **RTL:** the grid follows `dir`, so left and right columns swap automatically.

**DepartmentCard** contains: image, official name, short tagline, button “Discover the department”. The whole card is one link to `/departments/:slug`. Use `next/image` with explicit sizes and meaningful `alt`.

### 7.2 Faculty page

Presentation of the Faculty and UMBB, mission, infrastructures, laboratories, library, student life, validated photos and videos. Data: `GET /faculty`.

### 7.3 Department page (same template for all six)

Tabs or anchored sections:

1. Header with name, accent color, tagline, cover image.
2. General presentation and scientific domains.
3. **Programs** (only officially approved ones): licence, master, other, grouped by level, each linking to its sheet.
4. Study organization and skills developed.
5. Access conditions and orientation information, with `LastUpdatedBadge` (date) and a link to the official source.
6. Careers and further studies.
7. Laboratories, projects, clubs and activities (hidden when empty).
8. Downloads, videos, gallery.
9. Department contacts and institutional links.
10. Department events in the Open Day.

### 7.4 Programs catalogue and program sheet

- **Catalogue:** filters by department, level and free-text search (debounced 300 ms); filters live in the URL (`?department=&level=&q=&page=`) so pages can be shared. Pagination 12 per page. Each `ProgramCard` has a “Compare” checkbox.
- **Sheet:** title, department, level, duration, objectives, skills, access conditions, program outline, careers, further studies, documents, last update date and official source link.
- **Compare selection:** `useCompareSelection` keeps up to 3 slugs, shows a floating bar “Compare (2)”, and navigates to `/compare?slugs=a,b,c`.

### 7.5 Compare page

Table with one column per program and the same rows: Department, Level, Duration, Objectives, Skills, Access conditions (with last update date), Careers, Further studies. Remove button per column. Mobile: horizontal scroll with sticky first column.

### 7.6 Orientation helper

1. Page explains that the questionnaire is **optional** and no personal data is collected.
2. `GET /orientation/questionnaire` returns the questions (single or multiple choice).
3. The UI shows one question per screen with a progress bar, “Back” and “Skip”.
4. Answers stay **in memory only** (React state). Nothing is stored in the browser.
5. On finish, `POST /orientation/submit` with `{ answers: [{ questionId, optionIds: [] }] }`.
6. The response contains ranked departments and programs with a score. The results page lists them with links and a “Compare” shortcut.
7. A permanent `Disclaimer` banner states that suggestions are informative and do not replace official orientation and assignment rules.

### 7.7 Open Day program

- Day tabs (if several days), then a time-ordered list of events: title, type (conference, presentation, visit, demonstration), time, location, department tag.
- Filter by department. Optional “Stands” view listing each department stand location.
- Data: `GET /events?day=YYYY-MM-DD&department=`.

### 7.8 Access page

Address, embedded map (iframe, lazy loaded), transport and parking information, opening hours, contacts. Content comes from `faculty.access`.

### 7.9 FAQ, News, Resources, Contact

- **FAQ:** accordion grouped by category (new students, parents, orientation, practical).
- **News:** card list and detail page with rich text.
- **Resources:** filter by department and type (PDF, video, link, gallery). Downloads use the file URL returned by the API.
- **Contact (optional form):** fields name (optional), email (optional), department (optional), message (required, 10–1000 chars). Includes a hidden honeypot field and a notice on how data is used. On success show a confirmation. Errors: 400 field messages, 429 “too many attempts”.

### 7.10 Global components

`Header` (sticky, mobile burger menu), `LanguageSwitcher` (keeps the current path), `Breadcrumbs`, `Footer`, `SkipToContent` link, `CookieFreeNotice` (we use no tracking cookies), `BackToTop`.

## 8. Admin area in detail

### 8.1 Common behavior

- Layout: sidebar (items filtered by role), top bar with user menu, content area.
- Lists use `DataTable`: search, filters, sorting, pagination, status badge, row actions.
- **Status workflow** shown by `StatusBadge`: `draft` → `pending_review` → `published` → `archived`.
  - Manager: save draft, **submit for review**.
  - Administrator: approve and **publish**, or reject back to draft with a comment, or archive.
- Delete is a soft action: **archive**. Hard delete is available only to the administrator on drafts.
- Every form: client validation with zod, server error mapping to fields, unsaved-changes warning, success and error toasts, `ConfirmDialog` for destructive actions.
- Multilingual fields use `LocalizedField` (tabs FR / AR / EN). French is required, others optional (the public site falls back to French).

### 8.2 Screens, fields and actions

| Screen | Fields | Actions |
| --- | --- | --- |
| Faculty | Name, presentation, dean’s message, slogan, logo, hero image, building image, infrastructures, student life, contacts (phone, email, address), access info, map link, social links, public URL | Edit, save |
| Department | Official name, slug, tagline, description, accent color, cover image, card image, scientific domains, organization of studies, skills, labs and activities, contacts, manager, display order | Edit, submit, publish, archive |
| Program | Title, slug, department, level (licence, master, other), duration, objectives, skills, access conditions, access conditions updated date, official source URL, outline, career links, further studies | Create, edit, duplicate, submit, publish, archive |
| Career | Title, sector, description, further studies, departments | Create, edit, archive |
| Event | Title, type, description, date, start and end time, location, stand, department (or “faculty-wide”), featured flag | Create, edit, publish, archive |
| Resource | Title, type (pdf, video, link, gallery), file or URL, department, usage rights, updated date | Create, edit, archive |
| Media | Image upload (jpg, png, webp, max 5 MB), alt text (per language), usage rights | Upload, edit alt, delete if unused |
| FAQ | Question, answer, category, order | Create, edit, reorder, publish, archive |
| News | Title, slug, summary, body, cover image, publish date | Create, edit, publish, archive |
| Questionnaire | Question text, type, options, each option’s weight per department or program | Create, edit, reorder, enable or disable |
| Messages | Read-only: date, name, email, department, message, status (new, read, answered) | Mark as read, mark answered, delete |
| Users | Name, email, role, assigned department (for managers), active flag | Create, edit, deactivate, send password reset |
| Stats | Visits per day, top pages, visits per department, device split, orientation completions, QR scans | Filter by date range, export CSV |
| QR | Public URL, preview | Download PNG or SVG |
| Audit | Date, user, action, resource | Filter and read |

## 9. Authentication and route protection

- **Login:** `POST /auth/login` with email and password. The backend sets an `httpOnly`, `Secure`, `SameSite=Lax` cookie with the access token and another for the refresh token. The frontend never reads or stores tokens.
- **Session:** `GET /auth/me` returns `{ id, name, role, departmentId }`. `useAuth` caches it with SWR.
- **Protection:** `middleware.js` checks that the session cookie exists for `/admin/*` (except `/admin/login`) and redirects to login with `?next=`. Role checks happen in a `RoleGuard` component and again on the server through the API (403).
- **Expiry:** on a 401 the API helper calls `POST /auth/refresh` once, retries, and otherwise redirects to login.
- **Logout:** `POST /auth/logout` then redirect.
- **Forgot password:** `POST /auth/forgot-password`, then `POST /auth/reset-password` from the emailed link.
- Failed login shows a generic message (no hint whether the email exists). After 5 failed attempts the API returns 429 and the form shows a waiting message.

## 10. API layer

Create one helper `lib/api.js`:

- Reads `NEXT_PUBLIC_API_URL`, adds `credentials: "include"` for admin calls, adds `?lang=` for public calls.
- Parses the standard backend envelope: success `{ success: true, data, meta }`, error `{ success: false, error: { code, message, details } }`.
- Throws a typed `ApiError` with `status`, `code`, `details` so pages can render field errors or a friendly message.
- Public reads use `fetch(url, { next: { revalidate: 300, tags: ["departments"] } })`.

**Cache refresh:** when an administrator publishes or archives content, the backend calls `POST /api/revalidate` on the frontend with a shared secret and a tag. The route calls `revalidateTag(tag)`, so visitors see updates quickly without a rebuild.

## 11. Languages and RTL

- Locales: `fr` (default), `ar`, `en` (optional). URL prefix on every route.
- `<html lang dir>` is set in the locale layout (`dir="rtl"` for Arabic).
- UI texts come from `messages/*.json`. Content texts come from the API according to `lang`.
- Use only logical Tailwind classes. Mirror directional icons (arrows, chevrons) with `rtl:rotate-180`.
- Test every page in Arabic: hub layout, tables, forms, breadcrumbs.

## 12. Accessibility, performance, SEO

| Topic | Requirements |
| --- | --- |
| Accessibility | WCAG 2.1 AA contrast, `alt` on all images (from the API), full keyboard navigation, visible focus, semantic landmarks, skip link, labelled form fields, `aria-live` for toasts and errors, decorative connectors hidden from screen readers, `prefers-reduced-motion` respected. |
| Performance | `next/image` with WebP/AVIF and sizes, lazy loading below the fold, hero image `priority`, fonts via `next/font`, no heavy libraries on public pages, code splitting for admin (Tiptap, Recharts). Target Lighthouse ≥ 90 on mobile for home. |
| SEO | `generateMetadata` per page (title, description, Open Graph image), `sitemap.xml`, `robots.txt`, `hreflang` alternates, clean slugs. |
| Reliability | Custom `not-found` and `error` pages, graceful fallback when the API is down (show cached content or a friendly message). |

## 13. Frontend security

- HTTPS only, tokens in `httpOnly` cookies, no secrets in the browser.
- Render rich text only after sanitization (DOMPurify on the client, sanitized again by the backend).
- Never use `dangerouslySetInnerHTML` with unsanitized data.
- Security headers in `next.config.js` (CSP, X-Content-Type-Options, Referrer-Policy, frame-ancestors).
- Validate file type and size before upload (the backend validates again).
- Privacy: no tracking cookies. Visit statistics are anonymous: `POST /stats/pageview` with `{ path, locale, device }` only.

## 14. Environment variables

| Variable | Example | Use |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | `https://api.portal.example/api/v1` | API base |
| `NEXT_PUBLIC_SITE_URL` | `https://portal.example` | Canonical URLs, QR target |
| `NEXT_PUBLIC_DEFAULT_LOCALE` | `fr` | Default language |
| `REVALIDATE_SECRET` | long random string | Protects `/api/revalidate` |

## 15. Testing

- **Unit and component:** Jest and React Testing Library for `DepartmentCard`, `HubConnectors`, forms and filters.
- **End-to-end (Playwright):** home to department to program; compare; orientation; contact form; admin login, edit and publish; role restrictions (manager cannot open another department).
- **Manual:** real phone, tablet, desktop; Arabic RTL; slow 3G; keyboard only; screen reader spot check.

## 16. Development order

| Phase | Work | Done when |
| --- | --- | --- |
| 1. Setup | Next.js, Tailwind theme, i18n, layout, API helper, UI kit | Empty pages in 2 languages render |
| 2. Home | Hero, hub with connectors (3 breakpoints), quick access, footer, QR block | Hub is correct on phone and desktop |
| 3. Departments and programs | Department template, catalogue, sheet, compare | Six departments browsable from API data |
| 4. Open Day | Program, access, FAQ, news, resources, contact | All practical info available |
| 5. Orientation | Questionnaire flow and results | Suggestions shown with disclaimer |
| 6. Admin | Login, layout, CRUD screens, workflow, users, stats, QR | Manager and admin scenarios pass |
| 7. Quality | Accessibility, performance, SEO, tests, security headers | Acceptance list below is green |
| 8. Delivery | Content integration, QR to production URL, user guide | Faculty signs off |

## 17. Acceptance checklist (from the specification)

- Home clearly presents the Faculty with the building at the center.
- Six departments visible on the home page, each with its own image and a link.
- Department names and content match validated official information.
- Visitors reach programs, careers and practical information.
- Portal is readable and usable on smartphone and desktop.
- Authorized users edit content according to their rights.
- Program, links, documents and QR code work.
- Faculty validates design, texts and content before production.

## 18. Assumptions and open points

- The six official department names are not in the specification. Until validated, seed them as “Department 1” to “Department 6” with slugs `department-1` … `department-6`.
- The Faculty must provide the building photo, logos, department visuals and rights information.
- English is optional; build the i18n structure for it from day one.
- Section numbering in the original specification skips some chapters (7, 11, 14). Confirm with the Faculty whether content is missing.
