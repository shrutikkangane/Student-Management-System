import { useMemo, useState } from 'react'
import { BookMarked, Users, BookOpenCheck, CalendarClock, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, Hash, LibraryBig } from 'lucide-react'
import Modal from '../components/Modal'
import './LibraryManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const normalize = value => String(value || '').trim().toLowerCase()
const initials = value => String(value || 'Library item').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

function LibraryActions({ item, onEdit, onDelete }) {
  return <div className="library-actions"><button type="button" aria-label={`Edit library record ${item.issue_id}`} title="Edit library record" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete library record ${item.issue_id}`} title="Delete library record" className="library-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function BookIdentity({ item }) {
  return <div className="library-identity"><span className="library-avatar" aria-hidden="true">{initials(item.book_title)}</span><span><b>{valueOf(item.book_title)}</b><small>Issue ID #{valueOf(item.issue_id)}</small></span></div>
}

export default function LibraryManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const statuses = useMemo(() => [...new Set(rows.map(row => String(row.return_status || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const students = new Set(rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '').map(String))
    const issued = rows.filter(row => normalize(row.return_status) === 'issued').length
    const dueDates = rows.filter(row => String(row.due_date || '').trim()).length
    return [
      { label: 'Library records', value: rows.length, note: 'Book issue records in this directory', Icon: BookMarked, tone: 'indigo' },
      { label: 'Students linked', value: students.size, note: 'Distinct student IDs recorded', Icon: Users, tone: 'blue' },
      { label: 'Marked issued', value: issued, note: 'Return status recorded as issued', Icon: BookOpenCheck, tone: 'teal' },
      { label: 'Due dates recorded', value: dueDates, note: 'Records with a due date on file', Icon: CalendarClock, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.issue_id, row.student_id, row.book_title, row.isbn, row.issue_date, row.due_date, row.return_status, row.fine].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!status || normalize(row.return_status) === normalize(status))
  }), [rows, normalizedQuery, status])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setStatus(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = item => { if (window.confirm(`Delete library record ${item.issue_id || ''}?`)) onDelete(item[idKey]) }

  return <div className="library-page">
    <header className="library-heading"><div className="library-heading-copy"><span className="library-eyebrow">CAMPUS WORKSPACE <i>/</i> LIBRARY</span><div className="library-title-line"><span className="library-title-icon"><BookMarked size={21}/></span><div><h1>Library Management</h1><p>Manage library issue records, student links and return details.</p></div></div></div><div className="library-heading-actions"><span className="library-caption"><LibraryBig size={14}/> Library register</span><button type="button" className="btn btn-primary library-add" onClick={() => setModal({})}><Plus size={17}/> Add Library Record</button></div></header>

    <section className="library-stats" aria-label="Library overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`library-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="library-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="library-directory" aria-labelledby="library-directory-title"><div className="library-directory-head"><div><span className="library-eyebrow">COLLECTION ACTIVITY</span><h2 id="library-directory-title">Library issue register</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'record' : 'records'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="library-live"><i/> Register total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="library-toolbar"><label className="library-search"><Search size={17}/><input aria-label="Search library records by book, student, ISBN or status" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search book, student ID, ISBN or status"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="library-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by return status</span><select aria-label="Filter by return status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">All return statuses</option>{statuses.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="library-clear" onClick={clear} disabled={!normalizedQuery && !status}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || status) && <div className="library-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{status && <button type="button" onClick={() => { setStatus(''); setPage(1) }}>Return status: {status} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="library-table-scroll"><table className="library-table"><thead><tr><th>BOOK</th><th>STUDENT ID</th><th>ISBN</th><th>ISSUE DATE</th><th>DUE DATE</th><th>RETURN STATUS</th><th>FINE</th><th className="library-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((item, index) => <tr key={`${item[idKey] ?? 'library'}-${index}`} style={{ '--row-index': index }}><td><BookIdentity item={item}/></td><td><span className="library-student-id">#{valueOf(item.student_id)}</span></td><td><span className="library-isbn"><Hash size={12}/>{valueOf(item.isbn)}</span></td><td><span className="library-date"><CalendarDays size={13}/>{valueOf(item.issue_date)}</span></td><td><span className="library-date"><CalendarClock size={13}/>{valueOf(item.due_date)}</span></td><td><span className={`library-status ${normalize(item.return_status).replace(/\s+/g, '-')}`}><i/>{valueOf(item.return_status)}</span></td><td><span className="library-fine">{valueOf(item.fine)}</span></td><td><LibraryActions item={item} onEdit={() => setModal({ record: item })} onDelete={() => remove(item)}/></td></tr>) : <tr><td colSpan="8" className="library-empty"><span className="library-empty-icon"><BookMarked size={22}/></span><b>{rows.length ? 'No library records match these filters' : 'No library records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a book issue record to start your library register.'}</span>{rows.length ? <button type="button" className="library-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first record</button>}</td></tr>}
      </tbody></table></div>
      <div className="library-mobile-list">{shown.length ? shown.map((item, index) => <article className="library-mobile-card" key={`mobile-${item[idKey] ?? 'library'}-${index}`} style={{ '--row-index': index }}><div className="library-mobile-head"><BookIdentity item={item}/><LibraryActions item={item} onEdit={() => setModal({ record: item })} onDelete={() => remove(item)}/></div><div className="library-mobile-grid"><div><span>Student ID</span><b>#{valueOf(item.student_id)}</b></div><div><span>ISBN</span><b>{valueOf(item.isbn)}</b></div><div><span>Issue date</span><b>{valueOf(item.issue_date)}</b></div><div><span>Due date</span><b>{valueOf(item.due_date)}</b></div><div><span>Return status</span><b className={`library-status ${normalize(item.return_status).replace(/\s+/g, '-')}`}><i/>{valueOf(item.return_status)}</b></div><div><span>Fine</span><b>{valueOf(item.fine)}</b></div></div></article>) : <div className="library-mobile-empty"><span className="library-empty-icon"><BookMarked size={22}/></span><b>{rows.length ? 'No library records match these filters' : 'No library records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a book issue record to start your library register.'}</span>{rows.length ? <button type="button" className="library-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first record</button>}</div>}</div>
      <footer className="library-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> records</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Library' ? 'Library record' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
