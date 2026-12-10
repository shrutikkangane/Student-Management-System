import { useMemo, useState } from 'react'
import { ClipboardCheck, ListTodo, Send, ClockAlert, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, BookOpen, UserRound, Award } from 'lucide-react'
import Modal from '../components/Modal'
import './AssignmentsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const statusOf = value => String(value || '').trim().toLowerCase()
const statusLabel = value => value ? `${value[0].toUpperCase()}${value.slice(1).toLowerCase()}` : '—'
const initials = value => String(value || 'Assignment').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

function AssignmentActions({ assignment, onEdit, onDelete }) {
  return <div className="assignments-actions"><button type="button" aria-label={`Edit ${assignment.assignment_name || 'assignment'}`} title="Edit assignment" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${assignment.assignment_name || 'assignment'}`} title="Delete assignment" className="assignments-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function AssignmentIdentity({ assignment }) {
  return <div className="assignments-identity"><span className="assignments-avatar" aria-hidden="true">{initials(assignment.assignment_name)}</span><span><b>{valueOf(assignment.assignment_name)}</b><small>{valueOf(assignment.description)}</small></span></div>
}

export default function AssignmentsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const statuses = useMemo(() => [...new Set(rows.map(row => statusOf(row.status)).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => [
    { label: 'Assignments', value: rows.length, note: 'Records in this directory', Icon: ClipboardCheck, tone: 'indigo' },
    { label: 'Pending', value: rows.filter(row => statusOf(row.status) === 'pending').length, note: 'Records marked pending', Icon: ListTodo, tone: 'blue' },
    { label: 'Submitted', value: rows.filter(row => statusOf(row.status) === 'submitted').length, note: 'Records marked submitted', Icon: Send, tone: 'teal' },
    { label: 'Late', value: rows.filter(row => statusOf(row.status) === 'late').length, note: 'Records marked late', Icon: ClockAlert, tone: 'violet' }
  ], [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.assignment_id, row.assignment_name, row.description, row.subject_id, row.faculty_id, row.assigned_date, row.submission_date, row.total_marks].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!status || statusOf(row.status) === status)
  }), [rows, normalizedQuery, status])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setStatus(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = assignment => { if (window.confirm(`Delete ${assignment.assignment_name || 'this assignment'}?`)) onDelete(assignment[idKey]) }

  return <div className="assignments-page">
    <header className="assignments-heading"><div className="assignments-heading-copy"><span className="assignments-eyebrow">CAMPUS WORKSPACE <i>/</i> ASSIGNMENTS</span><div className="assignments-title-line"><span className="assignments-title-icon"><ClipboardCheck size={21}/></span><div><h1>Assignments Management</h1><p>Track academic tasks, submission dates and assignment progress.</p></div></div></div><div className="assignments-heading-actions"><span className="assignments-caption"><BookOpen size={14}/> Academic work</span><button type="button" className="btn btn-primary assignments-add" onClick={() => setModal({})}><Plus size={17}/> Add New Assignment</button></div></header>

    <section className="assignments-stats" aria-label="Assignment overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`assignments-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="assignments-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="assignments-directory" aria-labelledby="assignments-directory-title"><div className="assignments-directory-head"><div><span className="assignments-eyebrow">ACADEMIC WORKFLOW</span><h2 id="assignments-directory-title">Assignment directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'assignment' : 'assignments'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="assignments-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="assignments-toolbar"><label className="assignments-search"><Search size={17}/><input aria-label="Search assignments by name, description, subject or faculty" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search assignment, subject or faculty ID"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="assignments-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by assignment status</span><select aria-label="Filter by assignment status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{statusLabel(value)}</option>)}</select></label><button type="button" className="assignments-clear" onClick={clear} disabled={!normalizedQuery && !status}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || status) && <div className="assignments-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{status && <button type="button" onClick={() => { setStatus(''); setPage(1) }}>Status: {statusLabel(status)} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="assignments-table-scroll"><table className="assignments-table"><thead><tr><th>ASSIGNMENT</th><th>SUBJECT</th><th>FACULTY</th><th>ASSIGNED DATE</th><th>SUBMISSION DATE</th><th>TOTAL MARKS</th><th>STATUS</th><th className="assignments-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((assignment, index) => <tr key={`${assignment[idKey] ?? 'assignment'}-${index}`} style={{ '--row-index': index }}><td><AssignmentIdentity assignment={assignment}/></td><td><span className="assignments-reference"><BookOpen size={13}/>#{valueOf(assignment.subject_id)}</span></td><td><span className="assignments-reference"><UserRound size={13}/>#{valueOf(assignment.faculty_id)}</span></td><td><span className="assignments-date"><CalendarDays size={13}/>{valueOf(assignment.assigned_date)}</span></td><td><span className="assignments-date"><CalendarDays size={13}/>{valueOf(assignment.submission_date)}</span></td><td><span className="assignments-marks"><Award size={13}/>{valueOf(assignment.total_marks)}</span></td><td><span className={`assignments-status ${statusOf(assignment.status)}`}><i/>{valueOf(assignment.status)}</span></td><td><AssignmentActions assignment={assignment} onEdit={() => setModal({ record: assignment })} onDelete={() => remove(assignment)}/></td></tr>) : <tr><td colSpan="8" className="assignments-empty"><span className="assignments-empty-icon"><ClipboardCheck size={22}/></span><b>{rows.length ? 'No assignments match these filters' : 'No assignment records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an assignment to start tracking academic work.'}</span>{rows.length ? <button type="button" className="assignments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first assignment</button>}</td></tr>}
      </tbody></table></div>
      <div className="assignments-mobile-list">{shown.length ? shown.map((assignment, index) => <article className="assignments-mobile-card" key={`mobile-${assignment[idKey] ?? 'assignment'}-${index}`} style={{ '--row-index': index }}><div className="assignments-mobile-head"><AssignmentIdentity assignment={assignment}/><AssignmentActions assignment={assignment} onEdit={() => setModal({ record: assignment })} onDelete={() => remove(assignment)}/></div><div className="assignments-mobile-grid"><div><span>Subject ID</span><b>#{valueOf(assignment.subject_id)}</b></div><div><span>Faculty ID</span><b>#{valueOf(assignment.faculty_id)}</b></div><div><span>Assigned date</span><b>{valueOf(assignment.assigned_date)}</b></div><div><span>Submission date</span><b>{valueOf(assignment.submission_date)}</b></div><div><span>Total marks</span><b>{valueOf(assignment.total_marks)}</b></div><div><span>Status</span><b className={`assignments-status ${statusOf(assignment.status)}`}><i/>{valueOf(assignment.status)}</b></div></div></article>) : <div className="assignments-mobile-empty"><span className="assignments-empty-icon"><ClipboardCheck size={22}/></span><b>{rows.length ? 'No assignments match these filters' : 'No assignment records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an assignment to start tracking academic work.'}</span>{rows.length ? <button type="button" className="assignments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first assignment</button>}</div>}</div>
      <footer className="assignments-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> assignments</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Assignments' ? 'Assignment' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
