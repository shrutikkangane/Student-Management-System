import { useMemo, useState } from 'react'
import { Users, UserRound, Building2, Mail, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays } from 'lucide-react'
import Modal from '../components/Modal'
import './FacultyManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const initials = value => String(value || 'Faculty member').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const currency = value => value === null || value === undefined || value === '' ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(Number(value) || 0)

function FacultyActions({ member, onEdit, onDelete }) {
  return <div className="faculty-actions">
    <button type="button" aria-label={`Edit ${member.faculty_name || 'faculty member'}`} title="Edit faculty" onClick={onEdit}><Pencil size={15}/></button>
    <button type="button" aria-label={`Delete ${member.faculty_name || 'faculty member'}`} title="Delete faculty" className="faculty-delete" onClick={onDelete}><Trash2 size={15}/></button>
  </div>
}

function FacultyIdentity({ member }) {
  return <div className="faculty-identity"><span className="faculty-avatar" aria-hidden="true">{initials(member.faculty_name)}</span><span><b>{valueOf(member.faculty_name)}</b><small>Faculty ID #{valueOf(member.faculty_id)}</small></span></div>
}

export default function FacultyManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [department, setDepartment] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const departments = useMemo(() => [...new Set(rows.map(row => row.dept_id).filter(value => value !== null && value !== undefined && value !== ''))].sort((a, b) => Number(a) - Number(b)), [rows])
  const stats = useMemo(() => {
    const withEmail = rows.filter(row => String(row.email || '').trim()).length
    const withJoiningDate = rows.filter(row => String(row.joining_date || '').trim()).length
    return [
      { label: 'Faculty members', value: rows.length, note: 'Profiles in this directory', Icon: Users, tone: 'indigo' },
      { label: 'Departments', value: departments.length, note: 'Represented in faculty records', Icon: Building2, tone: 'blue' },
      { label: 'Email profiles', value: withEmail, note: 'Profiles with an email address', Icon: Mail, tone: 'violet' },
      { label: 'Joining dates recorded', value: withJoiningDate, note: 'Profiles with a joining date', Icon: CalendarDays, tone: 'teal' }
    ]
  }, [rows, departments])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.faculty_id, row.faculty_name, row.email, row.phone].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!department || String(row.dept_id) === department)
  }), [rows, normalizedQuery, department])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setDepartment(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = member => { if (window.confirm(`Delete ${member.faculty_name || 'this faculty member'}?`)) onDelete(member[idKey]) }

  return <div className="faculty-page">
    <header className="faculty-heading">
      <div className="faculty-heading-copy"><span className="faculty-eyebrow">CAMPUS WORKSPACE <i>/</i> FACULTY</span><div className="faculty-title-line"><span className="faculty-title-icon"><Users size={21}/></span><div><h1>Faculty Management</h1><p>Manage faculty profiles, department assignments and contact details.</p></div></div></div>
      <div className="faculty-heading-actions"><span className="faculty-caption"><UserRound size={14}/> Faculty directory</span><button type="button" className="btn btn-primary faculty-add" onClick={() => setModal({})}><Plus size={17}/> Add New Faculty</button></div>
    </header>

    <section className="faculty-stats" aria-label="Faculty overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`faculty-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="faculty-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="faculty-directory" aria-labelledby="faculty-directory-title">
      <div className="faculty-directory-head"><div><span className="faculty-eyebrow">RECORD DIRECTORY</span><h2 id="faculty-directory-title">Faculty directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'member' : 'members'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="faculty-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="faculty-toolbar"><label className="faculty-search"><Search size={17}/><input aria-label="Search faculty by name, ID, email or phone" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search name, faculty ID, email or phone"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="faculty-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by department</span><select aria-label="Filter by department" value={department} onChange={event => { setDepartment(event.target.value); setPage(1) }}><option value="">All departments</option>{departments.map(value => <option key={value} value={value}>Department {value}</option>)}</select></label><button type="button" className="faculty-clear" onClick={clear} disabled={!normalizedQuery && !department}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || department) && <div className="faculty-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{department && <button type="button" onClick={() => { setDepartment(''); setPage(1) }}>Department {department} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}

      <div className="faculty-table-scroll"><table className="faculty-table"><thead><tr><th>FACULTY MEMBER</th><th>EMAIL ADDRESS</th><th>DEPARTMENT</th><th>PHONE</th><th>SALARY</th><th>JOINING DATE</th><th className="faculty-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((member, index) => <tr key={`${member[idKey] ?? 'faculty'}-${index}`} style={{ '--row-index': index }}><td><FacultyIdentity member={member}/></td><td><span className="faculty-email">{valueOf(member.email)}</span></td><td><span className="faculty-department"><Building2 size={13}/>Department {valueOf(member.dept_id)}</span></td><td><span className="faculty-phone">{valueOf(member.phone)}</span></td><td><span className="faculty-salary">{currency(member.salary)}</span></td><td><span className="faculty-date">{valueOf(member.joining_date)}</span></td><td><FacultyActions member={member} onEdit={() => setModal({ record: member })} onDelete={() => remove(member)}/></td></tr>) : <tr><td colSpan="7" className="faculty-empty"><span className="faculty-empty-icon"><Users size={22}/></span><b>{rows.length ? 'No faculty match these filters' : 'No faculty records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a faculty profile to begin your directory.'}</span>{rows.length ? <button type="button" className="faculty-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first faculty member</button>}</td></tr>}
      </tbody></table></div>

      <div className="faculty-mobile-list">{shown.length ? shown.map((member, index) => <article className="faculty-mobile-card" key={`mobile-${member[idKey] ?? 'faculty'}-${index}`} style={{ '--row-index': index }}><div className="faculty-mobile-head"><FacultyIdentity member={member}/><FacultyActions member={member} onEdit={() => setModal({ record: member })} onDelete={() => remove(member)}/></div><div className="faculty-mobile-grid"><div><span>Email</span><b>{valueOf(member.email)}</b></div><div><span>Department</span><b>{valueOf(member.dept_id)}</b></div><div><span>Phone</span><b>{valueOf(member.phone)}</b></div><div><span>Salary</span><b>{currency(member.salary)}</b></div><div><span>Joining date</span><b>{valueOf(member.joining_date)}</b></div></div></article>) : <div className="faculty-mobile-empty"><span className="faculty-empty-icon"><Users size={22}/></span><b>{rows.length ? 'No faculty match these filters' : 'No faculty records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a faculty profile to begin your directory.'}</span>{rows.length ? <button type="button" className="faculty-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first faculty member</button>}</div>}</div>

      <footer className="faculty-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> faculty</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Faculty' ? 'Faculty member' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
