import { useMemo, useState } from 'react'
import { BookOpen, Users, UserRound, IndianRupee, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, GraduationCap } from 'lucide-react'
import Modal from '../components/Modal'
import './CoursesManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const initials = value => String(value || 'Course').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const currency = value => numberOf(value) === null ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(numberOf(value))

function CourseActions({ course, onEdit, onDelete }) {
  return <div className="courses-actions"><button type="button" aria-label={`Edit ${course.course_Name || 'course'}`} title="Edit course" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${course.course_Name || 'course'}`} title="Delete course" className="courses-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function CourseIdentity({ course }) {
  return <div className="courses-identity"><span className="courses-avatar" aria-hidden="true">{initials(course.course_Name)}</span><span><b>{valueOf(course.course_Name)}</b><small>Course ID #{valueOf(course.course_id)}</small></span></div>
}

export default function CoursesManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [instructor, setInstructor] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const instructors = useMemo(() => [...new Set(rows.map(row => String(row.INSTRUCTOR_NAME || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const fees = rows.map(row => numberOf(row.FEES)).filter(value => value !== null)
    const averageFee = fees.length ? currency(fees.reduce((sum, value) => sum + value, 0) / fees.length) : '—'
    const students = rows.map(row => numberOf(row.TOTAL_STUDENTS)).filter(value => value !== null)
    const instructorsRecorded = rows.filter(row => String(row.INSTRUCTOR_NAME || '').trim()).length
    return [
      { label: 'Courses', value: rows.length, note: 'Records in this directory', Icon: BookOpen, tone: 'indigo' },
      { label: 'Students enrolled', value: students.reduce((sum, value) => sum + value, 0), note: 'Combined course totals recorded', Icon: GraduationCap, tone: 'blue' },
      { label: 'Instructor assignments', value: instructorsRecorded, note: 'Courses with an instructor listed', Icon: Users, tone: 'teal' },
      { label: 'Average course fee', value: averageFee, note: fees.length ? `Calculated from ${fees.length} recorded fees` : 'No course fees recorded', Icon: IndianRupee, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.course_id, row.course_Name, row.COURSE_CODE, row.INSTRUCTOR_NAME].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!instructor || String(row.INSTRUCTOR_NAME || '') === instructor)
  }), [rows, normalizedQuery, instructor])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setInstructor(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = course => { if (window.confirm(`Delete ${course.course_Name || 'this course'}?`)) onDelete(course[idKey]) }

  return <div className="courses-page">
    <header className="courses-heading"><div className="courses-heading-copy"><span className="courses-eyebrow">CAMPUS WORKSPACE <i>/</i> COURSES</span><div className="courses-title-line"><span className="courses-title-icon"><BookOpen size={21}/></span><div><h1>Courses Management</h1><p>Organize course offerings, instructor assignments and enrollment details.</p></div></div></div><div className="courses-heading-actions"><span className="courses-caption"><BookOpen size={14}/> Academic catalog</span><button type="button" className="btn btn-primary courses-add" onClick={() => setModal({})}><Plus size={17}/> Add New Course</button></div></header>

    <section className="courses-stats" aria-label="Course overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`courses-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="courses-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</strong><small>{note}</small></article>)}</section>

    <section className="courses-directory" aria-labelledby="courses-directory-title"><div className="courses-directory-head"><div><span className="courses-eyebrow">ACADEMIC CATALOG</span><h2 id="courses-directory-title">Course directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'course' : 'courses'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="courses-live"><i/> Catalog total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="courses-toolbar"><label className="courses-search"><Search size={17}/><input aria-label="Search courses by name, ID, code or instructor" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search course, ID, code or instructor"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="courses-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by instructor</span><select aria-label="Filter by instructor" value={instructor} onChange={event => { setInstructor(event.target.value); setPage(1) }}><option value="">All instructors</option>{instructors.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="courses-clear" onClick={clear} disabled={!normalizedQuery && !instructor}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || instructor) && <div className="courses-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{instructor && <button type="button" onClick={() => { setInstructor(''); setPage(1) }}>Instructor: {instructor} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="courses-table-scroll"><table className="courses-table"><thead><tr><th>COURSE</th><th>COURSE CODE</th><th>INSTRUCTOR</th><th>STUDENTS</th><th>COURSE FEE</th><th className="courses-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((course, index) => <tr key={`${course[idKey] ?? 'course'}-${index}`} style={{ '--row-index': index }}><td><CourseIdentity course={course}/></td><td><span className="courses-code">{valueOf(course.COURSE_CODE)}</span></td><td><span className="courses-instructor"><span>{initials(course.INSTRUCTOR_NAME)}</span>{valueOf(course.INSTRUCTOR_NAME)}</span></td><td><span className="courses-number">{numberOf(course.TOTAL_STUDENTS) === null ? '—' : numberOf(course.TOTAL_STUDENTS).toLocaleString('en-IN')}</span></td><td><span className="courses-fee">{currency(course.FEES)}</span></td><td><CourseActions course={course} onEdit={() => setModal({ record: course })} onDelete={() => remove(course)}/></td></tr>) : <tr><td colSpan="6" className="courses-empty"><span className="courses-empty-icon"><BookOpen size={22}/></span><b>{rows.length ? 'No courses match these filters' : 'No courses in the catalog yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a course to begin building your academic catalog.'}</span>{rows.length ? <button type="button" className="courses-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first course</button>}</td></tr>}
      </tbody></table></div>
      <div className="courses-mobile-list">{shown.length ? shown.map((course, index) => <article className="courses-mobile-card" key={`mobile-${course[idKey] ?? 'course'}-${index}`} style={{ '--row-index': index }}><div className="courses-mobile-head"><CourseIdentity course={course}/><CourseActions course={course} onEdit={() => setModal({ record: course })} onDelete={() => remove(course)}/></div><div className="courses-mobile-grid"><div><span>Course code</span><b>{valueOf(course.COURSE_CODE)}</b></div><div><span>Instructor</span><b>{valueOf(course.INSTRUCTOR_NAME)}</b></div><div><span>Students</span><b>{numberOf(course.TOTAL_STUDENTS) === null ? '—' : numberOf(course.TOTAL_STUDENTS).toLocaleString('en-IN')}</b></div><div><span>Course fee</span><b>{currency(course.FEES)}</b></div></div></article>) : <div className="courses-mobile-empty"><span className="courses-empty-icon"><BookOpen size={22}/></span><b>{rows.length ? 'No courses match these filters' : 'No courses in the catalog yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a course to begin building your academic catalog.'}</span>{rows.length ? <button type="button" className="courses-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first course</button>}</div>}</div>
      <footer className="courses-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> courses</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Courses' ? 'Course' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
