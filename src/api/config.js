export const API_CONFIG = Object.freeze({
  useSeedData: import.meta.env.VITE_ENABLE_SEED_DATA !== 'false',
  baseUrl: (import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api').replace(/\/$/, ''),
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS) || 10000
})

export const AUTH_CONFIG = Object.freeze({
  demoAuthEnabled: API_CONFIG.useSeedData && import.meta.env.VITE_DEMO_AUTH !== 'false'
})

export const ENDPOINTS = {
  Departments:'/departments', Students:'/students', Faculty:'/faculty', Courses:'/courses',
  Subjects:'/subjects', Classrooms:'/classrooms', Enrollments:'/enrollments', Fees:'/fees',
  Examinations:'/examinations', Results:'/results', Library:'/library',
  Attendance:'/attendance', Assignments:'/assignments', Hostel:'/hostels'
}

export const AUTH_ENDPOINTS = Object.freeze({
  login: '/auth/login',
  register: '/auth/register',
  logout: '/auth/logout',
  session: '/auth/me',
  forgotPassword: '/auth/forgot-password',
  resetPassword: '/auth/reset-password'
})
