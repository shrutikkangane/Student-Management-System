# CampusFlow authentication API

The repository now includes an Express API in `backend/`. It uses the MySQL `SMS` database defined by `database/schema.sql`, bcrypt password hashes, and random server-side sessions delivered in an HttpOnly cookie. The browser does not persist passwords or session tokens.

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

Use HTTPS, `SESSION_COOKIE_SECURE=true`, an exact HTTPS `FRONTEND_ORIGIN`, a private least-privilege MySQL user with a strong password, and a configured SMTP server. Production startup rejects missing SMTP/database settings, insecure cookies, console reset links, or a non-HTTPS frontend origin. The Vercel frontend needs a separately hosted backend; Vercel static hosting does not run this Express service. Configure `VITE_API_BASE_URL` to that backend URL and allow the deployed frontend origin there.

The account schema intentionally has no role column: the original SQL schema contains no account role semantics. Registration does not accept a role from the browser.
