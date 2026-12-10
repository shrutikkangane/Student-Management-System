import { useMemo, useState } from 'react'
import { ClipboardList, Users, BookOpen, BadgeCheck, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, GraduationCap } from 'lucide-react'
import Modal from '../components/Modal'
import './EnrollmentsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const initials = value => String(value || 'Student').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const isPaid = value => String(value || '').trim().toLowerCase() === 'yes'
const isUnpaid = value => String(value || '').trim().toLowerCase() === 'no'

function EnrollmentActions({ enrollment, onEdit, onDelete }) {
  return <div className="enrollments-actions"><button type="button" aria-label={`Edit enrollment ${enrollment.enrollment_id}`} title="Edit enrollment" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete enrollment ${enrollment.enrollment_id}`} title="Delete enrollment" className="enrollments-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function StudentIdentity({ enrollment }) {
  return <div className="enrollments-identity"><span className="enrollments-avatar" aria-hidden="true">{initials(enrollment.student_name)}</span><span><b>{valueOf(enrollment.student_name)}</b><small>Student ID #{valueOf(enrollment.student_id)}</small></span></div>
}

export default function EnrollmentsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [payment, setPayment] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const stats = useMemo(() => {
    const studentIds = rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '')
    const studentNames = rows.filter(row => (row.student_id === null || row.student_id === undefined || row.student_id === '') && String(row.student_name || '').trim())
    const students = new Set([...studentIds.map(id => `id:${id}`), ...studentNames.map(row => `name:${String(row.student_name).trim().toLowerCase()}`)])
    const courseLinks = rows.filter(row => row.course_id !== null && row.course_id !== undefined && row.course_id !== '').length
    return [
      { label: 'Enrollments', value: rows.length, note: 'Records in this directory', Icon: ClipboardList, tone: 'indigo' },
      { label: 'Students linked', value: students.size, note: 'Distinct student references', Icon: Users, tone: 'blue' },
      { label: 'Course references', value: courseLinks, note: 'Enrollment records with a course ID', Icon: BookOpen, tone: 'teal' },
      { label: 'Fees marked paid', value: rows.filter(row => isPaid(row.fees_paid)).length, note: 'Based on recorded fee status', Icon: BadgeCheck, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.enrollment_id, row.student_name, row.student_id, row.course_id, row.semester, row.applying_date].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    const matchesPayment = !payment || (payment === 'paid' ? isPaid(row.fees_paid) : isUnpaid(row.fees_paid))
    return text.includes(normalizedQuery.toLowerCase()) && matchesPayment
  }), [rows, normalizedQuery, payment])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setPayment(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = enrollment => { if (window.confirm(`Delete enrollment ${enrollment.enrollment_id || ''}?`)) onDelete(enrollment[idKey]) }

  return <div className="enrollments-page">
    <header className="enrollments-heading"><div className="enrollments-heading-copy"><span className="enrollments-eyebrow">CAMPUS WORKSPACE <i>/</i> ENROLLMENTS</span><div className="enrollments-title-line"><span className="enrollments-title-icon"><ClipboardList size={21}/></span><div><h1>Enrollments Management</h1><p>Track student applications, course links and fee payment records.</p></div></div></div><div className="enrollments-heading-actions"><span className="enrollments-caption"><GraduationCap size={14}/> Enrollment records</span><button type="button" className="btn btn-primary enrollments-add" onClick={() => setModal({})}><Plus size={17}/> Add New Enrollment</button></div></header>

    <section className="enrollments-stats" aria-label="Enrollment overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`enrollments-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="enrollments-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="enrollments-directory" aria-labelledby="enrollments-directory-title"><div className="enrollments-directory-head"><div><span className="enrollments-eyebrow">STUDENT SERVICES</span><h2 id="enrollments-directory-title">Enrollment directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'enrollment' : 'enrollments'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="enrollments-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="enrollments-toolbar"><label className="enrollments-search"><Search size={17}/><input aria-label="Search enrollments by student, enrollment ID or course ID" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search student, enrollment ID or course"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="enrollments-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by fee payment status</span><select aria-label="Filter by fee payment status" value={payment} onChange={event => { setPayment(event.target.value); setPage(1) }}><option value="">All fee statuses</option><option value="paid">Fees paid</option><option value="unpaid">Fees unpaid</option></select></label><button type="button" className="enrollments-clear" onClick={clear} disabled={!normalizedQuery && !payment}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || payment) && <div className="enrollments-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{payment && <button type="button" onClick={() => { setPayment(''); setPage(1) }}>Fees {payment} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="enrollments-table-scroll"><table className="enrollments-table"><thead><tr><th>STUDENT</th><th>ENROLLMENT ID</th><th>APPLYING DATE</th><th>COURSE ID</th><th>SEMESTER</th><th>FEE STATUS</th><th className="enrollments-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((enrollment, index) => <tr key={`${enrollment[idKey] ?? 'enrollment'}-${index}`} style={{ '--row-index': index }}><td><StudentIdentity enrollment={enrollment}/></td><td><span className="enrollments-id">#{valueOf(enrollment.enrollment_id)}</span></td><td><span className="enrollments-date"><CalendarDays size={13}/>{valueOf(enrollment.applying_date)}</span></td><td><span className="enrollments-course">Course #{valueOf(enrollment.course_id)}</span></td><td><span className="enrollments-semester">Semester {valueOf(enrollment.semester)}</span></td><td><span className={`enrollments-payment ${isPaid(enrollment.fees_paid) ? 'paid' : isUnpaid(enrollment.fees_paid) ? 'unpaid' : 'unknown'}`}><i/>{valueOf(enrollment.fees_paid)}</span></td><td><EnrollmentActions enrollment={enrollment} onEdit={() => setModal({ record: enrollment })} onDelete={() => remove(enrollment)}/></td></tr>) : <tr><td colSpan="7" className="enrollments-empty"><span className="enrollments-empty-icon"><ClipboardList size={22}/></span><b>{rows.length ? 'No enrollments match these filters' : 'No enrollment records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an enrollment to begin tracking applications.'}</span>{rows.length ? <button type="button" className="enrollments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first enrollment</button>}</td></tr>}
      </tbody></table></div>
      <div className="enrollments-mobile-list">{shown.length ? shown.map((enrollment, index) => <article className="enrollments-mobile-card" key={`mobile-${enrollment[idKey] ?? 'enrollment'}-${index}`} style={{ '--row-index': index }}><div className="enrollments-mobile-head"><StudentIdentity enrollment={enrollment}/><EnrollmentActions enrollment={enrollment} onEdit={() => setModal({ record: enrollment })} onDelete={() => remove(enrollment)}/></div><div className="enrollments-mobile-grid"><div><span>Enrollment ID</span><b>#{valueOf(enrollment.enrollment_id)}</b></div><div><span>Applying date</span><b>{valueOf(enrollment.applying_date)}</b></div><div><span>Course</span><b>#{valueOf(enrollment.course_id)}</b></div><div><span>Semester</span><b>{valueOf(enrollment.semester)}</b></div><div><span>Fee status</span><b className={`enrollments-payment ${isPaid(enrollment.fees_paid) ? 'paid' : isUnpaid(enrollment.fees_paid) ? 'unpaid' : 'unknown'}`}><i/>{valueOf(enrollment.fees_paid)}</b></div></div></article>) : <div className="enrollments-mobile-empty"><span className="enrollments-empty-icon"><ClipboardList size={22}/></span><b>{rows.length ? 'No enrollments match these filters' : 'No enrollment records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an enrollment to begin tracking applications.'}</span>{rows.length ? <button type="button" className="enrollments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first enrollment</button>}</div>}</div>
      <footer className="enrollments-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> enrollments</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Enrollments' ? 'Enrollment' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
