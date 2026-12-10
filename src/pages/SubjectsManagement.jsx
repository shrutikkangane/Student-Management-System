import { useMemo, useState } from 'react'
import { LibraryBig, Users, GraduationCap, UserRound, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, ChartNoAxesColumn, BookOpenCheck } from 'lucide-react'
import Modal from '../components/Modal'
import './SubjectsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const initials = value => String(value || 'Subject').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const distinctLinks = (rows, idKey, nameKey) => new Set(rows.map(row => {
  const id = row[idKey]
  if (id !== null && id !== undefined && id !== '') return `id:${id}`
  const name = String(row[nameKey] || '').trim().toLowerCase()
  return name ? `name:${name}` : ''
}).filter(Boolean)).size

function SubjectActions({ subject, onEdit, onDelete }) {
  return <div className="subjects-actions"><button type="button" aria-label={`Edit ${subject.subject_name || 'subject'}`} title="Edit subject" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${subject.subject_name || 'subject'}`} title="Delete subject" className="subjects-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function SubjectIdentity({ subject }) {
  return <div className="subjects-identity"><span className="subjects-avatar" aria-hidden="true">{initials(subject.subject_name)}</span><span><b>{valueOf(subject.subject_name)}</b><small>Subject ID #{valueOf(subject.subject_id)}</small></span></div>
}

export default function SubjectsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [semester, setSemester] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const semesters = useMemo(() => [...new Set(rows.map(row => String(row.semester ?? '').trim()).filter(Boolean))].sort((a, b) => Number(a) - Number(b)), [rows])
  const stats = useMemo(() => {
    const markedSubjects = rows.filter(row => row.marks !== null && row.marks !== undefined && row.marks !== '').length
    return [
      { label: 'Subject records', value: rows.length, note: 'Entries in this directory', Icon: LibraryBig, tone: 'indigo' },
      { label: 'Students referenced', value: distinctLinks(rows, 'student_id', 'student_name'), note: 'Distinct student links in records', Icon: GraduationCap, tone: 'blue' },
      { label: 'Faculty referenced', value: distinctLinks(rows, 'faculty_id', 'faculty_name'), note: 'Distinct faculty links in records', Icon: Users, tone: 'teal' },
      { label: 'Marks recorded', value: markedSubjects, note: 'Subject records with marks entered', Icon: ChartNoAxesColumn, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.subject_id, row.subject_name, row.student_name, row.student_id, row.faculty_name, row.faculty_id, row.course_id].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!semester || String(row.semester ?? '') === semester)
  }), [rows, normalizedQuery, semester])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setSemester(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = subject => { if (window.confirm(`Delete ${subject.subject_name || 'this subject'}?`)) onDelete(subject[idKey]) }

  return <div className="subjects-page">
    <header className="subjects-heading"><div className="subjects-heading-copy"><span className="subjects-eyebrow">CAMPUS WORKSPACE <i>/</i> SUBJECTS</span><div className="subjects-title-line"><span className="subjects-title-icon"><LibraryBig size={21}/></span><div><h1>Subjects Management</h1><p>Manage subject records and their linked students, faculty and courses.</p></div></div></div><div className="subjects-heading-actions"><span className="subjects-caption"><BookOpenCheck size={14}/> Academic directory</span><button type="button" className="btn btn-primary subjects-add" onClick={() => setModal({})}><Plus size={17}/> Add New Subject</button></div></header>

    <section className="subjects-stats" aria-label="Subject overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`subjects-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="subjects-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="subjects-directory" aria-labelledby="subjects-directory-title"><div className="subjects-directory-head"><div><span className="subjects-eyebrow">ACADEMIC RECORDS</span><h2 id="subjects-directory-title">Subject directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'subject' : 'subjects'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="subjects-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="subjects-toolbar"><label className="subjects-search"><Search size={17}/><input aria-label="Search subjects by name, IDs, student or faculty" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search subject, student, faculty or ID"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="subjects-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by semester</span><select aria-label="Filter by semester" value={semester} onChange={event => { setSemester(event.target.value); setPage(1) }}><option value="">All semesters</option>{semesters.map(value => <option key={value} value={value}>Semester {value}</option>)}</select></label><button type="button" className="subjects-clear" onClick={clear} disabled={!normalizedQuery && !semester}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || semester) && <div className="subjects-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{semester && <button type="button" onClick={() => { setSemester(''); setPage(1) }}>Semester {semester} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="subjects-table-scroll"><table className="subjects-table"><thead><tr><th>SUBJECT</th><th>STUDENT</th><th>FACULTY</th><th>SEMESTER</th><th>MARKS</th><th>COURSE ID</th><th>LECTURE TIME</th><th className="subjects-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((subject, index) => <tr key={`${subject[idKey] ?? 'subject'}-${index}`} style={{ '--row-index': index }}><td><SubjectIdentity subject={subject}/></td><td><span className="subjects-linked-person"><span>{initials(subject.student_name)}</span><span><b>{valueOf(subject.student_name)}</b><small>ID #{valueOf(subject.student_id)}</small></span></span></td><td><span className="subjects-linked-person"><span>{initials(subject.faculty_name)}</span><span><b>{valueOf(subject.faculty_name)}</b><small>ID #{valueOf(subject.faculty_id)}</small></span></span></td><td><span className="subjects-semester">Semester {valueOf(subject.semester)}</span></td><td><span className="subjects-mark">{valueOf(subject.marks)}</span></td><td><span className="subjects-course-id">#{valueOf(subject.course_id)}</span></td><td><span className="subjects-lecture">{valueOf(subject.lec_time)}</span></td><td><SubjectActions subject={subject} onEdit={() => setModal({ record: subject })} onDelete={() => remove(subject)}/></td></tr>) : <tr><td colSpan="8" className="subjects-empty"><span className="subjects-empty-icon"><LibraryBig size={22}/></span><b>{rows.length ? 'No subjects match these filters' : 'No subject records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a subject record to begin your academic directory.'}</span>{rows.length ? <button type="button" className="subjects-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first subject</button>}</td></tr>}
      </tbody></table></div>
      <div className="subjects-mobile-list">{shown.length ? shown.map((subject, index) => <article className="subjects-mobile-card" key={`mobile-${subject[idKey] ?? 'subject'}-${index}`} style={{ '--row-index': index }}><div className="subjects-mobile-head"><SubjectIdentity subject={subject}/><SubjectActions subject={subject} onEdit={() => setModal({ record: subject })} onDelete={() => remove(subject)}/></div><div className="subjects-mobile-grid"><div><span>Student</span><b>{valueOf(subject.student_name)} · #{valueOf(subject.student_id)}</b></div><div><span>Faculty</span><b>{valueOf(subject.faculty_name)} · #{valueOf(subject.faculty_id)}</b></div><div><span>Semester</span><b>{valueOf(subject.semester)}</b></div><div><span>Marks</span><b>{valueOf(subject.marks)}</b></div><div><span>Course ID</span><b>#{valueOf(subject.course_id)}</b></div><div><span>Lecture time</span><b>{valueOf(subject.lec_time)}</b></div></div></article>) : <div className="subjects-mobile-empty"><span className="subjects-empty-icon"><LibraryBig size={22}/></span><b>{rows.length ? 'No subjects match these filters' : 'No subject records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a subject record to begin your academic directory.'}</span>{rows.length ? <button type="button" className="subjects-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first subject</button>}</div>}</div>
      <footer className="subjects-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> subjects</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Subjects' ? 'Subject' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
