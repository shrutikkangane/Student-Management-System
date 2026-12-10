import 'dotenv/config'
import mysql from 'mysql2/promise'
import { readFile } from 'node:fs/promises'

const connection = await mysql.createConnection({
  host: process.env.MYSQL_HOST || '127.0.0.1', port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'campusflow', password: process.env.MYSQL_PASSWORD || '',
  multipleStatements: true, dateStrings: true
})
try {
  const schema = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8')
  await connection.query(schema)
  const database = process.env.MYSQL_DATABASE || 'SMS'
  const [termColumns] = await connection.execute('SELECT COLUMN_NAME FROM information_schema.COLUMNS WHERE TABLE_SCHEMA=? AND TABLE_NAME=? AND COLUMN_NAME=?', [database, 'user_account', 'terms_accepted_at'])
  if (!termColumns.length) {
    await connection.query('ALTER TABLE user_account ADD COLUMN terms_accepted_at DATETIME NULL')
    await connection.query('UPDATE user_account SET terms_accepted_at=created_at WHERE terms_accepted_at IS NULL')
    await connection.query('ALTER TABLE user_account MODIFY terms_accepted_at DATETIME NOT NULL')
  }
  console.log(`Database schema applied to ${process.env.MYSQL_DATABASE || 'SMS'}.`)
} finally { await connection.end() }
