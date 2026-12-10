export const modules = {
  Dashboard: { label: 'Dashboard', icon: 'LayoutDashboard' },
  Students: {
    label: 'Students', icon: 'GraduationCap', fields: [
      ['student_id','Student ID','number'],['name','Full name','text'],['email','Email','email'],
      ['phone','Phone','tel'],['dob','Date of birth','date'],['dept_id','Department ID','number'],
      ['age','Age','number'],['gender','Gender','select',['Male','Female','Other']]
    ],

  },
  Departments: {label:'Departments',icon:'Building2',fields:[
    ['dept_id','Department ID','number'],['student_name','Student name (schema field)','text'],['dept_name','Department name','text'],
    ['total_students','Total students','number'],['total_faculty','Total faculty','number'],['feedback','Feedback','number'],
    ['budget','Budget','number'],['hod_name','HOD name','text']
  ],},
  Faculty: {label:'Faculty',icon:'Users',fields:[
    ['faculty_id','Faculty ID','number'],['dept_id','Department ID','number'],['faculty_name','Faculty name','text'],
    ['email','Email','email'],['phone','Phone','tel'],['salary','Salary','number'],['joining_date','Joining date','date']
  ],},
  Courses: {label:'Courses',icon:'BookOpen',fields:[
    ['course_id','Course ID','number'],['course_Name','Course name','text'],['COURSE_CODE','Course code','text'],
    ['FEES','Fees','number'],['INSTRUCTOR_NAME','Instructor name','text'],['TOTAL_STUDENTS','Total students','number']
  ],},
  Subjects: {label:'Subjects',icon:'LibraryBig',fields:[
    ['subject_id','Subject ID','number'],['subject_name','Subject name','text'],['student_name','Student name','text'],
    ['faculty_name','Faculty name','text'],['marks','Marks','number'],['semester','Semester','number'],
    ['student_id','Student ID','number'],['lec_time','Lecture time','number'],['faculty_id','Faculty ID','number'],['course_id','Course ID','number']
  ],},
  Classrooms: {label:'Classrooms',icon:'School',fields:[
    ['class_id','Class ID','number'],['student_id','Student ID','number'],['class_name','Class name','text'],
    ['room_number','Room number','number'],['building_name','Building name','text'],['capacity','Capacity','number'],
    ['floor_number','Floor number','number'],['course_name','Course name','text']
  ],},
  Enrollments: {label:'Enrollments',icon:'ClipboardList',fields:[
    ['enrollment_id','Enrollment ID','number'],['student_name','Student name','text'],['applying_date','Applying date','date'],
    ['course_id','Course ID','number'],['semester','Semester','number'],['student_id','Student ID','number'],['fees_paid','Fees paid','select',['Yes','No']]
  ],},
  Fees: {label:'Fees',icon:'IndianRupee',fields:[
    ['fees_id','Fees ID','number'],['student_name','Student name','text'],['student_id','Student ID','number'],
    ['amount','Amount','number'],['fees_paid','Fees paid','select',['Yes','No']],['course_name','Course name','text'],
    ['payment_date','Payment date','date'],['payment_method','Payment method','select',['upi','debit card','cash','net banking']]
  ],},
  Examinations: {label:'Examinations',icon:'FilePenLine',fields:[
    ['exam_id','Exam ID','number'],['student_id','Student ID','number'],['exam_name','Exam name','text'],
    ['subject_id','Subject ID','number'],['exam_date','Exam date','date'],['total_marks','Total marks','number'],
    ['passing_marks','Passing marks','number'],['exam_type','Exam type','text']
  ],},
  Results: {label:'Results',icon:'ChartNoAxesColumn',fields:[
    ['result_id','Result ID','number'],['student_id','Student ID','number'],['exam_id','Exam ID','number'],
    ['student_Fname','First name','text'],['student_Lname','Last name','text'],['Student_department','Department','text'],
    ['Semester','Semester','text'],['Subject_name','Subject','text'],['marks_obtained','Marks obtained','number'],
    ['max_marks','Maximum marks','number'],['Grade','Grade','text']
  ],},
  Library: {label:'Library',icon:'BookMarked',fields:[
    ['issue_id','Issue ID','number'],['student_id','Student ID','number'],['book_title','Book title','text'],
    ['isbn','ISBN','text'],['issue_date','Issue date','date'],['due_date','Due date','date'],
    ['return_status','Return status','text'],['fine','Fine','text']
  ],},
  Attendance: {label:'Attendance',icon:'CalendarCheck',fields:[
    ['attendance_id','Attendance ID','number'],['student_id','Student ID','number'],['subject_id','Subject ID','number'],
    ['attendance_date','Attendance date','date'],['status','Status','select',['Present','Absent','Late']],
    ['total_lectures','Total lectures','number'],['remarks','Remarks','text']
  ],},
  Assignments: {label:'Assignments',icon:'ClipboardCheck',fields:[
    ['assignment_id','Assignment ID','number'],['subject_id','Subject ID','number'],['faculty_id','Faculty ID','number'],
    ['assignment_name','Assignment name','text'],['description','Description','text'],['assigned_date','Assigned date','date'],
    ['submission_date','Submission date','date'],['total_marks','Total marks','number'],['status','Status','select',['Pending','Submitted','Late']]
  ],},
  Hostel: {label:'Hostel',icon:'House',fields:[
    ['hostel_id','Hostel ID','number'],['student_id','Student ID','number'],['hostel_name','Hostel name','text'],
    ['room_number','Room number','number'],['room_type','Room type','select',['Single','Double','Shared']],
    ['monthly_fees','Monthly fees','number'],['joining_date','Joining date','date'],
    ['hostel_status','Hostel status','select',['Active','Inactive']]
  ],}
}

export const moduleNames = Object.keys(modules).filter(name => name !== 'Dashboard')
export const navGroups = [
  {title:'OVERVIEW', items:['Dashboard']},
  {title:'ACADEMIC MANAGEMENT', items:['Students','Departments','Faculty','Courses','Subjects','Classrooms']},
  {title:'STUDENT SERVICES', items:['Enrollments','Fees','Attendance','Assignments','Examinations','Results','Library','Hostel']}
]
