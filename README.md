# CampusFlow Student Management System

CampusFlow is a React + Vite student management frontend with an Express/MySQL API for account authentication and the existing academic record CRUD pages.

## Requirements

- Node.js 22.12 or later
- npm 10 or later
- MySQL 8.0

## Run locally

1. Create a MySQL database and a private user with permission to create/use the `SMS` schema.
2. Copy `backend/.env.example` to `backend/.env` and enter the database credentials. For local development, keep `RESET_LINK_CONSOLE=true`; the API prints a real password-reset link to its terminal.
3. In a terminal:

   ```powershell
   cd backend
   npm install
   npm run db:migrate
   npm run dev
   ```

4. In another terminal at the project root, copy `.env.example` to `.env.local`, then run:

   ```powershell
   npm ci
   npm run dev
   ```

5. Open the Vite URL, normally `http://localhost:5173`. Keep `FRONTEND_ORIGIN` in `backend/.env` aligned with the host used in the browser.

## Environment modes

- `VITE_ENABLE_SEED_DATA=true` uses sample data and local browser-only CRUD. Demo login is explicitly labeled and is not secure authentication.
- `VITE_ENABLE_SEED_DATA=false` and `VITE_DEMO_AUTH=false` use the API; no sample records are substituted when the backend is empty or unreachable.
- The backend issues HttpOnly sessions and bcrypt hashes passwords. Never put database or SMTP credentials into `VITE_*` variables.

See [docs/AUTHENTICATION_API.md](docs/AUTHENTICATION_API.md) for API behavior and [deployment.md](deployment.md) for local setup, production backend requirements, and Vercel/GitHub deployment steps. The initial SQL schema contains no account roles, so every active account currently has the same academic-data access; add institution-approved server-side authorization before exposing private records to public registration.
