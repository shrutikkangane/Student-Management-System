import { AUTH_ENDPOINTS } from '../api/config'
import { request } from '../api/apiClient'

const unwrapUser = response => response?.user || response?.data?.user || response?.data || response

export const authService = {
  async login({ email, password, rememberMe }) {
    return unwrapUser(await request(AUTH_ENDPOINTS.login, { method: 'POST', body: { email, password, rememberMe } }))
  },
  async register({ fullName, email, phone, password, termsAccepted }) {
    return unwrapUser(await request(AUTH_ENDPOINTS.register, { method: 'POST', body: { fullName, email, phone, password, termsAccepted } }))
  },
  async currentUser() {
    return unwrapUser(await request(AUTH_ENDPOINTS.session))
  },
  logout() {
    return request(AUTH_ENDPOINTS.logout, { method: 'POST' })
  },
  requestPasswordReset(email) {
    return request(AUTH_ENDPOINTS.forgotPassword, { method: 'POST', body: { email } })
  },
  resetPassword({ token, password }) {
    return request(AUTH_ENDPOINTS.resetPassword, { method: 'POST', body: { token, password } })
  }
}
