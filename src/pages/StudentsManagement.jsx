import { useMemo, useState } from 'react'
import { Search, Plus, X, Pencil, Trash2, Users, Building2, Mail, CircleUserRound, GraduationCap, SlidersHorizontal, RotateCcw, ChevronLeft, ChevronRight, Phone, CalendarDays } from 'lucide-react'
import Modal from '../components/Modal'
import './StudentsManagement.css'

const displayValue = value => value === null || value === undefined || value === '' ? '—' : String(value)
const initials = value => String(value || 'Student').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const normalizeGender = value => String(value || '').trim().toLowerCase()

function StudentActions({ student, onEdit, onDelete }) {
  return <div className="student-actions">
    <button type="button" aria-label={`Edit ${student.name || 'student'}`} title="Edit student" onClick={onEdit}><Pencil size={15}/></button>
    <button type="button" aria-label={`Delete ${student.name || 'student'}`} title="Delete student" className="student-delete" onClick={onDelete}><Trash2 size={15}/></button>
  </div>
}

function StudentIdentity({ student }) {
  const details = [student.gender, student.age ? `${student.age} years` : ''].filter(Boolean).join(' · ')
  return <div className="student-identity">
    <span className="student-avatar" aria-hidden="true">{initials(student.name)}</span>
    <span className="student-identity-copy"><b>{displayValue(student.name)}</b><small>{details || 'Student profile'}</small></span>
  </div>
}

export default function StudentsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const departments = useMemo(() => [...new Set(rows.map(row => row.dept_id).filter(value => value !== null && value !== undefined && value !== ''))].sort((a, b) => Number(a) - Number(b)), [rows])
  const stats = useMemo(() => {
    const genderCounts = rows.reduce((counts, row) => {
      const value = normalizeGender(row.gender)
      if (value) counts[value] = (counts[value] || 0) + 1
      return counts
    }, {})
    const genderSummary = Object.entries(genderCounts).map(([gender, count]) => `${count} ${gender}`).join(' · ')
    const emailProfiles = rows.filter(row => String(row.email || '').trim()).length
    const genderProfiles = Object.values(genderCounts).reduce((sum, count) => sum + count, 0)
    return [
      { label: 'Student records', value: rows.length, note: 'Profiles in this directory', Icon: Users, tone: 'indigo' },
      { label: 'Departments', value: departments.length, note: 'Represented in loaded records', Icon: Building2, tone: 'blue' },
      { label: 'Email profiles', value: emailProfiles, note: 'Profiles with an email address', coverage: rows.length ? Math.round(emailProfiles / rows.length * 100) : 0, Icon: Mail, tone: 'violet' },
      { label: 'Gender recorded', value: genderProfiles, note: genderSummary || 'No gender information recorded', coverage: rows.length ? Math.round(genderProfiles / rows.length * 100) : 0, Icon: CircleUserRound, tone: 'teal' }
    ]
  }, [rows, departments])
  const filtered = useMemo(() => rows.filter(row => {
    const searchText = [row.student_id, row.name, row.email].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return searchText.includes(normalizedQuery.toLowerCase()) && (!department || String(row.dept_id) === department)
  }), [rows, normalizedQuery, department])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clearFilters = () => { setQuery(''); setDepartment(''); setPage(1) }
  const clearQuery = () => { setQuery(''); setPage(1) }
  const clearDepartment = () => { setDepartment(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const editStudent = student => setModal({ record: student })
  const deleteStudent = student => { if (window.confirm(`Delete ${student.name || 'this student'}?`)) onDelete(student[idKey]) }

  return <div className="students-page">
    <header className="students-heading">
      <div className="students-heading-copy">
        <span className="students-eyebrow">CAMPUS WORKSPACE <i>/</i> STUDENTS</span>
        <div className="students-title-line"><span className="students-title-icon"><GraduationCap size={22}/></span><div><h1>Students Management</h1><p>Keep student profiles organized and up to date across your campus.</p></div></div>
      </div>
      <div className="students-heading-actions"><span className="students-heading-caption"><Users size={14}/> Student directory</span><button type="button" className="btn btn-primary students-add" onClick={() => setModal({})}><Plus size={17}/> Add New Student</button></div>
    </header>

    <section className="students-stats" aria-label="Student overview">
      {stats.map(({ label, value, note, coverage, Icon, tone }, index) => <article className={`students-stat ${tone}`} key={label} style={{ '--card-index': index }}>
        <div className="students-stat-top"><span>{label}</span><i><Icon size={18}/></i></div>
        <strong>{value.toLocaleString('en-IN')}</strong>
        <small>{note}</small>
        {coverage !== undefined && <div className="students-coverage"><span role="progressbar" aria-label={`${label} coverage`} aria-valuemin="0" aria-valuemax="100" aria-valuenow={coverage}><i style={{ width: `${coverage}%` }}/></span><b>{coverage}%</b></div>}
      </article>)}
    </section>

    <section className="students-directory" aria-labelledby="students-directory-title">
      <div className="students-directory-head">
        <div><span className="students-eyebrow">RECORD DIRECTORY</span><h2 id="students-directory-title">Student directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'student' : 'students'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div>
        <span className="students-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span>
      </div>

      <div className="students-toolbar">
        <label className="students-search"><Search size={17}/><input aria-label="Search students by name, ID or email" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search name, student ID or email"/>{query && <button type="button" aria-label="Clear search" onClick={clearQuery}><X size={15}/></button>}</label>
        <label className="students-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by department</span><select aria-label="Filter by department" value={department} onChange={event => { setDepartment(event.target.value); setPage(1) }}><option value="">All departments</option>{departments.map(value => <option key={value} value={value}>Department {value}</option>)}</select></label>
        <button type="button" className="students-clear" onClick={clearFilters} disabled={!normalizedQuery && !department}><RotateCcw size={15}/> Clear filters</button>
      </div>

      {(normalizedQuery || department) && <div className="students-active-filters" aria-label="Active filters">
        <span>Active filters</span>
        {normalizedQuery && <button type="button" onClick={clearQuery}>Search: “{normalizedQuery}” <X size={13}/></button>}
        {department && <button type="button" onClick={clearDepartment}>Department {department} <X size={13}/></button>}
        <b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b>
      </div>}

      <div className="students-table-scroll"><table className="students-table"><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>EMAIL ADDRESS</th><th>PHONE</th><th>DEPARTMENT</th><th>DATE OF BIRTH</th><th className="students-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((student, index) => <tr key={`${student[idKey] ?? 'student'}-${index}`} style={{ '--row-index': index }}>
          <td data-label="Student"><StudentIdentity student={student}/></td>
          <td data-label="Student ID"><span className="student-id">#{displayValue(student.student_id)}</span></td>
          <td data-label="Email"><span className="student-table-email">{displayValue(student.email)}</span></td>
          <td data-label="Phone"><span className="student-contact">{displayValue(student.phone)}</span></td>
          <td data-label="Department"><span className="department-pill"><Building2 size={12}/> Department {displayValue(student.dept_id)}</span></td>
          <td data-label="Date of birth">{displayValue(student.dob)}</td>
          <td data-label="Actions"><StudentActions student={student} onEdit={() => editStudent(student)} onDelete={() => deleteStudent(student)}/></td>
        </tr>) : <tr><td colSpan="7" className="students-empty"><span className="students-empty-icon"><Users size={22}/></span><b>{rows.length ? 'No students match these filters' : 'No student records yet'}</b><span>{rows.length ? 'Try a different search or remove a filter.' : 'Add a student to start building your directory.'}</span>{rows.length ? <button type="button" className="students-clear" onClick={clearFilters}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first student</button>}</td></tr>}
      </tbody></table></div>

      <div className="students-mobile-list">
        {shown.length ? shown.map((student, index) => <article className="student-mobile-card" key={`mobile-${student[idKey] ?? 'student'}-${index}`} style={{ '--row-index': index }}>
          <div className="student-mobile-head"><StudentIdentity student={student}/><span className="student-id">#{displayValue(student.student_id)}</span></div>
          <div className="student-mobile-details">
            <div><span><Phone size={13}/> Phone</span><b>{displayValue(student.phone)}</b></div>
            <div><span><Building2 size={13}/> Department</span><b>{displayValue(student.dept_id)}</b></div>
            <div><span><CalendarDays size={13}/> Date of birth</span><b>{displayValue(student.dob)}</b></div>
          </div>
          <div className="student-mobile-footer"><span>{student.email || 'No email on file'}</span><StudentActions student={student} onEdit={() => editStudent(student)} onDelete={() => deleteStudent(student)}/></div>
        </article>) : <div className="students-mobile-empty"><span className="students-empty-icon"><Users size={22}/></span><b>{rows.length ? 'No students match these filters' : 'No student records yet'}</b><span>{rows.length ? 'Try a different search or remove a filter.' : 'Add a student to start building your directory.'}</span>{rows.length ? <button type="button" className="students-clear" onClick={clearFilters}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first student</button>}</div>}
      </div>

      <footer className="students-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> students</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>

    {modal && <Modal title={name === 'Students' ? 'Student' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
