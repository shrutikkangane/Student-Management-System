import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { API_CONFIG, AUTH_CONFIG } from '../api/config'
import { setAccessToken } from '../api/apiClient'
import { authService } from './authService'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    let mounted = true
    async function restoreSession() {
      if (API_CONFIG.useSeedData) {
        let current = null
        try { current = await authService.currentUser() } catch { /* Invalid or unavailable demo storage stays signed out. */ }
        if (mounted) { setUser(current); setChecking(false) }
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
      if (API_CONFIG.useSeedData) authService.logout().catch(() => {})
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
  const continueAsGuest = useCallback(async () => {
    if (!API_CONFIG.useSeedData || !AUTH_CONFIG.demoAuthEnabled) throw new Error('Guest demo access is unavailable in API mode.')
    const guest = await authService.continueAsGuest()
    setUser(guest)
    return guest
  }, [])
  const logout = useCallback(async () => {
    const currentUser = user
    setUser(null)
    setAccessToken(null)
    if (API_CONFIG.useSeedData) { await authService.logout(); return }
    try { await authService.logout() } catch { /* The local session is cleared even if the server is unreachable. */ }
  }, [user])

  const value = useMemo(() => ({
    user, checking, demoAuthEnabled: AUTH_CONFIG.demoAuthEnabled,
    login, register, continueAsGuest, logout,
    requestPasswordReset: authService.requestPasswordReset,
    resetPassword: authService.resetPassword
  }), [user, checking, login, register, continueAsGuest, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth must be used inside AuthProvider.')
  return value
}
