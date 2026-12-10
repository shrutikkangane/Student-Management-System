import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_CONFIG, AUTH_CONFIG } from '../api/config'
import { setAccessToken } from '../api/apiClient'
import { authService } from './authService'

const AuthContext = createContext(null)
const DEMO_SESSION_KEY = 'campusflow_demo_only_session'
const demoUser = Object.freeze({ id: 'demo', name: 'Demo Administrator', email: 'demo@campusflow.local', demo: true })

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let mounted = true
    async function restoreSession() {
      if (API_CONFIG.useSeedData) {
        let demoActive = false
        try { demoActive = AUTH_CONFIG.demoAuthEnabled && sessionStorage.getItem(DEMO_SESSION_KEY) === 'active' } catch { /* Storage may be disabled in the browser. */ }
        if (mounted) { setUser(demoActive ? demoUser : null); setChecking(false) }
        return
      }
      try {
        const current = await authService.currentUser()
        if (mounted) setUser(current || null)
      } catch {
        if (mounted) setUser(null)
      } finally {
        if (mounted) setChecking(false)
      }
    }
    restoreSession()
    return () => { mounted = false }
  }, [])

  useEffect(() => {
    const expireSession = () => {
      setUser(null)
      try { if (AUTH_CONFIG.demoAuthEnabled) sessionStorage.removeItem(DEMO_SESSION_KEY) } catch { /* Session storage is optional in demo mode. */ }
    }
    window.addEventListener('campusflow:unauthorized', expireSession)
    return () => window.removeEventListener('campusflow:unauthorized', expireSession)
  }, [])

  const login = useCallback(async credentials => {
    const authenticatedUser = await authService.login(credentials)
    setUser(authenticatedUser)
    return authenticatedUser
  }, [])

  const register = useCallback(input => authService.register(input), [])
  const continueDemo = useCallback(() => {
    if (!AUTH_CONFIG.demoAuthEnabled) throw new Error('Demo access is disabled.')
    sessionStorage.setItem(DEMO_SESSION_KEY, 'active')
    setUser(demoUser)
    return demoUser
  }, [])

  const logout = useCallback(async () => {
    const currentUser = user
    setUser(null)
    setAccessToken(null)
    if (currentUser?.demo) {
      try { sessionStorage.removeItem(DEMO_SESSION_KEY) } catch { /* Session storage is optional in demo mode. */ }
      return
    }
    try { await authService.logout() } catch { /* The local session is cleared even if the server is unreachable. */ }
  }, [user])

  const value = useMemo(() => ({
    user, checking, demoAuthEnabled: AUTH_CONFIG.demoAuthEnabled,
    login, register, continueDemo, logout,
    requestPasswordReset: authService.requestPasswordReset,
    resetPassword: authService.resetPassword
  }), [user, checking, login, register, continueDemo, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider.')
  return value
}
