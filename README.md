# CampusFlow — Student Management System (React Frontend)

A responsive React + Vite frontend for the supplied Student Management System MySQL schema. This project follows the frontend structure and workflow style of the referenced Velora repository.

## Current assignment scope

- Frontend only.
- No Flask/Python backend.
- No live MySQL connection.
- Browser LocalStorage mock data for demo CRUD.
- REST API endpoints documented for future integration only.

## Quick start

Requirements: Node.js (LTS) and npm.

```bash
npm install
npm run dev
```

Open the local URL printed in the terminal (normally `http://localhost:5173`).

To create a production frontend build:

```bash
npm run build
npm run preview
```

## Included modules

Dashboard, Students, Departments, Faculty, Courses, Subjects, Classrooms, Enrollments, Fees, Examinations, Results, Library, Attendance, Assignments and Hostel.

## Features

- Responsive admin dashboard and sidebar navigation.
- Separate page for each database table.
- Search and pagination.
- Add, edit and delete records in mock mode.
- LocalStorage persistence in the browser.
- API endpoint contract in `docs/API_ENDPOINTS.md`.
- Mock data shaped around the submitted database columns.

## Project structure

```text
SMS_React_Vite/
├── database/
│   └── schema.sql
├── docs/
│   └── API_ENDPOINTS.md
├── src/
│   ├── api/
│   │   ├── config.js
│   │   └── mockStore.js
│   ├── components/
│   │   ├── Modal.jsx
│   │   └── Sidebar.jsx
│   ├── data/
│   │   └── modules.js
│   ├── pages/
│   │   ├── Dashboard.jsx
│   │   └── ModulePage.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── styles.css
├── .env.example
├── index.html
├── package.json
└── vite.config.js
```

## How mock mode works

The browser stores preview records under `campusflow_sms_mock_v1` in LocalStorage. You can add, edit, search, paginate and delete sample records. Use **Reset demo data** in the footer to restore initial sample data.

This is not a real database and does not validate all MySQL constraints. It is only for frontend demonstration.

## Notes before backend integration

Review the SQL schema with your teacher before changing it. Some fields and relationships may need normalization, such as `DEPARTMENT.student_name`, marks stored in `subjects`, `CLASSROOM.student_id`, and `LIBRARY.fine` being text.
