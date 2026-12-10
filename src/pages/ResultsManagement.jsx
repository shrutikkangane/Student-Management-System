import { useMemo, useState } from 'react'
import { ChartNoAxesColumn, Users, Award, Percent, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, BookOpen, GraduationCap, FileCheck2 } from 'lucide-react'
import Modal from '../components/Modal'
import './ResultsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const fullName = result => [result.student_Fname, result.student_Lname].filter(value => value !== null && value !== undefined && String(value).trim()).join(' ').trim()
const initials = value => String(value || 'Student').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const scorePercent = result => {
  const score = numberOf(result.marks_obtained)
  const maximum = numberOf(result.max_marks)
  return score === null || maximum === null || maximum <= 0 ? null : score / maximum * 100
}

function ResultActions({ result, onEdit, onDelete }) {
  return <div className="results-actions"><button type="button" aria-label={`Edit result ${result.result_id}`} title="Edit result" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete result ${result.result_id}`} title="Delete result" className="results-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function StudentIdentity({ result }) {
  const name = fullName(result)
  return <div className="results-identity"><span className="results-avatar" aria-hidden="true">{initials(name)}</span><span><b>{name || 'Unnamed student'}</b><small>Student ID #{valueOf(result.student_id)}</small></span></div>
}

function ScoreDisplay({ result }) {
  const percent = scorePercent(result)
  return <span className="results-score"><b>{valueOf(result.marks_obtained)}<i>/</i>{valueOf(result.max_marks)}</b>{percent !== null && <small><span><i style={{ width: `${Math.max(0, Math.min(percent, 100))}%` }}/></span>{Math.round(percent)}%</small>}</span>
}

export default function ResultsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [grade, setGrade] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const grades = useMemo(() => [...new Set(rows.map(row => String(row.Grade || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const students = new Set(rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '').map(String))
    const validScores = rows.map(row => scorePercent(row)).filter(value => value !== null)
    const average = validScores.length ? `${Math.round(validScores.reduce((sum, value) => sum + value, 0) / validScores.length)}%` : '—'
    const gradeCount = rows.filter(row => String(row.Grade || '').trim()).length
    return [
      { label: 'Result records', value: rows.length, note: 'Entries in this directory', Icon: ChartNoAxesColumn, tone: 'indigo' },
      { label: 'Students represented', value: students.size, note: 'Distinct student IDs linked', Icon: Users, tone: 'blue' },
      { label: 'Average score', value: average, note: validScores.length ? `Calculated from ${validScores.length} valid score records` : 'No valid score and maximum pairs recorded', Icon: Percent, tone: 'teal' },
      { label: 'Grades recorded', value: gradeCount, note: 'Results with a grade entered', Icon: Award, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.result_id, row.student_id, row.exam_id, row.student_Fname, row.student_Lname, row.Student_department, row.Semester, row.Subject_name, row.marks_obtained, row.max_marks, row.Grade].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!grade || String(row.Grade || '') === grade)
  }), [rows, normalizedQuery, grade])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setGrade(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = result => { if (window.confirm(`Delete result ${result.result_id || ''}?`)) onDelete(result[idKey]) }

  return <div className="results-page">
    <header className="results-heading"><div className="results-heading-copy"><span className="results-eyebrow">CAMPUS WORKSPACE <i>/</i> RESULTS</span><div className="results-title-line"><span className="results-title-icon"><ChartNoAxesColumn size={21}/></span><div><h1>Results Management</h1><p>Review student performance, marks, grades and assessment links.</p></div></div></div><div className="results-heading-actions"><span className="results-caption"><FileCheck2 size={14}/> Academic outcomes</span><button type="button" className="btn btn-primary results-add" onClick={() => setModal({})}><Plus size={17}/> Add New Result</button></div></header>

    <section className="results-stats" aria-label="Results overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`results-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="results-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</strong><small>{note}</small></article>)}</section>

    <section className="results-directory" aria-labelledby="results-directory-title"><div className="results-directory-head"><div><span className="results-eyebrow">ACADEMIC OUTCOMES</span><h2 id="results-directory-title">Results directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'result' : 'results'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="results-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="results-toolbar"><label className="results-search"><Search size={17}/><input aria-label="Search results by student, subject, exam, department or grade" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search student, subject, exam or grade"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="results-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by grade</span><select aria-label="Filter by grade" value={grade} onChange={event => { setGrade(event.target.value); setPage(1) }}><option value="">All grades</option>{grades.map(value => <option key={value} value={value}>Grade {value}</option>)}</select></label><button type="button" className="results-clear" onClick={clear} disabled={!normalizedQuery && !grade}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || grade) && <div className="results-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{grade && <button type="button" onClick={() => { setGrade(''); setPage(1) }}>Grade: {grade} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="results-table-scroll"><table className="results-table"><thead><tr><th>STUDENT</th><th>SUBJECT</th><th>DEPARTMENT</th><th>SEMESTER</th><th>SCORE</th><th>GRADE</th><th>EXAM ID</th><th className="results-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((result, index) => <tr key={`${result[idKey] ?? 'result'}-${index}`} style={{ '--row-index': index }}><td><StudentIdentity result={result}/></td><td><span className="results-subject"><BookOpen size={13}/>{valueOf(result.Subject_name)}</span></td><td><span className="results-department">{valueOf(result.Student_department)}</span></td><td><span className="results-semester">{valueOf(result.Semester)}</span></td><td><ScoreDisplay result={result}/></td><td><span className="results-grade">{valueOf(result.Grade)}</span></td><td><span className="results-exam-id">#{valueOf(result.exam_id)}</span></td><td><ResultActions result={result} onEdit={() => setModal({ record: result })} onDelete={() => remove(result)}/></td></tr>) : <tr><td colSpan="8" className="results-empty"><span className="results-empty-icon"><ChartNoAxesColumn size={22}/></span><b>{rows.length ? 'No results match these filters' : 'No result records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a result to begin tracking academic outcomes.'}</span>{rows.length ? <button type="button" className="results-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first result</button>}</td></tr>}
      </tbody></table></div>
      <div className="results-mobile-list">{shown.length ? shown.map((result, index) => <article className="results-mobile-card" key={`mobile-${result[idKey] ?? 'result'}-${index}`} style={{ '--row-index': index }}><div className="results-mobile-head"><StudentIdentity result={result}/><ResultActions result={result} onEdit={() => setModal({ record: result })} onDelete={() => remove(result)}/></div><div className="results-mobile-grid"><div><span>Subject</span><b>{valueOf(result.Subject_name)}</b></div><div><span>Department</span><b>{valueOf(result.Student_department)}</b></div><div><span>Semester</span><b>{valueOf(result.Semester)}</b></div><div><span>Score</span><b>{valueOf(result.marks_obtained)} / {valueOf(result.max_marks)}{scorePercent(result) !== null && ` · ${scorePercent(result)}%`}</b></div><div><span>Grade</span><b><span className="results-grade">{valueOf(result.Grade)}</span></b></div><div><span>Exam ID</span><b>#{valueOf(result.exam_id)}</b></div></div></article>) : <div className="results-mobile-empty"><span className="results-empty-icon"><ChartNoAxesColumn size={22}/></span><b>{rows.length ? 'No results match these filters' : 'No result records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a result to begin tracking academic outcomes.'}</span>{rows.length ? <button type="button" className="results-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first result</button>}</div>}</div>
      <footer className="results-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> results</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Results' ? 'Result' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
