import { useMemo, useState } from 'react'
import { School, Building2, Users, BookOpen, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, DoorOpen, MapPin } from 'lucide-react'
import Modal from '../components/Modal'
import './ClassroomsManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const initials = value => String(value || 'Classroom').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

function ClassroomActions({ classroom, onEdit, onDelete }) {
  return <div className="classrooms-actions"><button type="button" aria-label={`Edit ${classroom.class_name || 'classroom'}`} title="Edit classroom" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${classroom.class_name || 'classroom'}`} title="Delete classroom" className="classrooms-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function ClassroomIdentity({ classroom }) {
  return <div className="classrooms-identity"><span className="classrooms-avatar" aria-hidden="true">{initials(classroom.class_name)}</span><span><b>{valueOf(classroom.class_name)}</b><small>Classroom ID #{valueOf(classroom.class_id)}</small></span></div>
}

export default function ClassroomsManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [building, setBuilding] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const buildings = useMemo(() => [...new Set(rows.map(row => String(row.building_name || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const capacity = rows.map(row => numberOf(row.capacity)).filter(value => value !== null)
    const courseLinks = rows.filter(row => String(row.course_name || '').trim()).length
    return [
      { label: 'Classrooms', value: rows.length, note: 'Records in this directory', Icon: School, tone: 'indigo' },
      { label: 'Total capacity', value: capacity.reduce((sum, value) => sum + value, 0), note: `Combined capacity from ${capacity.length} records`, Icon: Users, tone: 'blue' },
      { label: 'Buildings', value: buildings.length, note: 'Represented in classroom records', Icon: Building2, tone: 'teal' },
      { label: 'Course allocations', value: courseLinks, note: 'Classrooms with a course listed', Icon: BookOpen, tone: 'violet' }
    ]
  }, [rows, buildings])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.class_id, row.class_name, row.room_number, row.building_name, row.floor_number, row.course_name, row.student_id].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!building || String(row.building_name || '') === building)
  }), [rows, normalizedQuery, building])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setBuilding(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = classroom => { if (window.confirm(`Delete ${classroom.class_name || 'this classroom'}?`)) onDelete(classroom[idKey]) }

  return <div className="classrooms-page">
    <header className="classrooms-heading"><div className="classrooms-heading-copy"><span className="classrooms-eyebrow">CAMPUS WORKSPACE <i>/</i> CLASSROOMS</span><div className="classrooms-title-line"><span className="classrooms-title-icon"><School size={21}/></span><div><h1>Classrooms Management</h1><p>Manage learning spaces, room capacity, buildings and course assignments.</p></div></div></div><div className="classrooms-heading-actions"><span className="classrooms-caption"><DoorOpen size={14}/> Campus spaces</span><button type="button" className="btn btn-primary classrooms-add" onClick={() => setModal({})}><Plus size={17}/> Add New Classroom</button></div></header>

    <section className="classrooms-stats" aria-label="Classroom overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`classrooms-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="classrooms-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong>{value.toLocaleString('en-IN')}</strong><small>{note}</small></article>)}</section>

    <section className="classrooms-directory" aria-labelledby="classrooms-directory-title"><div className="classrooms-directory-head"><div><span className="classrooms-eyebrow">CAMPUS SPACE DIRECTORY</span><h2 id="classrooms-directory-title">Classroom directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'classroom' : 'classrooms'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="classrooms-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="classrooms-toolbar"><label className="classrooms-search"><Search size={17}/><input aria-label="Search classrooms by class, room, building, course or student ID" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search class, room, building or course"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="classrooms-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by building</span><select aria-label="Filter by building" value={building} onChange={event => { setBuilding(event.target.value); setPage(1) }}><option value="">All buildings</option>{buildings.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="classrooms-clear" onClick={clear} disabled={!normalizedQuery && !building}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || building) && <div className="classrooms-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{building && <button type="button" onClick={() => { setBuilding(''); setPage(1) }}>Building: {building} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="classrooms-table-scroll"><table className="classrooms-table"><thead><tr><th>CLASSROOM</th><th>ROOM</th><th>BUILDING</th><th>FLOOR</th><th>CAPACITY</th><th>COURSE</th><th>STUDENT ID</th><th className="classrooms-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((classroom, index) => <tr key={`${classroom[idKey] ?? 'classroom'}-${index}`} style={{ '--row-index': index }}><td><ClassroomIdentity classroom={classroom}/></td><td><span className="classrooms-room"><DoorOpen size={13}/>{valueOf(classroom.room_number)}</span></td><td><span className="classrooms-building"><MapPin size={13}/>{valueOf(classroom.building_name)}</span></td><td><span className="classrooms-floor">{valueOf(classroom.floor_number)}</span></td><td><span className="classrooms-capacity">{numberOf(classroom.capacity) === null ? '—' : numberOf(classroom.capacity).toLocaleString('en-IN')}</span></td><td><span className="classrooms-course">{valueOf(classroom.course_name)}</span></td><td><span className="classrooms-student-id">#{valueOf(classroom.student_id)}</span></td><td><ClassroomActions classroom={classroom} onEdit={() => setModal({ record: classroom })} onDelete={() => remove(classroom)}/></td></tr>) : <tr><td colSpan="8" className="classrooms-empty"><span className="classrooms-empty-icon"><School size={22}/></span><b>{rows.length ? 'No classrooms match these filters' : 'No classroom records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a classroom to start organizing campus spaces.'}</span>{rows.length ? <button type="button" className="classrooms-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first classroom</button>}</td></tr>}
      </tbody></table></div>
      <div className="classrooms-mobile-list">{shown.length ? shown.map((classroom, index) => <article className="classrooms-mobile-card" key={`mobile-${classroom[idKey] ?? 'classroom'}-${index}`} style={{ '--row-index': index }}><div className="classrooms-mobile-head"><ClassroomIdentity classroom={classroom}/><ClassroomActions classroom={classroom} onEdit={() => setModal({ record: classroom })} onDelete={() => remove(classroom)}/></div><div className="classrooms-mobile-grid"><div><span>Room</span><b>{valueOf(classroom.room_number)}</b></div><div><span>Building</span><b>{valueOf(classroom.building_name)}</b></div><div><span>Floor</span><b>{valueOf(classroom.floor_number)}</b></div><div><span>Capacity</span><b>{numberOf(classroom.capacity) === null ? '—' : numberOf(classroom.capacity).toLocaleString('en-IN')}</b></div><div><span>Course</span><b>{valueOf(classroom.course_name)}</b></div><div><span>Student ID</span><b>#{valueOf(classroom.student_id)}</b></div></div></article>) : <div className="classrooms-mobile-empty"><span className="classrooms-empty-icon"><School size={22}/></span><b>{rows.length ? 'No classrooms match these filters' : 'No classroom records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filter.' : 'Add a classroom to start organizing campus spaces.'}</span>{rows.length ? <button type="button" className="classrooms-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first classroom</button>}</div>}</div>
      <footer className="classrooms-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> classrooms</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Classrooms' ? 'Classroom' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
