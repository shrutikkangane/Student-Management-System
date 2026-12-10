# Project audit

Audit date: 10 December 2026

## Detected project

- **Framework:** React 19.3.1 with Vite 8.4.1 frontend; Express 5.3.0 backend, using JavaScript and JSX (ES modules).
- **UI/CSS:** custom responsive CSS; Lucide React 0.468.0 icons. No component library or CSS framework.
- **Package manager:** npm 10+ with `package-lock.json` lockfile version 3.
- **Runtime:** Node.js 22.12+ (Vite 8 supports it; the package pins Node 22 for reproducible installs and Vercel builds).
- **Commands:** `npm run dev`, `npm run build`, and `npm run preview`.
- **Routing:** lightweight History API routing: `/` is the public landing page, `/dashboard` is the existing dashboard, and module routes use paths such as `/students`. Back/forward support and a React 404 view remain in place; Vercel rewrites application routes to the SPA entry point.
- **API:** Express 5 backend in `backend/`, using mysql2 and MySQL. The centralized browser API client uses `VITE_API_BASE_URL`, credentialed JSON/multipart requests, timeout handling, response errors, and 401 messaging. Academic CRUD endpoints are allowlisted and protected by session authentication.
- **Environment:** `.env.example` documents the browser-visible API URL, seed toggle, and timeout. No secrets belong in `VITE_*` values.
- **Authentication:** REST mode uses backend registration/login, bcrypt hashes, MySQL sessions, and HttpOnly cookies. Seed mode now has separately labeled browser-only registration/login, PBKDF2-hashed demo passwords, LocalStorage session restore/logout, and local reset links. Demo mode is not secure authentication.
- **Database:** MySQL 8 is used by the backend through mysql2 3.26.4. `database/schema.sql` contains the existing academic tables plus justified account, session, and password-reset tables. The backend migration applies it idempotently and adds a terms-consent timestamp for older installations.
- **Integrations:** Google Fonts are requested from Google Fonts; Lucide icons are bundled. No analytics, payment, or identity integration was found.
- **Deployment:** Vite static output in `dist`; `vercel.json` enables SPA deep-link fallback. No server-side rendering or Vercel functions are required.
- **Folder structure:** `src/api` contains config, client, record service and local mock store; `src/auth` contains the auth provider/service; `backend/src` contains Express auth, CRUD, DB, and migration modules; `src/components`, `src/data`, and `src/pages` contain the UI; `docs` and `database` contain operational references/schema.

## Findings and changes

- The package manifest used `latest`, allowing incompatible future dependency drift. The installed versions are now pinned, Vite and its React plugin are classified as development dependencies, and the supported Node/npm engines are declared. The lockfile was synchronized with the manifest.
- Navigation was only React state and had no URL, direct-link, refresh, or unknown-route behavior. It now maps module names to paths, listens to `popstate`, and displays a branded 404.
- The previous mock toggle was named `VITE_USE_MOCK_API` but had no actual live API branch. `VITE_ENABLE_SEED_DATA` now selects separate local seed and backend service paths. Backend mode starts with only backend responses and presents connection/API errors without sample fallback.
- Browser-local CRUD remains in seed mode. Backend CRUD uses centralized collection endpoints and reloads server state after each mutation.
- Sample rows were moved out of module definitions into `src/data/seedData.js`; the UI contains no inline fake records.
- Loading and empty/error messaging, retry action, accessible action labels, request timeout handling, multipart support, and 401 session messaging have been added.
- `.gitignore` excludes `.env*` other than `.env.example`, `node_modules`, and build output. No credential file is required by this frontend.

## Checks and limitations

- The machine's system Node.js is 20.14.0 and is too old. The project requires Node 22.12+ (Vite 8 also accepts Node 20.19+, but the project intentionally pins Node 22).
- No test, lint, or type-check scripts or test framework were present in the original project. No automated browser was available in the project toolchain at audit time.
- The host's default Node 20.14.0 is below the supported Vite 8 engine and skipped Rolldown's native Windows optional binding on a clean install; builds under that unsupported runtime fail. With a temporary Node 22.24.0 runtime, `npm ci` installed 21 packages and found 0 vulnerabilities, and `npm run build` completed successfully (1577 modules; JS about 257 KB, CSS about 18 KB).
- `npm audit --audit-level=high` completed with 0 vulnerabilities. Configure Vercel to use Node 22.x, as documented, and use Node 22 locally for reproducible clean installs/builds.
- Vite's final production preview returned HTTP 200 and the app entry for `/`, `/students`, and an unknown path. This verifies static fallback delivery; the React-rendered screen and interactive browser behavior were not checked with a browser automation tool.
- Backend mode requires MySQL and a running backend. Production additionally requires SMTP, HTTPS, a private MySQL user, and a deployed backend host; Vercel hosts only the frontend.
- This repository has no source-schema role or record-ownership model. Every active registered account currently has access to the existing academic CRUD endpoints. Agree on and enforce institution-specific authorization before opening account registration to untrusted users. Password reset in local development prints the one-time link to the backend terminal; production requires SMTP.

## Authentication integration follow-up (10 December 2026)

- Confirmed no backend server or auth endpoints existed before this change; requests to the configured localhost:5000 API therefore could not connect.
- Added `backend/` Express service, MySQL migration, bcrypt account hashes, hashed server sessions and reset tokens, exact-origin credentialed CORS, Origin checks on unsafe requests, endpoint rate limiting, and allowlisted authenticated academic CRUD routes.
- Added `user_account`, `auth_session`, and `password_reset_token` schema tables because the original schema contained no credentials/session storage. No role column was added because existing project requirements do not define roles.
- Tested on isolated MySQL 8.0.45 at port 3307; the machine's existing MySQL service on 3306 was not changed. Registration, incorrect password rejection, login, HttpOnly cookie session restore, reset token and password replacement, logout/session revocation, authenticated department create/read/update/delete, unauthenticated 401, CORS preflight/credential headers, and disallowed-origin 403 succeeded.
- Production Vite build passed with Node 22.24.0. Vite served `/`, auth routes, dashboard, module, and unknown-path shell at HTTP 200. Browser-level UI interaction was not run because no browser automation tool is available in this environment.
- Initial backend pins reported high advisories; Express, mysql2, express-rate-limit, and Nodemailer were updated to the security-fixed versions above. A fresh `npm install` audit reported 0 vulnerabilities. A separate `npm audit` request failed to reach the registry endpoint, so periodic audit should be rerun from a network that can reach npm.
- Routes are intentionally a small client-side router rather than a routing dependency because the current UI is a single shell with module pages.

## Local demo and startup follow-up (10 December 2026)

- Root `.env.example` and workspace `.env.local` now select `VITE_ENABLE_SEED_DATA=true` and `VITE_DEMO_AUTH=true`. Demo auth is routed through `src/auth/demoAuthService.js`; it does not call the REST API in this mode. Local demo accounts store PBKDF2 hashes, session IDs/expiry, and one-use local reset token hashes in LocalStorage. No plaintext password is stored. This is only for demonstrations.
- Verified demo registration, duplicate and wrong-password rejection, login, persisted session restore, logout, demo password reset, and updated-password login. A headless Chrome run also exercised protected routes and seed Departments create/update/delete.
- PID 10468 was an active Node 22 Vite server for this project, not a stale lock. Its lock JSON recorded the same PID and project root. After stopping that exact server, Vite 8.4.1 successfully started on 5173 with the old lock directory present; no lock file was deleted. `vite.config.js` now uses `strictPort` to avoid silently starting duplicate dev servers on 5174.
- Final `npm run build` passed under Node 22.24.0. The system `node` remains 20.14.0, so install/switch to Node 22 LTS (22.12+) before running npm scripts in a regular terminal.
