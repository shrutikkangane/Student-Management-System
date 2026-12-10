# CampusFlow deployment guide

## 1. Project overview

CampusFlow is a responsive React single page app plus an Express API. The API provides account authentication and authenticated CRUD over the existing MySQL academic schema. Vercel hosts the frontend; the Express API and MySQL database must be hosted separately for production.

## 2. Technology stack and detected versions

- React and React DOM 19.3.1
- Vite 8.4.1 with `@vitejs/plugin-react` 6.3.1
- JavaScript (ES modules) and JSX
- Lucide React 0.468.0; custom CSS
- npm with `package-lock.json` (lockfile v3)
- Node.js 22.12+ and npm 10+ (both root and backend packages declare this requirement)
- Express 5.3.0, mysql2 3.26.4, express-rate-limit 8.7.5, bcryptjs 3.0.2, and Nodemailer 10.6.6 in the backend

See [PROJECT_AUDIT.md](PROJECT_AUDIT.md) for audit findings and limitations.

## 3. System requirements

Install Node.js **22 LTS, version 22.12 or newer**, and npm 10 or later. Vite 8 also supports Node 20.19+, but this project intentionally pins Node 22; Node 20.14.0 is too old. Confirm versions with `node --version` and `npm --version`. MySQL 8 is only needed for live backend mode; local demo mode needs no API or database.

## 4. Project folder structure

```text
src/api/          API config, HTTP client, record services, browser seed store
src/auth/         Browser authentication provider and API adapter
src/components/   Sidebar and record modal
src/data/         Module definitions and separate seed records
src/pages/        Public landing page, authentication pages, dashboard, and record pages
backend/src/      Express server, authentication routes, protected academic CRUD API, database connector and migration
database/         Academic tables plus authentication account/session/reset tables
docs/             Authentication and API behavior
dist/             Generated static production build
```

## 5. Installation

Open a terminal in the repository folder and run:

```bash
npm ci
```

`npm ci` installs exactly the versions in `package-lock.json`. If dependencies change, use `npm install` and commit both package files.

## 6. Local development setup

For the presentation demo, copy `.env.example` to `.env.local`, keep both demo flags true, and run `npm ci` and `npm run dev` at the project root. This mode does not start or call the API.

For live backend mode, set both frontend flags to false, copy `backend/.env.example` to `backend/.env`, enter your MySQL connection details, and create a MySQL user/database with migration privileges. In terminal one:

```powershell
cd backend
npm install
npm run db:migrate
npm run dev
```

In terminal two, from the repository root:

```powershell
npm run dev
```

For backend mode, start Vite in a second terminal at the root. Vite uses port 5173 with `strictPort`, so it exits rather than silently opening a second server on another port. Inspect and stop an existing project Vite process before restarting.

## 7. Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_ENABLE_SEED_DATA` | `true` in `.env.example` | `true` uses browser sample data and local demo auth; `false` uses the backend only. |
| `VITE_DEMO_AUTH` | `true` in `.env.example` | Enables demo accounts in seed mode. Set false for backend mode; never use for real accounts. |
| `VITE_API_BASE_URL` | `http://localhost:5000/api` | Public base URL for the backend API. |
| `VITE_API_TIMEOUT_MS` | `10000` | Request timeout in milliseconds. |

Vite embeds `VITE_*` values in client code. Never place passwords, private tokens, database credentials, or server secrets in these variables. Keep local `.env` files untracked.

## 8. Seed data enable/disable

Demo mode uses `VITE_ENABLE_SEED_DATA=true` and `VITE_DEMO_AUTH=true`. Seed records and CRUD updates are stored in LocalStorage. Use **Reset demo data** to restore sample records. Register an account with your own email and password, then sign in using those credentials. Passwords are PBKDF2-hashed before browser storage; this remains presentation-only client-side authentication, not server authentication.

Demo sessions are saved in LocalStorage and persist across browser refreshes. The **DEMO ONLY** notice explains the limitation. Local forgot-password creates a single-use reset link on screen; it does not send email.

To disable samples, set `VITE_ENABLE_SEED_DATA=false` and `VITE_DEMO_AUTH=false`, then restart Vite. The app will call the API and will not fall back to sample data when it receives an empty response or an error. Empty lists show an empty state; connection failures show an error with a retry action.

## 9. API backend configuration

Set `VITE_API_BASE_URL` to the browser-accessible API root, for example `https://api.example.edu/api`, and set seed mode to false. Endpoint paths are centralized in `src/api/config.js`; CRUD and response parsing are centralized in `src/api/recordService.js` and `src/api/apiClient.js`. The included Express API serves these authenticated collection endpoints. Collection GET responses contain a `data` array. POST, PUT, and DELETE are followed by a fresh collection read.

The API uses exact-origin CORS with credentials and origin checks for unsafe requests. Configure HTTPS and secure cookie settings for deployment. The client supports JSON and `FormData`; authentication uses a server-issued HttpOnly session cookie. Authentication routes and server security requirements are documented in `docs/AUTHENTICATION_API.md`.

## Authentication status and demo access

With `VITE_ENABLE_SEED_DATA=true`, login, registration, logout, session restoration, and reset are handled locally without backend requests. These browser records can be inspected or modified by scripts on the same origin, so use demo mode only for presentations. With seed mode false, the auth pages continue to use the configured Express API, whose passwords are server-side hashed and sessions use HttpOnly cookies. The existing SQL schema defines no account roles; enforce institution-approved permissions before exposing real data.

In Vercel Production, set both `VITE_ENABLE_SEED_DATA=false` and `VITE_DEMO_AUTH=false` and configure the real backend before using private records.

## 10. Production build

Run the same build used by Vercel:

```bash
npm ci
npm run build
npm run preview
```

Vite writes static assets to `dist`. `npm run preview` serves the compiled app locally. The public landing page is `/`; the existing management dashboard is `/dashboard` and module pages use paths such as `/students`. Refresh each route to verify deep-link handling.

## 11. Vercel account setup

Create or sign in to a Vercel account at [vercel.com](https://vercel.com/). Sign in with the GitHub account that will own the repository and grant Vercel access to that repository.

## 12. GitHub repository setup

Create a new repository on GitHub. For an existing local project, create it empty (do not add a second README or license) to keep the first push straightforward.

## 13. Push the project to GitHub

Check that `.gitignore` excludes `.env` files and build output. From the project directory:

```bash
git init
git add .
git commit -m "Prepare CampusFlow frontend for deployment"
git branch -M main
git remote add origin https://github.com/YOUR-USER/YOUR-REPOSITORY.git
git push -u origin main
```

Replace the remote URL with the repository URL shown by GitHub. Do not commit `.env` or `.env.local` files.

## 14. Connect GitHub with Vercel

In Vercel, choose **Add New → Project**, import the GitHub repository, and authorize access if asked.

## 15. Vercel project settings

Vercel detects Vite. Confirm these settings:

- Framework preset: **Vite**
- Root directory: repository root
- Install command: `npm ci` (or leave the detected npm command)
- Build command: `npm run build`
- Output directory: `dist`
- Node.js version: 22.x

The checked-in `vercel.json` rewrites SPA paths to `index.html`, so direct navigation and refresh work for client-side routes. No serverless functions or image optimizer configuration is used.

## 16. Production environment variables

In the Vercel project, open **Settings → Environment Variables** and add the values needed for the Production environment. For a static preview deployment use `VITE_ENABLE_SEED_DATA=true` and understand that demo access is not secure authentication. For a real backend set `VITE_ENABLE_SEED_DATA=false` and `VITE_DEMO_AUTH=false`, add the public HTTPS `VITE_API_BASE_URL`, and set `VITE_API_TIMEOUT_MS` if the default is unsuitable. Add values to Preview separately if preview deployments should use a different API. Redeploy after changing variables because Vite reads them at build time.

## 17. Deploy the project

After importing the repository, click **Deploy**. Vercel installs dependencies, runs the production build, and publishes `dist`. A push to the configured production branch (normally `main`) starts a production deployment; pushes to other branches or pull requests create preview deployments.

## 18. Test the deployed application

Open the deployment URL and check `/` (landing page), `/dashboard`, `/students`, and an unknown path such as `/this-page-does-not-exist`. Refresh each route. Test landing section links, Get Started, sidebar navigation back to Public home, browser back/forward, search, add/edit/delete, mobile navigation, and seed data reset. In backend mode, test with the API online and inspect the browser network panel for API and CORS errors.

## 19. Custom domain

In Vercel **Settings → Domains**, add the domain and follow the DNS records Vercel provides. Wait for DNS and TLS status to become valid, then check both the apex and `www` host if configured. Use HTTPS API URLs to avoid mixed content.

## 20. Troubleshooting

- **Build reports an unsupported Node version:** select Node 22.x in Vercel and locally install Node 22.12+.
- **Deep link shows Vercel 404:** confirm `vercel.json` is at the repository root and output is `dist`.
- **Blank page after deployment:** inspect browser console and Vercel build output; check the generated assets and environment values.
- **Backend unavailable:** verify API URL, service health, TLS, and CORS allowed origins. Seed mode intentionally does not hide API errors.
- **Changes do not persist in seed mode:** LocalStorage is browser and origin specific; clearing browser storage removes preview edits.
- **Updated environment value has no effect:** trigger a new deployment; Vite values are compiled into the static bundle.
- **Lockfile mismatch:** run `npm install`, commit `package.json` and `package-lock.json`, then redeploy.

## 21. Update the project after deployment

Make and review changes locally, run `npm run build`, then commit and push to GitHub. Keep dependencies pinned and commit lockfile changes with manifest changes.

## 22. Normal redeployment workflow

```bash
git add .
git commit -m "Update frontend functionality"
git push origin main
```

Vercel automatically builds and deploys the production branch. Feature branches and pull requests receive preview deployments for review.

## 23. Configure a future backend

Implement the data endpoint contract in `docs/API_ENDPOINTS.md` and authentication contract in `docs/AUTHENTICATION_API.md`, enable HTTPS and credentialed CORS for the Vercel domain, then set `VITE_ENABLE_SEED_DATA=false`, `VITE_DEMO_AUTH=false`, and the API base URL in Vercel. Check API response shapes and IDs against the module definitions. Add server-side account storage, password hashing, role design if needed, secure sessions, recovery email, and authorization before using private records. Frontend route guards alone do not secure an API.

## 24. Rollback

In Vercel **Deployments**, select the last known good deployment and choose **Promote to Production** or **Rollback**. For a source fix, revert the faulty Git commit and push the production branch; Vercel will build the reverted source.

## 25. Production maintenance checklist

- Keep Node.js, React, Vite, and other dependencies updated deliberately; review `npm audit` results.
- Keep production environment variables free of secrets that would be exposed by the `VITE_` prefix.
- Confirm API CORS, HTTPS, authentication, authorization, and validation are enforced server-side.
- Review deployment logs and browser errors after releases.
- Test production and preview deployments when changing routes, APIs, or environment variables.
- Keep `package-lock.json`, this guide, and the API contract current.
