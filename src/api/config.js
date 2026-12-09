// API contract only: no server is started or called in this frontend-only assignment.
export const API_CONFIG = {
  mode: import.meta.env.VITE_USE_MOCK_API === 'false' ? 'future-live' : 'mock',
  baseUrl: import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
}

export const ENDPOINTS = {
  departments:'/departments', students:'/students', faculty:'/faculty', courses:'/courses',
  subjects:'/subjects', classrooms:'/classrooms', enrollments:'/enrollments', fees:'/fees',
  examinations:'/examinations', results:'/results', library:'/library',
  attendance:'/attendance', assignments:'/assignments', hostels:'/hostels'
}
