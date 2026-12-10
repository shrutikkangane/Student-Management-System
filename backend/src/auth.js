import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { createHash, randomBytes } from 'node:crypto'
import rateLimit from 'express-rate-limit'
import nodemailer from 'nodemailer'
import { pool } from './db.js'

const router = Router()
const cookieName = process.env.SESSION_COOKIE_NAME || 'campusflow_session'
const hashToken = value => createHash('sha256').update(value).digest('hex')
const safeUser = row => ({ id: String(row.account_id), name: row.full_name, email: row.email, phone: row.phone || '' })
const cookieOptions = (maxAge) => ({ httpOnly: true, secure: process.env.SESSION_COOKIE_SECURE === 'true', sameSite: process.env.SESSION_SAME_SITE || 'lax', path: '/api', ...(maxAge ? { maxAge } : {}) })
const limited = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: true, legacyHeaders: false, message: { message: 'Too many attempts. Please try again later.' } })
const text = (value, max = 200) => typeof value === 'string' ? value.trim().slice(0, max) : ''
const validEmail = value => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
const validatePassword = value => typeof value === 'string' && value.length >= 10 && Buffer.byteLength(value, 'utf8') <= 72

export async function requireUser(req, res, next) {
  try {
    const token = req.cookies?.[cookieName]
    if (!token) return res.status(401).json({ message: 'Authentication required.' })
    const [rows] = await pool.execute(`SELECT a.account_id, a.full_name, a.email, a.phone FROM auth_session s JOIN user_account a ON a.account_id=s.account_id WHERE s.token_hash=? AND s.expires_at > UTC_TIMESTAMP() AND a.is_active=1`, [hashToken(token)])
    if (!rows.length) return res.status(401).json({ message: 'Authentication required.' })
    req.user = safeUser(rows[0])
    next()
  } catch (error) { next(error) }
}

router.post('/register', limited, async (req, res, next) => {
  const fullName = text(req.body?.fullName, 120), email = text(req.body?.email, 254).toLowerCase(), phone = text(req.body?.phone, 32), password = req.body?.password
  const validPhone = /^\+?[\d\s().-]{7,32}$/.test(phone) && phone.replace(/\D/g, '').length >= 7
  if (fullName.length < 2 || !validEmail(email) || !validPhone || !validatePassword(password) || req.body?.termsAccepted !== true) return res.status(400).json({ message: 'Enter a valid name, email and phone number, use a password of at least 10 characters, and accept the terms.' })
  try {
    const [existing] = await pool.execute('SELECT account_id FROM user_account WHERE email=?', [email])
    if (existing.length) return res.status(409).json({ message: 'An account with that email already exists.' })
    const passwordHash = await bcrypt.hash(password, 12)
    const [created] = await pool.execute('INSERT INTO user_account (full_name,email,phone,password_hash,terms_accepted_at) VALUES (?,?,?,?,UTC_TIMESTAMP())', [fullName, email, phone || null, passwordHash])
    const [rows] = await pool.execute('SELECT account_id,full_name,email,phone FROM user_account WHERE account_id=?', [created.insertId])
    res.status(201).json({ user: safeUser(rows[0]) })
  } catch (error) { next(error) }
})

router.post('/login', limited, async (req, res, next) => {
  const email = text(req.body?.email, 254).toLowerCase(), password = req.body?.password
  try {
    const [rows] = await pool.execute('SELECT account_id,full_name,email,phone,password_hash,is_active FROM user_account WHERE email=?', [email])
    const valid = rows.length && rows[0].is_active && await bcrypt.compare(typeof password === 'string' ? password : '', rows[0].password_hash)
    if (!valid) return res.status(401).json({ message: 'Email or password is incorrect.' })
    const rawToken = randomBytes(32).toString('base64url')
    const remember = req.body?.rememberMe === true
    const expiresMs = remember ? Number(process.env.REMEMBER_DAYS || 30) * 86400000 : Number(process.env.SESSION_HOURS || 12) * 3600000
    await pool.execute('INSERT INTO auth_session (account_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? SECOND))', [rows[0].account_id, hashToken(rawToken), Math.floor(expiresMs / 1000)])
    res.cookie(cookieName, rawToken, cookieOptions(expiresMs))
    res.json({ user: safeUser(rows[0]) })
  } catch (error) { next(error) }
})

router.get('/me', requireUser, (req, res) => res.json({ user: req.user }))

router.post('/logout', async (req, res, next) => {
  try {
    const token = req.cookies?.[cookieName]
    if (token) await pool.execute('DELETE FROM auth_session WHERE token_hash=?', [hashToken(token)])
    res.clearCookie(cookieName, cookieOptions())
    res.json({ message: 'Signed out.' })
  } catch (error) { next(error) }
})

router.post('/forgot-password', limited, async (req, res, next) => {
  const email = text(req.body?.email, 254).toLowerCase()
  if (!validEmail(email)) return res.status(400).json({ message: 'Enter a valid email address.' })
  try {
    const [rows] = await pool.execute('SELECT account_id,email FROM user_account WHERE email=? AND is_active=1', [email])
    if (rows.length) {
      const token = randomBytes(32).toString('base64url')
      const expires = Number(process.env.RESET_TOKEN_MINUTES || 30)
      await pool.execute('INSERT INTO password_reset_token (account_id,token_hash,expires_at) VALUES (?,?,DATE_ADD(UTC_TIMESTAMP(), INTERVAL ? MINUTE))', [rows[0].account_id, hashToken(token), expires])
      const resetUrl = new URL(`/reset-password?token=${encodeURIComponent(token)}`, process.env.FRONTEND_BASE_URL || 'http://localhost:5173').toString()
      if (process.env.RESET_LINK_CONSOLE === 'true' && process.env.NODE_ENV !== 'production') console.info(`[DEVELOPMENT ONLY] Password reset link for ${email}: ${resetUrl}`)
      else {
        const transport = nodemailer.createTransport({ host: process.env.SMTP_HOST, port: Number(process.env.SMTP_PORT || 587), secure: process.env.SMTP_SECURE === 'true', auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD } })
        await transport.sendMail({ from: process.env.SMTP_FROM, to: email, subject: 'Reset your CampusFlow password', text: `Use this one-time link within ${expires} minutes: ${resetUrl}` })
      }
    }
    res.status(202).json({ message: 'If an account matches that email, password reset instructions will be sent.' })
  } catch (error) { next(error) }
})

router.post('/reset-password', limited, async (req, res, next) => {
  const token = text(req.body?.token, 200), password = req.body?.password
  if (!token || !validatePassword(password)) return res.status(400).json({ message: 'Use a valid reset link and a password of at least 10 characters.' })
  const connection = await pool.getConnection()
  try {
    await connection.beginTransaction()
    const [rows] = await connection.execute('SELECT reset_id,account_id FROM password_reset_token WHERE token_hash=? AND expires_at>UTC_TIMESTAMP() AND used_at IS NULL FOR UPDATE', [hashToken(token)])
    if (!rows.length) { await connection.rollback(); return res.status(400).json({ message: 'This password reset link is invalid or has expired.' }) }
    const passwordHash = await bcrypt.hash(password, 12)
    await connection.execute('UPDATE user_account SET password_hash=? WHERE account_id=?', [passwordHash, rows[0].account_id])
    await connection.execute('UPDATE password_reset_token SET used_at=UTC_TIMESTAMP() WHERE reset_id=?', [rows[0].reset_id])
    await connection.execute('DELETE FROM auth_session WHERE account_id=?', [rows[0].account_id])
    await connection.commit()
    res.json({ message: 'Password reset. You can now sign in with your new password.' })
  } catch (error) { await connection.rollback(); next(error) } finally { connection.release() }
})

export default router
