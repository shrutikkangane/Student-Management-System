import { useMemo, useState } from 'react'
import { House, Users, BedDouble, IndianRupee, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, Building2, UserRound } from 'lucide-react'
import Modal from '../components/Modal'
import './HostelManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const numberOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const normalize = value => String(value || '').trim().toLowerCase()
const initials = value => String(value || 'Hostel').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()
const currency = value => numberOf(value) === null ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(numberOf(value))

function HostelActions({ hostel, onEdit, onDelete }) {
  return <div className="hostel-actions"><button type="button" aria-label={`Edit ${hostel.hostel_name || 'hostel record'}`} title="Edit hostel record" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete ${hostel.hostel_name || 'hostel record'}`} title="Delete hostel record" className="hostel-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function HostelIdentity({ hostel }) {
  return <div className="hostel-identity"><span className="hostel-avatar" aria-hidden="true">{initials(hostel.hostel_name)}</span><span><b>{valueOf(hostel.hostel_name)}</b><small>Hostel ID #{valueOf(hostel.hostel_id)}</small></span></div>
}

export default function HostelManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [roomType, setRoomType] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const statuses = useMemo(() => [...new Set(rows.map(row => String(row.hostel_status || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const roomTypes = useMemo(() => [...new Set(rows.map(row => String(row.room_type || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const students = new Set(rows.map(row => row.student_id).filter(value => value !== null && value !== undefined && value !== '').map(String))
    const active = rows.filter(row => normalize(row.hostel_status) === 'active').length
    const monthlyFees = rows.map(row => numberOf(row.monthly_fees)).filter(value => value !== null)
    return [
      { label: 'Hostel records', value: rows.length, note: 'Entries in this directory', Icon: House, tone: 'indigo' },
      { label: 'Active records', value: active, note: 'Hostel status marked active', Icon: BedDouble, tone: 'teal' },
      { label: 'Students linked', value: students.size, note: 'Distinct student IDs recorded', Icon: Users, tone: 'blue' },
      { label: 'Monthly fees listed', value: currency(monthlyFees.reduce((sum, value) => sum + value, 0)), note: `${monthlyFees.length} records with monthly fees`, Icon: IndianRupee, tone: 'violet' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.hostel_id, row.student_id, row.hostel_name, row.room_number, row.room_type, row.monthly_fees, row.joining_date, row.hostel_status].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    return text.includes(normalizedQuery.toLowerCase()) && (!status || normalize(row.hostel_status) === normalize(status)) && (!roomType || normalize(row.room_type) === normalize(roomType))
  }), [rows, normalizedQuery, status, roomType])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setStatus(''); setRoomType(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = hostel => { if (window.confirm(`Delete ${hostel.hostel_name || 'this hostel record'}?`)) onDelete(hostel[idKey]) }

  return <div className="hostel-page">
    <header className="hostel-heading"><div className="hostel-heading-copy"><span className="hostel-eyebrow">CAMPUS WORKSPACE <i>/</i> HOSTEL</span><div className="hostel-title-line"><span className="hostel-title-icon"><House size={21}/></span><div><h1>Hostel Management</h1><p>Manage student accommodation, room assignments and hostel records.</p></div></div></div><div className="hostel-heading-actions"><span className="hostel-caption"><Building2 size={14}/> Accommodation register</span><button type="button" className="btn btn-primary hostel-add" onClick={() => setModal({})}><Plus size={17}/> Add Hostel Record</button></div></header>

    <section className="hostel-stats" aria-label="Hostel overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`hostel-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="hostel-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong className={typeof value === 'string' ? 'hostel-stat-money' : ''}>{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</strong><small>{note}</small></article>)}</section>

    <section className="hostel-directory" aria-labelledby="hostel-directory-title"><div className="hostel-directory-head"><div><span className="hostel-eyebrow">STUDENT ACCOMMODATION</span><h2 id="hostel-directory-title">Hostel directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'record' : 'records'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="hostel-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="hostel-toolbar"><label className="hostel-search"><Search size={17}/><input aria-label="Search hostel records by hostel, room or student ID" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search hostel, room or student ID"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="hostel-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by hostel status</span><select aria-label="Filter by hostel status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option>{statuses.map(value => <option key={value} value={value}>{value}</option>)}</select></label><label className="hostel-filter hostel-room-filter"><BedDouble size={15}/><span className="sr-only">Filter by room type</span><select aria-label="Filter by room type" value={roomType} onChange={event => { setRoomType(event.target.value); setPage(1) }}><option value="">All room types</option>{roomTypes.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="hostel-clear" onClick={clear} disabled={!normalizedQuery && !status && !roomType}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || status || roomType) && <div className="hostel-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{status && <button type="button" onClick={() => { setStatus(''); setPage(1) }}>Status: {status} <X size={13}/></button>}{roomType && <button type="button" onClick={() => { setRoomType(''); setPage(1) }}>Room: {roomType} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="hostel-table-scroll"><table className="hostel-table"><thead><tr><th>HOSTEL</th><th>STUDENT ID</th><th>ROOM</th><th>ROOM TYPE</th><th>MONTHLY FEES</th><th>JOINING DATE</th><th>STATUS</th><th className="hostel-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((hostel, index) => <tr key={`${hostel[idKey] ?? 'hostel'}-${index}`} style={{ '--row-index': index }}><td><HostelIdentity hostel={hostel}/></td><td><span className="hostel-student-id"><UserRound size={13}/>#{valueOf(hostel.student_id)}</span></td><td><span className="hostel-room">{valueOf(hostel.room_number)}</span></td><td><span className="hostel-room-type"><BedDouble size={13}/>{valueOf(hostel.room_type)}</span></td><td><span className="hostel-fee">{currency(hostel.monthly_fees)}</span></td><td><span className="hostel-date"><CalendarDays size={13}/>{valueOf(hostel.joining_date)}</span></td><td><span className={`hostel-status ${normalize(hostel.hostel_status)}`}><i/>{valueOf(hostel.hostel_status)}</span></td><td><HostelActions hostel={hostel} onEdit={() => setModal({ record: hostel })} onDelete={() => remove(hostel)}/></td></tr>) : <tr><td colSpan="8" className="hostel-empty"><span className="hostel-empty-icon"><House size={22}/></span><b>{rows.length ? 'No hostel records match these filters' : 'No hostel records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filters.' : 'Add an accommodation record to build your hostel directory.'}</span>{rows.length ? <button type="button" className="hostel-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first hostel record</button>}</td></tr>}
      </tbody></table></div>
      <div className="hostel-mobile-list">{shown.length ? shown.map((hostel, index) => <article className="hostel-mobile-card" key={`mobile-${hostel[idKey] ?? 'hostel'}-${index}`} style={{ '--row-index': index }}><div className="hostel-mobile-head"><HostelIdentity hostel={hostel}/><HostelActions hostel={hostel} onEdit={() => setModal({ record: hostel })} onDelete={() => remove(hostel)}/></div><div className="hostel-mobile-grid"><div><span>Student ID</span><b>#{valueOf(hostel.student_id)}</b></div><div><span>Room</span><b>{valueOf(hostel.room_number)}</b></div><div><span>Room type</span><b>{valueOf(hostel.room_type)}</b></div><div><span>Monthly fee</span><b>{currency(hostel.monthly_fees)}</b></div><div><span>Joining date</span><b>{valueOf(hostel.joining_date)}</b></div><div><span>Status</span><b className={`hostel-status ${normalize(hostel.hostel_status)}`}><i/>{valueOf(hostel.hostel_status)}</b></div></div></article>) : <div className="hostel-mobile-empty"><span className="hostel-empty-icon"><House size={22}/></span><b>{rows.length ? 'No hostel records match these filters' : 'No hostel records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filters.' : 'Add an accommodation record to build your hostel directory.'}</span>{rows.length ? <button type="button" className="hostel-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first hostel record</button>}</div>}</div>
      <footer className="hostel-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> records</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Hostel' ? 'Hostel record' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
