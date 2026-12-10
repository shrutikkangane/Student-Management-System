const USERS_KEY = 'campusflow_demo_users_v1'
const SESSION_KEY = 'campusflow_demo_session_v1'
const RESET_KEY = 'campusflow_demo_password_resets_v1'
const PASSWORD_ITERATIONS = 150_000

function storage() {
  try {
    if (typeof localStorage === 'undefined') throw new Error('Browser storage is unavailable.')
    return localStorage
  } catch {
    throw new Error('CampusFlow demo mode needs browser LocalStorage. Enable site storage and try again.')
  }
}

function readList(key) {
  const value = storage().getItem(key)
  if (!value) return []
  try {
    const parsed = JSON.parse(value)
    return Array.isArray(parsed) ? parsed : []
  } catch {
    throw new Error('CampusFlow demo data could not be read. Clear this site’s CampusFlow demo storage and try again.')
  }
}

function writeList(key, value) {
  try { storage().setItem(key, JSON.stringify(value)) }
  catch { throw new Error('CampusFlow could not save demo data in LocalStorage. Check available browser storage and try again.') }
}

function randomHex(byteCount = 16) {
  const bytes = new Uint8Array(byteCount)
  globalThis.crypto.getRandomValues(bytes)
  return [...bytes].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map(byte => byte.toString(16).padStart(2, '0')).join('')
}

async function sha256(value) {
  const data = new TextEncoder().encode(value)
  return bytesToHex(await globalThis.crypto.subtle.digest('SHA-256', data))
}

async function hashPassword(password, salt) {
  if (!globalThis.crypto?.subtle) throw new Error('Demo authentication requires a modern browser on localhost or HTTPS.')
  const key = await globalThis.crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const bits = await globalThis.crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: new TextEncoder().encode(salt), iterations: PASSWORD_ITERATIONS }, key, 256)
  return bytesToHex(bits)
}

function profile(user) {
  return { id: user.id, name: user.fullName, fullName: user.fullName, email: user.email || '', phone: user.phone || '', demo: true, guest: Boolean(user.guest) }
}

function findUser(email) {
  const normalized = String(email || '').trim().toLowerCase()
  return readList(USERS_KEY).find(user => user.email === normalized)
}

async function saveSession(user, rememberMe = false) {
  const duration = rememberMe ? 30 * 24 * 60 * 60 * 1000 : 12 * 60 * 60 * 1000
  const session = { userId: user.id, createdAt: Date.now(), expiresAt: Date.now() + duration, ...(user.guest ? { guest: true, fullName: user.fullName } : {}) }
  try { storage().setItem(SESSION_KEY, JSON.stringify(session)) }
  catch { throw new Error('CampusFlow could not save your demo session. Check available browser storage and try again.') }
  return profile(user)
}

export const demoAuthService = {
  async continueAsGuest() {
    const guest = { id: `guest-${randomHex(16)}`, fullName: 'CampusFlow Guest', guest: true }
    return saveSession(guest)
  },

  async register({ fullName, email, phone, password, termsAccepted }) {
    const name = String(fullName || '').trim()
    const normalizedEmail = String(email || '').trim().toLowerCase()
    const normalizedPhone = String(phone || '').trim()
    if (name.length < 2) throw new Error('Enter your full name.')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('Enter a valid email address.')
    if (!/^\+?[\d\s().-]{7,32}$/.test(normalizedPhone) || normalizedPhone.replace(/\D/g, '').length < 7) throw new Error('Enter a valid phone number.')
    if (typeof password !== 'string' || password.length < 10 || new TextEncoder().encode(password).length > 72) throw new Error('Use a password between 10 and 72 bytes.')
    if (!termsAccepted) throw new Error('Accept the terms and conditions to create an account.')

    const users = readList(USERS_KEY)
    if (users.some(user => user.email === normalizedEmail)) throw new Error('An account with that email already exists on this device.')
    const salt = randomHex(16)
    const user = { id: globalThis.crypto.randomUUID?.() || randomHex(16), fullName: name, email: normalizedEmail, phone: normalizedPhone, passwordSalt: salt, passwordHash: await hashPassword(password, salt), createdAt: new Date().toISOString() }
    writeList(USERS_KEY, [...users, user])
    return profile(user)
  },

  async login({ email, password, rememberMe = false }) {
    const user = findUser(email)
    if (!user || typeof password !== 'string') throw new Error('Email or password is incorrect. Create a demo account first if this is your first visit.')
    const candidate = await hashPassword(password, user.passwordSalt)
    if (candidate !== user.passwordHash) throw new Error('Email or password is incorrect.')
    return saveSession(user, rememberMe)
  },

  currentUser() {
    const serialized = storage().getItem(SESSION_KEY)
    if (!serialized) return null
    let session
    try { session = JSON.parse(serialized) } catch { storage().removeItem(SESSION_KEY); return null }
    if (!session?.userId || !Number.isFinite(session.expiresAt) || session.expiresAt <= Date.now()) {
      storage().removeItem(SESSION_KEY)
      return null
    }
    if (session.guest) return profile({ id: session.userId, fullName: session.fullName || 'CampusFlow Guest', guest: true })
    const user = readList(USERS_KEY).find(item => item.id === session.userId)
    if (!user) { storage().removeItem(SESSION_KEY); return null }
    return profile(user)
  },

  logout() {
    storage().removeItem(SESSION_KEY)
    return Promise.resolve({ message: 'Signed out of this demo on this device.' })
  },

  async requestPasswordReset(email) {
    const user = findUser(email)
    if (!user) return { message: 'If a demo account matches that email, a local password-reset link is available.' }
    const token = randomHex(32)
    const tokens = readList(RESET_KEY).filter(item => item.expiresAt > Date.now())
    tokens.push({ userId: user.id, tokenHash: await sha256(token), expiresAt: Date.now() + 30 * 60 * 1000 })
    writeList(RESET_KEY, tokens)
    return { message: 'Demo reset link created locally. It expires in 30 minutes and is not emailed.', demoResetUrl: `/reset-password?token=${encodeURIComponent(token)}` }
  },

  async resetPassword({ token, password }) {
    if (typeof password !== 'string' || password.length < 10 || new TextEncoder().encode(password).length > 72) throw new Error('Use a password between 10 and 72 bytes.')
    const tokenHash = await sha256(String(token || ''))
    const tokens = readList(RESET_KEY)
    const matchIndex = tokens.findIndex(item => item.tokenHash === tokenHash && item.expiresAt > Date.now())
    if (matchIndex < 0) throw new Error('This demo reset link is invalid or has expired. Request a new link.')
    const users = readList(USERS_KEY)
    const userIndex = users.findIndex(item => item.id === tokens[matchIndex].userId)
    if (userIndex < 0) throw new Error('The demo account for this reset link no longer exists.')
    const salt = randomHex(16)
    users[userIndex] = { ...users[userIndex], passwordSalt: salt, passwordHash: await hashPassword(password, salt) }
    tokens.splice(matchIndex, 1)
    writeList(USERS_KEY, users)
    writeList(RESET_KEY, tokens)
    storage().removeItem(SESSION_KEY)
    return { message: 'Demo password updated locally. Sign in with the new password.' }
  }
}
