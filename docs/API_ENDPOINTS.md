# SMS API Endpoint Contract (Documentation Only)

**Current project phase:** frontend only. These routes are a proposed contract for future backend integration. No API server is included or started.

Base URL (future): `http://localhost:5000/api`

| Database table | Collection endpoint | Item endpoint | Planned operations |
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

## Example future request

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
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "student_id": 1004,
    "name": "Sample Student"
  }
}
```

## Frontend field mapping

The form fields in `src/data/modules.js` are based on the supplied SQL column names. Foreign-key fields currently accept IDs as text/number inputs in the mock UI. In a later integration phase, they can be replaced with dropdowns populated from related records.
