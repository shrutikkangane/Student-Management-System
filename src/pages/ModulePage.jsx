import { useMemo, useState } from 'react'
import { Search, Plus, RefreshCw, Pencil, Trash2, Database, ChevronLeft, ChevronRight, ArrowUpRight, X } from 'lucide-react'
import Modal from '../components/Modal'
import { API_CONFIG } from '../api/config'
import StudentsManagement from './StudentsManagement'
import DepartmentsManagement from './DepartmentsManagement'
import FacultyManagement from './FacultyManagement'
import CoursesManagement from './CoursesManagement'
import SubjectsManagement from './SubjectsManagement'
import ClassroomsManagement from './ClassroomsManagement'
import EnrollmentsManagement from './EnrollmentsManagement'
import FeesManagement from './FeesManagement'
import AttendanceManagement from './AttendanceManagement'
import AssignmentsManagement from './AssignmentsManagement'
import ExaminationsManagement from './ExaminationsManagement'
import ResultsManagement from './ResultsManagement'
import LibraryManagement from './LibraryManagement'
import HostelManagement from './HostelManagement'

const singular = name => name === 'Hostel' ? name : name.endsWith('s') ? name.slice(0,-1) : name

const pretty = value => value===null||value===undefined||value===''?'-':String(value)
export default function ModulePage({name,config,rows,onAdd,onUpdate,onDelete}) {
  if (name === 'Students') return <StudentsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Departments') return <DepartmentsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Faculty') return <FacultyManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Courses') return <CoursesManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Subjects') return <SubjectsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Classrooms') return <ClassroomsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Enrollments') return <EnrollmentsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Fees') return <FeesManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Attendance') return <AttendanceManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Assignments') return <AssignmentsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Examinations') return <ExaminationsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Results') return <ResultsManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Library') return <LibraryManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  if (name === 'Hostel') return <HostelManagement name={name} config={config} rows={rows} onAdd={onAdd} onUpdate={onUpdate} onDelete={onDelete}/>
  const [query,setQuery]=useState(''),[modal,setModal]=useState(null),[page,setPage]=useState(1)
  const pageSize=8
  const visible=useMemo(()=>rows.filter(row=>Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())),[rows,query])
  const pages=Math.max(1,Math.ceil(visible.length/pageSize)),safePage=Math.min(page,pages),pageRows=visible.slice((safePage-1)*pageSize,safePage*pageSize)
  const idKey=config.fields[0][0]
  const displayedFields=config.fields.slice(0,7)
  function save(record){if(modal.record)onUpdate(modal.record[idKey],record);else onAdd(record);setModal(null)}
  return <div className="module-page">
    <header className="module-title-row"><div className="module-heading"><span className="kicker">CAMPUS WORKSPACE <i>/</i> {name.toUpperCase()}</span><div className="module-heading-title"><span className="module-heading-icon"><Database size={19}/></span><div><h1>{name}</h1><p>Review and manage {name.toLowerCase()} records in one place.</p></div></div></div><button className="btn btn-primary module-add-button" onClick={()=>setModal({})}><Plus size={16}/> Add {singular(name)} <ArrowUpRight size={14}/></button></header>
    <div className="module-summary-row"><div className="module-summary"><span className="module-summary-icon"><Database size={16}/></span><div><b>{rows.length.toLocaleString('en-IN')}</b><span>Total records</span></div></div><div className="module-summary-divider"/><div className="module-summary-context"><span className="data-state-dot"/><span>{API_CONFIG.useSeedData ? 'Demo workspace' : 'Connected backend'}</span><small>{API_CONFIG.useSeedData ? 'Saved in this browser' : 'Loaded from configured API'}</small></div><div className="module-summary-end"><span className="module-summary-label">CURRENT VIEW</span><b>{visible.length.toLocaleString('en-IN')} {visible.length===1?'record':'records'}</b></div></div>
    <section className="panel records-panel"><div className="records-toolbar"><div className="records-toolbar-title"><div><span className="section-kicker">RECORD DIRECTORY</span><h2>{name} records</h2></div><span className="records-count"><span className="data-state-dot"/>{visible.length} results</span></div><div className="records-toolbar-controls"><label className="search-field"><Search size={17}/><input aria-label={`Search ${name}`} value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={`Search ${name.toLowerCase()}...`}/>{query&&<button aria-label="Clear search" onClick={()=>setQuery('')}><X size={14}/></button>}</label><div className="toolbar-meta"><span><Database size={14}/> {API_CONFIG.useSeedData ? 'Local preview data' : 'Backend records'}</span><button className="btn btn-light btn-sm" onClick={()=>{setQuery('');setPage(1)}}><RefreshCw size={14}/> Reset search</button></div></div></div>
      <div className="table-scroll"><table className="records-table"><thead><tr>{displayedFields.map(f=><th key={f[0]}>{f[1]}</th>)}<th className="action-col">ACTIONS</th></tr></thead><tbody>{pageRows.length?pageRows.map((row,index)=><tr key={`${row[idKey]??index}-${index}`} style={{'--row-index':index}}>{displayedFields.map(f=><td key={f[0]}>{pretty(row[f[0]])}</td>)}<td><div className="row-actions"><button aria-label={`Edit ${name} record`} title="Edit record" onClick={()=>setModal({record:row})}><Pencil size={15}/></button><button aria-label={`Delete ${name} record`} title="Delete record" className="danger-action" onClick={()=>{if(window.confirm(`Delete this ${name.toLowerCase()} record?`))onDelete(row[idKey])}}><Trash2 size={15}/></button></div></td></tr>):<tr><td colSpan={displayedFields.length+1} className="empty-state"><span className="empty-state-mark"><Database size={20}/></span><b>{query ? 'No matching records' : 'Your directory is ready'}</b><span>{query ? 'Try a different search term or clear the search.' : `There are no ${name.toLowerCase()} records here yet.`}</span>{!query&&<button type="button" className="btn btn-light empty-add-button" onClick={()=>setModal({})}><Plus size={14}/> Add the first {singular(name).toLowerCase()}</button>}</td></tr>}</tbody></table></div>
      <div className="table-footer"><span>Showing <b>{visible.length?((safePage-1)*pageSize)+1:0}-{Math.min(safePage*pageSize,visible.length)}</b> of <b>{visible.length}</b> records</span><div className="pagination"><button aria-label="Previous page" disabled={safePage<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/></button><span>Page {safePage} of {pages}</span><button aria-label="Next page" disabled={safePage>=pages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={15}/></button></div></div>
    </section>
    <div className="info-banner"><span aria-hidden="true">i</span><div><b>{API_CONFIG.useSeedData ? 'Local preview data' : 'Backend data'}</b><p>{API_CONFIG.useSeedData ? 'Changes are stored locally in this browser. No backend or MySQL connection is active.' : 'This page uses records returned by the configured API.'}</p></div></div>
    {modal&&<Modal title={singular(name)} fields={config.fields} record={modal.record} onClose={()=>setModal(null)} onSave={save}/>}
  </div>
}
