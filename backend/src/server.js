import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import cookieParser from 'cookie-parser'
import authRouter, { requireUser } from './auth.js'
import recordsRouter from './records.js'
import { pool } from './db.js'

const app = express()
const origin = process.env.FRONTEND_ORIGIN || 'http://localhost:5173'
if (process.env.NODE_ENV === 'production') {
  const required = ['MYSQL_PASSWORD','SMTP_HOST','SMTP_USER','SMTP_PASSWORD','SMTP_FROM']
  const missing = required.filter(name => !process.env[name])
  if (missing.length || process.env.SESSION_COOKIE_SECURE !== 'true' || process.env.RESET_LINK_CONSOLE === 'true' || !origin.startsWith('https://')) {
    throw new Error(`Production configuration is incomplete: ${[...missing, ...(process.env.SESSION_COOKIE_SECURE !== 'true' ? ['SESSION_COOKIE_SECURE=true'] : []), ...(process.env.RESET_LINK_CONSOLE === 'true' ? ['RESET_LINK_CONSOLE=false'] : []), ...(!origin.startsWith('https://') ? ['HTTPS FRONTEND_ORIGIN'] : [])].join(', ')}`)
  }
}
app.disable('x-powered-by')
app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false)
app.use(helmet())
app.use(cors({ origin, credentials: true, methods: ['GET','POST','PUT','DELETE','OPTIONS'], allowedHeaders: ['Content-Type','Authorization'] }))
app.use(express.json({ limit: '1mb' }))
app.use(cookieParser())
app.use((req, res, next) => {
  if (!['GET','HEAD','OPTIONS'].includes(req.method) && req.headers.origin && req.headers.origin !== origin) {
    return res.status(403).json({ message: 'Request origin is not allowed.' })
  }
  next()
})
app.get('/health', async (_req,res) => { try { await pool.query('SELECT 1'); res.json({ status: 'ok', database: 'connected' }) } catch { res.status(503).json({ status: 'error', database: 'unavailable' }) } })
app.use('/api/auth', authRouter)

// The schema's academic tables do not define account ownership or tenant boundaries.
// Keep them unexposed until a permission model exists; authentication alone is insufficient authorization.
app.use('/api', recordsRouter)

app.use((err, _req, res, _next) => {
  console.error('API request failed:', err?.code || err?.name || 'unknown error')
  if (err?.code === 'ER_DUP_ENTRY') return res.status(409).json({ message: 'A record with that value already exists.' })
  res.status(500).json({ message: 'The server could not complete this request.' })
})

const port = Number(process.env.PORT) || 5000
app.listen(port, () => console.log(`CampusFlow API listening on http://localhost:${port}`))
