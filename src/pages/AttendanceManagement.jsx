import { useMemo, useState } from 'react'
import { CalendarCheck, Users, CircleCheck, ChartNoAxesColumnIncreasing, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, BookOpen, Clock3 } from 'lucide-react'
import Modal from '../components/Modal'
import './AttendanceManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const statusOf = value => String(value || '').trim().toLowerCase()
const statusLabel = value => value ? `${value[0].toUpperCase()}${value.slice(1).toLowerCase()}` : '—'

function AttendanceActions({ attendance, onEdit, onDelete }) {
  return <div className="attendance-actions"><button type="button" aria-label={`Edit attendance record ${attendance.attendance_id}`} title="Edit attendance" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete attendance record ${attendance.attendance_id}`} title="Delete attendance" className="attendance-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function StudentIdentity({ attendance }) {
  const studentId = valueOf(attendance.student_id)
  return <div className="attendance-identity"><span className="attendance-avatar" aria-hidden="true">{String(studentId === '—' ? '?' : studentId).slice(-2)}</span><span><b>Student #{studentId}</b><small>Attendance profile</small></span></div>
}

export default function AttendanceManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const statuses = useMemo(() => [...new Set(rows.map(row => statusOf(row.status)).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const known = rows.filter(row => ['present', 'absent', 'late'].includes(statusOf(row.status)))
    const present = rows.filter(row => statusOf(row.status) === 'present').length
    const studentIds = new Set(rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '').map(String))
    const rate = known.length ? `${Math.round(present / known.length * 100)}%` : '—'
    return [
      { label: 'Attendance records', value: rows.length, note: 'Entries in this register', Icon: CalendarCheck, tone: 'indigo' },
      { label: 'Present entries', value: present, note: 'Records marked present', Icon: CircleCheck, tone: 'teal' },
      { label: 'Recorded attendance rate', value: rate, note: known.length ? `Calculated from ${known.length} status records` : 'No recognized status values recorded', Icon: ChartNoAxesColumnIncreasing, tone: 'blue' },
      { label: 'Students tracked', value: studentIds.size, note: 'Distinct student IDs in records', Icon: Users, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.attendance_id, row.student_id, row.subject_id, row.attendance_date, row.total_lectures, row.remarks].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!status || statusOf(row.status) === status)
  }), [rows, normalizedQuery, status])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setStatus(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = attendance => { if (window.confirm(`Delete attendance record ${attendance.attendance_id || ''}?`)) onDelete(attendance[idKey]) }

  return <div className="attendance-page">
    <header className="attendance-heading"><div className="attendance-heading-copy"><span className="attendance-eyebrow">CAMPUS WORKSPACE <i>/</i> ATTENDANCE</span><div className="attendance-title-line"><span className="attendance-title-icon"><CalendarCheck size={21}/></span><div><h1>Attendance Management</h1><p>Review attendance records by student, subject and session date.</p></div></div></div><div className="attendance-heading-actions"><span className="attendance-caption"><Clock3 size={14}/> Attendance register</span><button type="button" className="btn btn-primary attendance-add" onClick={() => setModal({})}><Plus size={17}/> Add Attendance</button></div></header>

    <section className="attendance-stats" aria-label="Attendance overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`attendance-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="attendance-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="attendance-directory" aria-labelledby="attendance-directory-title"><div className="attendance-directory-head"><div><span className="attendance-eyebrow">STUDENT SERVICES</span><h2 id="attendance-directory-title">Attendance register</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'record' : 'records'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="attendance-live"><i/> Register total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="attendance-toolbar"><label className="attendance-search"><Search size={17}/><input aria-label="Search attendance by record, student, subject or date" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search attendance, student, subject or date"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="attendance-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by attendance status</span><select aria-label="Filter by attendance status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label><button type="button" className="attendance-clear" onClick={clear} disabled={!normalizedQuery && !status}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || status) && <div className="attendance-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{status && <button type="button" onClick={() => { setStatus(''); setPage(1) }}>Status: {statusLabel(status)} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="attendance-table-scroll"><table className="attendance-table"><thead><tr><th>STUDENT</th><th>RECORD ID</th><th>SUBJECT ID</th><th>ATTENDANCE DATE</th><th>STATUS</th><th>LECTURES</th><th>REMARKS</th><th className="attendance-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((attendance, index) => <tr key={`${attendance[idKey] ?? 'attendance'}-${index}`} style={{ '--row-index': index }}><td><StudentIdentity attendance={attendance}/></td><td><span className="attendance-id">#{valueOf(attendance.attendance_id)}</span></td><td><span className="attendance-subject"><BookOpen size={13}/>#{valueOf(attendance.subject_id)}</span></td><td><span className="attendance-date"><CalendarDays size={13}/>{valueOf(attendance.attendance_date)}</span></td><td><span className={`attendance-status ${statusOf(attendance.status)}`}><i/>{valueOf(attendance.status)}</span></td><td><span className="attendance-lectures">{valueOf(attendance.total_lectures)}</span></td><td><span className="attendance-remarks">{valueOf(attendance.remarks)}</span></td><td><AttendanceActions attendance={attendance} onEdit={() => setModal({ record: attendance })} onDelete={() => remove(attendance)}/></td></tr>) : <tr><td colSpan="8" className="attendance-empty"><span className="attendance-empty-icon"><CalendarCheck size={22}/></span><b>{rows.length ? 'No attendance matches these filters' : 'No attendance records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an attendance entry to begin your register.'}</span>{rows.length ? <button type="button" className="attendance-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first record</button>}</td></tr>}
      </tbody></table></div>
      <div className="attendance-mobile-list">{shown.length ? shown.map((attendance, index) => <article className="attendance-mobile-card" key={`mobile-${attendance[idKey] ?? 'attendance'}-${index}`} style={{ '--row-index': index }}><div className="attendance-mobile-head"><StudentIdentity attendance={attendance}/><AttendanceActions attendance={attendance} onEdit={() => setModal({ record: attendance })} onDelete={() => remove(attendance)}/></div><div className="attendance-mobile-grid"><div><span>Record ID</span><b>#{valueOf(attendance.attendance_id)}</b></div><div><span>Subject ID</span><b>#{valueOf(attendance.subject_id)}</b></div><div><span>Date</span><b>{valueOf(attendance.attendance_date)}</b></div><div><span>Status</span><b className={`attendance-status ${statusOf(attendance.status)}`}><i/>{valueOf(attendance.status)}</b></div><div><span>Lectures</span><b>{valueOf(attendance.total_lectures)}</b></div><div><span>Remarks</span><b>{valueOf(attendance.remarks)}</b></div></div></article>) : <div className="attendance-mobile-empty"><span className="attendance-empty-icon"><CalendarCheck size={22}/></span><b>{rows.length ? 'No attendance matches these filters' : 'No attendance records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an attendance entry to begin your register.'}</span>{rows.length ? <button type="button" className="attendance-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first record</button>}</div>}</div>
      <footer className="attendance-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> records</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Attendance' ? 'Attendance record' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
