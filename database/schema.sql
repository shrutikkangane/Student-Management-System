-- CampusFlow application schema. Existing academic tables are retained.
CREATE DATABASE IF NOT EXISTS SMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE SMS;

-- Authentication tables are separate from student/faculty records because the
-- original schema contains no account identity or role model.
CREATE TABLE IF NOT EXISTS user_account (
  account_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(254) NOT NULL UNIQUE,
  phone VARCHAR(32) NULL,
  password_hash VARCHAR(255) NOT NULL,
  terms_accepted_at DATETIME NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS auth_session (
  session_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  account_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_auth_session_account FOREIGN KEY (account_id) REFERENCES user_account(account_id) ON DELETE CASCADE,
  INDEX idx_auth_session_expiry (expires_at)
);

CREATE TABLE IF NOT EXISTS password_reset_token (
  reset_id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  account_id BIGINT UNSIGNED NOT NULL,
  token_hash CHAR(64) NOT NULL UNIQUE,
  expires_at DATETIME NOT NULL,
  used_at DATETIME NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_reset_token_account FOREIGN KEY (account_id) REFERENCES user_account(account_id) ON DELETE CASCADE,
  INDEX idx_reset_token_expiry (expires_at)
);

CREATE TABLE IF NOT EXISTS DEPARTMENT (
  dept_id INT PRIMARY KEY,
  student_name VARCHAR(50),
  dept_name VARCHAR(100) NOT NULL,
  total_students INT CHECK (total_students >= 0),
  total_faculty INT,
  feedback FLOAT,
  budget DECIMAL(10,2),
  hod_name VARCHAR(50)
);

CREATE TABLE IF NOT EXISTS student (
  student_id INT PRIMARY KEY,
  name VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone BIGINT UNIQUE,
  dob DATE,
  dept_id INT NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES DEPARTMENT(dept_id),
  age INT CHECK (age >= 18),
  gender VARCHAR(10) DEFAULT 'other'
);

CREATE TABLE IF NOT EXISTS faculty (
  faculty_id INT PRIMARY KEY,
  dept_id INT NOT NULL,
  FOREIGN KEY (dept_id) REFERENCES DEPARTMENT(dept_id),
  faculty_name VARCHAR(50) NOT NULL,
  email VARCHAR(100) UNIQUE,
  phone BIGINT,
  salary DECIMAL(10,2),
  joining_date DATE
);

CREATE TABLE IF NOT EXISTS COURSE (
  course_id INT PRIMARY KEY,
  course_Name VARCHAR(10) NOT NULL,
  COURSE_CODE VARCHAR(20) UNIQUE NOT NULL,
  FEES INT CHECK (FEES > 0),
  INSTRUCTOR_NAME VARCHAR(50) NOT NULL,
  TOTAL_STUDENTS INT DEFAULT 0
);

CREATE TABLE IF NOT EXISTS subjects (
  subject_id INT PRIMARY KEY,
  subject_name VARCHAR(50) UNIQUE,
  student_name VARCHAR(50) NOT NULL,
  faculty_name VARCHAR(50),
  marks DECIMAL(5,2),
  semester INT,
  student_id INT NOT NULL,
  lec_time INT DEFAULT 1 CHECK (lec_time > 0),
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  faculty_id INT NOT NULL,
  course_id INT NOT NULL,
  FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id),
  FOREIGN KEY (course_id) REFERENCES COURSE(course_id)
);

CREATE TABLE IF NOT EXISTS CLASSROOM (
  CLASS_ID INT PRIMARY KEY,
  student_id INT NOT NULL,
  CLASS_NAME VARCHAR(20) NOT NULL,
  ROOM_NUMBER INT UNIQUE,
  BUILDING_NAME VARCHAR(50) NOT NULL,
  CAPACITY INT CHECK (CAPACITY > 0),
  FLOOR_NUMBER INT CHECK (FLOOR_NUMBER >= 0),
  COURSE_NAME VARCHAR(50) NOT NULL,
  FOREIGN KEY (student_id) REFERENCES student(student_id)
);

CREATE TABLE IF NOT EXISTS enrollment (
  enrollment_id INT PRIMARY KEY,
  student_name VARCHAR(20) NOT NULL,
  applying_date DATE,
  course_id INT NOT NULL,
  semester INT,
  student_id INT NOT NULL,
  fees_paid BOOL,
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  FOREIGN KEY (course_id) REFERENCES COURSE(course_id),
  UNIQUE(student_id, course_id)
);

CREATE TABLE IF NOT EXISTS fees (
  fees_id INT PRIMARY KEY,
  student_name VARCHAR(20) NOT NULL,
  student_id INT,
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  amount INT DEFAULT 101010,
  fees_paid BOOL,
  course_name VARCHAR(20),
  payment_date DATE,
  payment_method VARCHAR(20) NOT NULL CHECK (payment_method IN ('upi','debit card','cash','net banking'))
);

CREATE TABLE IF NOT EXISTS Examination (
  exam_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  exam_name VARCHAR(100) NOT NULL,
  subject_id INT NOT NULL,
  exam_date DATE,
  total_marks INT NOT NULL,
  passing_marks INT NOT NULL,
  exam_type VARCHAR(50),
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
);

CREATE TABLE IF NOT EXISTS Result (
  result_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  exam_id INT NOT NULL,
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  FOREIGN KEY (exam_id) REFERENCES Examination(exam_id),
  student_Fname VARCHAR(200) NOT NULL,
  student_Lname VARCHAR(200) NOT NULL,
  Student_department VARCHAR(200),
  Semester VARCHAR(200),
  Subject_name VARCHAR(200) NOT NULL,
  marks_obtained DECIMAL,
  max_marks INT,
  Grade VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS Library (
  issue_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  book_title VARCHAR(150) NOT NULL,
  isbn VARCHAR(200),
  issue_date DATE NOT NULL,
  due_date DATE NOT NULL,
  return_status VARCHAR(200),
  fine VARCHAR(200)
);

CREATE TABLE IF NOT EXISTS Attendance (
  attendance_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  subject_id INT NOT NULL,
  attendance_date DATE NOT NULL,
  status VARCHAR(20) DEFAULT 'Present',
  total_lectures INT CHECK (total_lectures >= 0),
  remarks VARCHAR(100),
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id)
);

CREATE TABLE IF NOT EXISTS Assignment (
  assignment_id INT PRIMARY KEY,
  subject_id INT NOT NULL,
  faculty_id INT NOT NULL,
  assignment_name VARCHAR(100) NOT NULL,
  description TEXT,
  assigned_date DATE NOT NULL,
  submission_date DATE,
  total_marks DECIMAL(5,2) CHECK (total_marks > 0),
  status VARCHAR(20) DEFAULT 'Pending',
  FOREIGN KEY (subject_id) REFERENCES subjects(subject_id),
  FOREIGN KEY (faculty_id) REFERENCES faculty(faculty_id)
);

CREATE TABLE IF NOT EXISTS Hostel (
  hostel_id INT PRIMARY KEY,
  student_id INT NOT NULL,
  hostel_name VARCHAR(100) NOT NULL,
  room_number INT NOT NULL,
  room_type VARCHAR(30) DEFAULT 'Single',
  monthly_fees DECIMAL(10,2) CHECK (monthly_fees > 0),
  joining_date DATE NOT NULL,
  hostel_status VARCHAR(20) DEFAULT 'Active',
  FOREIGN KEY (student_id) REFERENCES student(student_id),
  UNIQUE(student_id)
);
