import { API_CONFIG } from './config'

let accessToken = null
export function setAccessToken(token) { accessToken = token || null }

export class ApiError extends Error {
  constructor(message, { status, cause } = {}) {
    super(message, { cause })
    this.name = 'ApiError'
    this.status = status
  }
}

export async function request(path, { method = 'GET', body, headers = {}, signal } = {}) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), API_CONFIG.timeoutMs)
  if (signal) signal.addEventListener('abort', () => controller.abort(), { once: true })
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  try {
    const response = await fetch(`${API_CONFIG.baseUrl}${path}`, {
      method,
      signal: controller.signal,
      credentials: 'include',
      headers: {
        ...(body && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        ...headers
      },
      body: body == null ? undefined : isForm ? body : JSON.stringify(body)
    })
    const text = await response.text()
    let data
    try { data = text ? JSON.parse(text) : null } catch { data = text }
    if (!response.ok) {
      if (response.status === 401) {
        setAccessToken(null)
        if (typeof window !== 'undefined') window.dispatchEvent(new Event('campusflow:unauthorized'))
      }
      const message = response.status === 401
        ? 'Your session has expired or you are not authorized. Sign in again to continue.'
        : data?.message || `Request failed (${response.status}).`
      throw new ApiError(message, { status: response.status })
    }
    return data
  } catch (error) {
    if (error instanceof ApiError) throw error
    if (error.name === 'AbortError') throw new ApiError('The request timed out. Please try again.', { cause: error })
    throw new ApiError('Could not reach the backend. Check the API URL, server status, and CORS settings.', { cause: error })
  } finally { clearTimeout(timeout) }
}

export function unwrapList(result) {
  const value = result?.data ?? result?.items ?? result
  if (!Array.isArray(value)) throw new ApiError('The backend returned an unexpected list response.')
  return value
}
