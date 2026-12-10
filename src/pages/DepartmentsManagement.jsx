import { useMemo, useState } from 'react'
import { Building2, Users, GraduationCap, Star, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, Wallet, BriefcaseBusiness } from 'lucide-react'
import Modal from '../components/Modal'
import './DepartmentsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => Number.isFinite(Number(value)) ? Number(value) : 0
const initials = value => String(value || 'Department').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const money = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(numberOf(value))

function DepartmentActions({ department, onEdit, onDelete }) {
  return <div className="department-actions">
    <button type="button" aria-label={`Edit ${department.dept_name || 'department'}`} title="Edit department" onClick={onEdit}><Pencil size={15}/></button>
    <button type="button" aria-label={`Delete ${department.dept_name || 'department'}`} title="Delete department" className="department-delete" onClick={onDelete}><Trash2 size={15}/></button>
  </div>
}

function DepartmentIdentity({ department }) {
  return <div className="department-identity">
    <span className="department-avatar" aria-hidden="true">{initials(department.dept_name)}</span>
    <span><b>{valueOf(department.dept_name)}</b><small>Department #{valueOf(department.dept_id)}</small></span>
  </div>
}

export default function DepartmentsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [hod, setHod] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const heads = useMemo(() => [...new Set(rows.map(row => String(row.hod_name || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const feedback = rows.map(row => row.feedback).filter(value => value !== null && value !== undefined && value !== '').map(Number).filter(Number.isFinite)
    const averageFeedback = feedback.length ? (feedback.reduce((sum, score) => sum + score, 0) / feedback.length).toFixed(1) : '—'
    return [
      { label: 'Departments', value: rows.length, note: 'Records in this directory', Icon: Building2, tone: 'indigo' },
      { label: 'Students represented', value: rows.reduce((sum, row) => sum + numberOf(row.total_students), 0), note: 'Combined department totals', Icon: GraduationCap, tone: 'blue' },
      { label: 'Faculty represented', value: rows.reduce((sum, row) => sum + numberOf(row.total_faculty), 0), note: 'Combined department totals', Icon: Users, tone: 'teal' },
      { label: 'Average feedback', value: averageFeedback, note: feedback.length ? `Calculated from ${feedback.length} recorded values` : 'No feedback values recorded', Icon: Star, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.dept_id, row.dept_name, row.student_name, row.hod_name].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!hod || String(row.hod_name || '') === hod)
  }), [rows, normalizedQuery, hod])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setHod(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = department => { if (window.confirm(`Delete ${department.dept_name || 'this department'}?`)) onDelete(department[idKey]) }

  return <div className="departments-page">
    <header className="departments-heading">
      <div className="departments-heading-copy">
        <span className="departments-eyebrow">CAMPUS WORKSPACE <i>/</i> DEPARTMENTS</span>
        <div className="departments-title-line"><span className="departments-title-icon"><Building2 size={21}/></span><div><h1>Departments Management</h1><p>Oversee academic departments, their leadership and campus resources.</p></div></div>
      </div>
      <div className="departments-heading-actions"><span className="departments-caption"><BriefcaseBusiness size={14}/> Academic directory</span><button type="button" className="btn btn-primary departments-add" onClick={() => setModal({})}><Plus size={17}/> Add New Department</button></div>
    </header>

    <section className="departments-stats" aria-label="Department overview">
      {stats.map(({ label, value, note, Icon, tone }, index) => <article className={`departments-stat ${tone}`} key={label} style={{ '--card-index': index }}>
        <div className="departments-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</strong><small>{note}</small>
      </article>)}
    </section>

    <section className="departments-directory" aria-labelledby="departments-directory-title">
      <div className="departments-directory-head"><div><span className="departments-eyebrow">RECORD DIRECTORY</span><h2 id="departments-directory-title">Department directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'department' : 'departments'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="departments-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>

      <div className="departments-toolbar">
        <label className="departments-search"><Search size={17}/><input aria-label="Search departments by name, ID, student or HOD" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search department, ID, student or HOD"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label>
        <label className="departments-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by department head</span><select aria-label="Filter by department head" value={hod} onChange={event => { setHod(event.target.value); setPage(1) }}><option value="">All department heads</option>{heads.map(value => <option key={value} value={value}>{value}</option>)}</select></label>
        <button type="button" className="departments-clear" onClick={clear} disabled={!normalizedQuery && !hod}><RotateCcw size={15}/> Clear filters</button>
      </div>

      {(normalizedQuery || hod) && <div className="departments-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{hod && <button type="button" onClick={() => { setHod(''); setPage(1) }}>HOD: {hod} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}

      <div className="departments-table-scroll"><table className="departments-table"><thead><tr><th>DEPARTMENT</th><th>STUDENT NAME</th><th>HEAD OF DEPARTMENT</th><th>STUDENTS</th><th>FACULTY</th><th>FEEDBACK</th><th>BUDGET</th><th className="departments-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((department, index) => <tr key={`${department[idKey] ?? 'department'}-${index}`} style={{ '--row-index': index }}>
          <td><DepartmentIdentity department={department}/></td><td><span className="department-student-name">{valueOf(department.student_name)}</span></td><td><span className="department-hod"><span>{initials(department.hod_name)}</span>{valueOf(department.hod_name)}</span></td><td><span className="department-number">{numberOf(department.total_students).toLocaleString('en-IN')}</span></td><td><span className="department-number">{numberOf(department.total_faculty).toLocaleString('en-IN')}</span></td><td><span className="department-feedback"><Star size={13}/>{valueOf(department.feedback)}</span></td><td><span className="department-budget">{money(department.budget)}</span></td><td><DepartmentActions department={department} onEdit={() => setModal({ record: department })} onDelete={() => remove(department)}/></td>
        </tr>) : <tr><td colSpan="8" className="departments-empty"><span className="departments-empty-icon"><Building2 size={22}/></span><b>{rows.length ? 'No departments match these filters' : 'No department records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a department to begin organizing your academic directory.'}</span>{rows.length ? <button type="button" className="departments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first department</button>}</td></tr>}
      </tbody></table></div>

      <div className="departments-mobile-list">{shown.length ? shown.map((department, index) => <article className="department-mobile-card" key={`mobile-${department[idKey] ?? 'department'}-${index}`} style={{ '--row-index': index }}>
        <div className="department-mobile-head"><DepartmentIdentity department={department}/><DepartmentActions department={department} onEdit={() => setModal({ record: department })} onDelete={() => remove(department)}/></div>
        <div className="department-mobile-grid"><div><span>Department student</span><b>{valueOf(department.student_name)}</b></div><div><span>Head of department</span><b>{valueOf(department.hod_name)}</b></div><div><span>Students</span><b>{numberOf(department.total_students).toLocaleString('en-IN')}</b></div><div><span>Faculty</span><b>{numberOf(department.total_faculty).toLocaleString('en-IN')}</b></div><div><span>Feedback</span><b className="department-feedback"><Star size={13}/>{valueOf(department.feedback)}</b></div><div><span>Budget</span><b>{money(department.budget)}</b></div></div>
      </article>) : <div className="departments-mobile-empty"><span className="departments-empty-icon"><Building2 size={22}/></span><b>{rows.length ? 'No departments match these filters' : 'No department records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a department to begin organizing your academic directory.'}</span>{rows.length ? <button type="button" className="departments-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first department</button>}</div>}</div>

      <footer className="departments-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> departments</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Departments' ? 'Department' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
