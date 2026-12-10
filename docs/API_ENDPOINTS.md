# CampusFlow REST API Contract

The Express API in `backend/` implements these authenticated routes for `VITE_ENABLE_SEED_DATA=false`. Configure its MySQL environment and start it as described in [`AUTHENTICATION_API.md`](AUTHENTICATION_API.md).

Authentication endpoints and secure cookie requirements are defined separately in [`AUTHENTICATION_API.md`](AUTHENTICATION_API.md).

Default base URL: `http://localhost:5000/api`

| Database table | Collection endpoint | Item endpoint | Operations |
|---|---|---|---|
| DEPARTMENT | `/departments` | `/departments/:dept_id` | GET, POST, PUT, DELETE |
| student | `/students` | `/students/:student_id` | GET, POST, PUT, DELETE |
| faculty | `/faculty` | `/faculty/:faculty_id` | GET, POST, PUT, DELETE |
| COURSE | `/courses` | `/courses/:course_id` | GET, POST, PUT, DELETE |
| subjects | `/subjects` | `/subjects/:subject_id` | GET, POST, PUT, DELETE |
| CLASSROOM | `/classrooms` | `/classrooms/:class_id` | GET, POST, PUT, DELETE |
| enrollment | `/enrollments` | `/enrollments/:enrollment_id` | GET, POST, PUT, DELETE |
| fees | `/fees` | `/fees/:fees_id` | GET, POST, PUT, DELETE |
| Examination | `/examinations` | `/examinations/:exam_id` | GET, POST, PUT, DELETE |
| Result | `/results` | `/results/:result_id` | GET, POST, PUT, DELETE |
| Library | `/library` | `/library/:issue_id` | GET, POST, PUT, DELETE |
| Attendance | `/attendance` | `/attendance/:attendance_id` | GET, POST, PUT, DELETE |
| Assignment | `/assignments` | `/assignments/:assignment_id` | GET, POST, PUT, DELETE |
| Hostel | `/hostels` | `/hostels/:hostel_id` | GET, POST, PUT, DELETE |

## Example request

`POST /api/students`

```json
{
  "student_id": 1004,
  "name": "Sample Student",
  "email": "sample@campus.edu",
  "phone": "9876543213",
  "dob": "2005-03-15",
  "dept_id": 1,
  "age": 21,
  "gender": "Other"
}
```

## Standard response shape

```json
{ "data": [{ "student_id": 1004, "name": "Sample Student" }] }
```

Collection `GET` responses contain a `data` array. Mutations use JSON and return a result envelope; after successful create/update/delete the frontend reloads the relevant collection. All collection endpoints require a valid API session cookie.

## Frontend field mapping

The form fields in `src/data/modules.js` are based on the supplied SQL column names. Foreign-key fields currently accept IDs as text/number inputs. In a later integration phase, they can be replaced with dropdowns populated from related records.
