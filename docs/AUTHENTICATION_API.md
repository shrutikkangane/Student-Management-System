# CampusFlow authentication API

The repository includes two intentionally separate modes. With `VITE_ENABLE_SEED_DATA=true` and `VITE_DEMO_AUTH=true`, demo registration, login, logout, session restore, and password reset run locally in the browser and make no API requests. Demo password hashes and session metadata are stored in LocalStorage; passwords are PBKDF2-hashed first, but this is still not secure authentication. With both flags false, the Express API in `backend/` uses the MySQL `SMS` schema, bcrypt password hashes, and random server sessions delivered in an HttpOnly cookie; that mode does not store passwords or session tokens in browser storage.

## Presentation mode

Copy `.env.example` to `.env.local` and use:

```dotenv
VITE_ENABLE_SEED_DATA=true
VITE_DEMO_AUTH=true
VITE_API_BASE_URL=http://localhost:5000/api
VITE_API_TIMEOUT_MS=10000
```

No backend or database needs to run. Register a local account, then log in with the same email and password. The browser stores only a PBKDF2 hash and a local user ID/expiry session record, not plaintext passwords. Logout clears the session but keeps the local account. Forgot-password creates a single-use, 30-minute reset link on the page and does not send email. These records are browser/device-specific and demo-only.

## Local startup

Install Node.js 22.12 or newer and MySQL 8.0. Create `backend/.env` from `backend/.env.example`, set credentials for a MySQL account allowed to create/use `SMS`, then run:

```powershell
cd backend
npm install
npm run db:migrate
npm run dev
```

In a second terminal, create the frontend environment from `.env.example`, then:

```powershell
npm install
npm run dev
```

For real backend mode set `VITE_ENABLE_SEED_DATA=false`, `VITE_DEMO_AUTH=false`, and `VITE_API_BASE_URL=http://localhost:5000/api`. Browser requests must use the same host name as `FRONTEND_ORIGIN` in `backend/.env` for CORS.

## Routes

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API and database health check |
| `POST` | `/api/auth/register` | Validate terms and input, create a bcrypt-hashed account |
| `POST` | `/api/auth/login` | Verify password and issue an HttpOnly session cookie |
| `GET` | `/api/auth/me` | Restore the authenticated session |
| `POST` | `/api/auth/logout` | Revoke the database session and clear the cookie |
| `POST` | `/api/auth/forgot-password` | Issue a one-time reset link, without account enumeration |
| `POST` | `/api/auth/reset-password` | Consume a one-time reset token, change hash, revoke sessions |
| `GET/POST/PUT/DELETE` | `/api/{collection}` | Authenticated CRUD for the schema's allowlisted academic tables |

The frontend's data tables are authenticated but the source schema defines no application roles or per-record ownership. All active accounts currently share the existing dashboard's data permissions. Do not expose this API to untrusted users until the institution's intended role/permission model is agreed and enforced server-side.

## Password recovery

Local development defaults to `RESET_LINK_CONSOLE=true`. The API prints the one-time link in its terminal, labeled development-only; this is a real database-backed, expiring, single-use reset token, not simulated authentication. Configure SMTP credentials in the backend environment and set `RESET_LINK_CONSOLE=false` for deployed environments. Never put SMTP/database secrets in `VITE_*` variables or commit backend `.env` files.

## Production requirements

Use HTTPS, `SESSION_COOKIE_SECURE=true`, an exact HTTPS `FRONTEND_ORIGIN`, a private least-privilege MySQL user with a strong password, and a configured SMTP server. Production startup rejects missing SMTP/database settings, insecure cookies, console reset links, or a non-HTTPS frontend origin. Prefer hosting the frontend and API on the same registrable domain (for example `app.example.edu` and `api.example.edu`) with `SESSION_SAME_SITE=lax`; truly cross-site hosting requires `SESSION_SAME_SITE=none` and may still be affected by browser third-party-cookie restrictions. The Vercel frontend needs a separately hosted backend; Vercel static hosting does not run this Express service. Configure `VITE_API_BASE_URL` to that backend URL and allow the deployed frontend origin there.

The account schema intentionally has no role column: the original SQL schema contains no account role semantics. Registration does not accept a role from the browser.
