import { useMemo, useState } from 'react'
import { FilePenLine, Users, BookOpen, Award, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, ClipboardCheck } from 'lucide-react'
import Modal from '../components/Modal'
import './ExaminationsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const initials = value => String(value || 'Examination').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

function ExamActions({ exam, onEdit, onDelete }) {
  return <div className="examinations-actions"><button type="button" aria-label={`Edit ${exam.exam_name || 'examination'}`} title="Edit examination" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${exam.exam_name || 'examination'}`} title="Delete examination" className="examinations-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function ExamIdentity({ exam }) {
  return <div className="examinations-identity"><span className="examinations-avatar" aria-hidden="true">{initials(exam.exam_name)}</span><span><b>{valueOf(exam.exam_name)}</b><small>Exam ID #{valueOf(exam.exam_id)}</small></span></div>
}

export default function ExaminationsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [type, setType] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const types = useMemo(() => [...new Set(rows.map(row => String(row.exam_type || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const studentIds = new Set(rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '').map(String))
    const totalMarks = rows.map(row => numberOf(row.total_marks)).filter(value => value !== null)
    return [
      { label: 'Examinations', value: rows.length, note: 'Records in this directory', Icon: FilePenLine, tone: 'indigo' },
      { label: 'Students referenced', value: studentIds.size, note: 'Distinct student IDs linked', Icon: Users, tone: 'blue' },
      { label: 'Exam types', value: types.length, note: 'Represented in loaded records', Icon: ClipboardCheck, tone: 'teal' },
      { label: 'Total marks available', value: totalMarks.reduce((sum, marks) => sum + marks, 0), note: `Combined marks across ${totalMarks.length} records`, Icon: Award, tone: 'violet' }
    ]
  }, [rows, types])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.exam_id, row.student_id, row.exam_name, row.subject_id, row.exam_date, row.exam_type].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!type || String(row.exam_type || '') === type)
  }), [rows, normalizedQuery, type])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setType(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = exam => { if (window.confirm(`Delete ${exam.exam_name || 'this examination'}?`)) onDelete(exam[idKey]) }

  return <div className="examinations-page">
    <header className="examinations-heading"><div className="examinations-heading-copy"><span className="examinations-eyebrow">CAMPUS WORKSPACE <i>/</i> EXAMINATIONS</span><div className="examinations-title-line"><span className="examinations-title-icon"><FilePenLine size={21}/></span><div><h1>Examinations Management</h1><p>Organize exam schedules, student links and marking details.</p></div></div></div><div className="examinations-heading-actions"><span className="examinations-caption"><ClipboardCheck size={14}/> Assessment register</span><button type="button" className="btn btn-primary examinations-add" onClick={() => setModal({})}><Plus size={17}/> Add Examination</button></div></header>

    <section className="examinations-stats" aria-label="Examination overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`examinations-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="examinations-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="examinations-directory" aria-labelledby="examinations-directory-title"><div className="examinations-directory-head"><div><span className="examinations-eyebrow">ASSESSMENT RECORDS</span><h2 id="examinations-directory-title">Examination directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'examination' : 'examinations'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="examinations-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="examinations-toolbar"><label className="examinations-search"><Search size={17}/><input aria-label="Search examinations by name, IDs, date or type" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search exam, student, subject or date"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="examinations-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by exam type</span><select aria-label="Filter by exam type" value={type} onChange={event => { setType(event.target.value); setPage(1) }}><option value="">All exam types</option>{types.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="examinations-clear" onClick={clear} disabled={!normalizedQuery && !type}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || type) && <div className="examinations-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{type && <button type="button" onClick={() => { setType(''); setPage(1) }}>Type: {type} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="examinations-table-scroll"><table className="examinations-table"><thead><tr><th>EXAMINATION</th><th>STUDENT ID</th><th>SUBJECT ID</th><th>EXAM DATE</th><th>EXAM TYPE</th><th>TOTAL MARKS</th><th>PASSING MARKS</th><th className="examinations-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((exam, index) => <tr key={`${exam[idKey] ?? 'exam'}-${index}`} style={{ '--row-index': index }}><td><ExamIdentity exam={exam}/></td><td><span className="examinations-reference">#{valueOf(exam.student_id)}</span></td><td><span className="examinations-subject"><BookOpen size={13}/>#{valueOf(exam.subject_id)}</span></td><td><span className="examinations-date"><CalendarDays size={13}/>{valueOf(exam.exam_date)}</span></td><td><span className="examinations-type">{valueOf(exam.exam_type)}</span></td><td><span className="examinations-marks">{valueOf(exam.total_marks)}</span></td><td><span className="examinations-passing">{valueOf(exam.passing_marks)}</span></td><td><ExamActions exam={exam} onEdit={() => setModal({ record: exam })} onDelete={() => remove(exam)}/></td></tr>) : <tr><td colSpan="8" className="examinations-empty"><span className="examinations-empty-icon"><FilePenLine size={22}/></span><b>{rows.length ? 'No examinations match these filters' : 'No examination records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an examination to organize assessment records.'}</span>{rows.length ? <button type="button" className="examinations-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first examination</button>}</td></tr>}
      </tbody></table></div>
      <div className="examinations-mobile-list">{shown.length ? shown.map((exam, index) => <article className="examinations-mobile-card" key={`mobile-${exam[idKey] ?? 'exam'}-${index}`} style={{ '--row-index': index }}><div className="examinations-mobile-head"><ExamIdentity exam={exam}/><ExamActions exam={exam} onEdit={() => setModal({ record: exam })} onDelete={() => remove(exam)}/></div><div className="examinations-mobile-grid"><div><span>Student ID</span><b>#{valueOf(exam.student_id)}</b></div><div><span>Subject ID</span><b>#{valueOf(exam.subject_id)}</b></div><div><span>Exam date</span><b>{valueOf(exam.exam_date)}</b></div><div><span>Exam type</span><b>{valueOf(exam.exam_type)}</b></div><div><span>Total marks</span><b>{valueOf(exam.total_marks)}</b></div><div><span>Passing marks</span><b>{valueOf(exam.passing_marks)}</b></div></div></article>) : <div className="examinations-mobile-empty"><span className="examinations-empty-icon"><FilePenLine size={22}/></span><b>{rows.length ? 'No examinations match these filters' : 'No examination records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add an examination to organize assessment records.'}</span>{rows.length ? <button type="button" className="examinations-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first examination</button>}</div>}</div>
      <footer className="examinations-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> examinations</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Examinations' ? 'Examination' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
