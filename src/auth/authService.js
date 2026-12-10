import { API_CONFIG, AUTH_CONFIG, AUTH_ENDPOINTS } from '../api/config'
import { request } from '../api/apiClient'
import { demoAuthService } from './demoAuthService'

const unwrapUser = response => response?.user || response?.data?.user || response?.data || response

export const authService = {
  async continueAsGuest() {
    if (!API_CONFIG.useSeedData || !AUTH_CONFIG.demoAuthEnabled) throw new Error('Guest demo access is available only when seed data and demo authentication are enabled.')
    return demoAuthService.continueAsGuest()
  },
  async login({ email, password, rememberMe }) {
    if (API_CONFIG.useSeedData) {
      if (!AUTH_CONFIG.demoAuthEnabled) throw new Error('Demo authentication is disabled. Set VITE_DEMO_AUTH=true for local demo accounts.')
      return demoAuthService.login({ email, password, rememberMe })
    }
    return unwrapUser(await request(AUTH_ENDPOINTS.login, { method: 'POST', body: { email, password, rememberMe } }))
  },
  async register({ fullName, email, phone, password, termsAccepted }) {
    if (API_CONFIG.useSeedData) {
      if (!AUTH_CONFIG.demoAuthEnabled) throw new Error('Demo authentication is disabled. Set VITE_DEMO_AUTH=true for local demo accounts.')
      return demoAuthService.register({ fullName, email, phone, password, termsAccepted })
    }
    return unwrapUser(await request(AUTH_ENDPOINTS.register, { method: 'POST', body: { fullName, email, phone, password, termsAccepted } }))
  },
  async currentUser() {
    if (API_CONFIG.useSeedData) return AUTH_CONFIG.demoAuthEnabled ? demoAuthService.currentUser() : null
    return unwrapUser(await request(AUTH_ENDPOINTS.session))
  },
  logout() {
    if (API_CONFIG.useSeedData) return demoAuthService.logout()
    return request(AUTH_ENDPOINTS.logout, { method: 'POST' })
  },
  requestPasswordReset(email) {
    if (API_CONFIG.useSeedData) {
      if (!AUTH_CONFIG.demoAuthEnabled) throw new Error('Demo authentication is disabled. Set VITE_DEMO_AUTH=true for local demo accounts.')
      return demoAuthService.requestPasswordReset(email)
    }
    return request(AUTH_ENDPOINTS.forgotPassword, { method: 'POST', body: { email } })
  },
  resetPassword({ token, password }) {
    if (API_CONFIG.useSeedData) {
      if (!AUTH_CONFIG.demoAuthEnabled) throw new Error('Demo authentication is disabled. Set VITE_DEMO_AUTH=true for local demo accounts.')
      return demoAuthService.resetPassword({ token, password })
    }
    return request(AUTH_ENDPOINTS.resetPassword, { method: 'POST', body: { token, password } })
  }
}
