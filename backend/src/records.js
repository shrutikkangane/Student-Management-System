import { Router } from 'express'
import { requireUser } from './auth.js'
import { pool } from './db.js'

const router = Router()
// Explicit allowlist: URLs and request bodies never choose SQL identifiers.
const collections = {
  departments: ['DEPARTMENT','dept_id'], students: ['student','student_id'], faculty: ['faculty','faculty_id'],
  courses: ['COURSE','course_id'], subjects: ['subjects','subject_id'], classrooms: ['CLASSROOM','CLASS_ID'],
  enrollments: ['enrollment','enrollment_id'], fees: ['fees','fees_id'], examinations: ['Examination','exam_id'],
  results: ['Result','result_id'], library: ['Library','issue_id'], attendance: ['Attendance','attendance_id'],
  assignments: ['Assignment','assignment_id'], hostels: ['Hostel','hostel_id']
}
const columnCache = new Map()
async function columns(table) {
  if (!columnCache.has(table)) {
    const [rows] = await pool.query(`SHOW COLUMNS FROM \`${table}\``)
    columnCache.set(table, new Map(rows.map(row => [row.Field.toLowerCase(), row.Field])))
  }
  return columnCache.get(table)
}
function clientRow(row) {
  const result = { ...row }
  if ('CLASS_ID' in result) { result.class_id = result.CLASS_ID; delete result.CLASS_ID }
  if ('CLASS_NAME' in result) { result.class_name = result.CLASS_NAME; delete result.CLASS_NAME }
  for (const key of ['fees_paid']) if (key in result && typeof result[key] !== 'string') result[key] = result[key] ? 'Yes' : 'No'
  return result
}
function dbValue(key, value) { return key.toLowerCase() === 'fees_paid' ? (value === true || value === 1 || String(value).toLowerCase() === 'yes' || String(value) === '1') : value }

router.use(requireUser)
router.get('/:collection', async (req,res,next) => {
  try {
    const config = collections[req.params.collection]
    if (!config) return res.status(404).json({ message: 'Unknown collection.' })
    const [rows] = await pool.query(`SELECT * FROM \`${config[0]}\` ORDER BY \`${config[1]}\``)
    res.json({ data: rows.map(clientRow) })
  } catch (error) { next(error) }
})
router.post('/:collection', async (req,res,next) => {
  try {
    const config = collections[req.params.collection]
    if (!config) return res.status(404).json({ message: 'Unknown collection.' })
    const allowed = await columns(config[0]), values = Object.entries(req.body || {}).filter(([key]) => allowed.has(key.toLowerCase()))
    if (!values.length) return res.status(400).json({ message: 'Provide at least one valid field.' })
    const names = values.map(([key]) => `\`${allowed.get(key.toLowerCase())}\``)
    const [result] = await pool.execute(`INSERT INTO \`${config[0]}\` (${names.join(',')}) VALUES (${values.map(() => '?').join(',')})`, values.map(([key,value]) => dbValue(key,value)))
    res.status(201).json({ id: result.insertId })
  } catch (error) { next(error) }
})
router.put('/:collection/:id', async (req,res,next) => {
  try {
    const config = collections[req.params.collection]
    if (!config) return res.status(404).json({ message: 'Unknown collection.' })
    const allowed = await columns(config[0]), values = Object.entries(req.body || {}).filter(([key]) => allowed.has(key.toLowerCase()) && key.toLowerCase() !== config[1].toLowerCase())
    if (!values.length) return res.status(400).json({ message: 'Provide at least one editable field.' })
    const setters = values.map(([key]) => `\`${allowed.get(key.toLowerCase())}\`=?`)
    const [result] = await pool.execute(`UPDATE \`${config[0]}\` SET ${setters.join(',')} WHERE \`${config[1]}\`=?`, [...values.map(([key,value]) => dbValue(key,value)), req.params.id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Record not found.' })
    res.json({ updated: true })
  } catch (error) { next(error) }
})
router.delete('/:collection/:id', async (req,res,next) => {
  try {
    const config = collections[req.params.collection]
    if (!config) return res.status(404).json({ message: 'Unknown collection.' })
    const [result] = await pool.execute(`DELETE FROM \`${config[0]}\` WHERE \`${config[1]}\`=?`, [req.params.id])
    if (!result.affectedRows) return res.status(404).json({ message: 'Record not found.' })
    res.json({ deleted: true })
  } catch (error) { next(error) }
})
export default router
