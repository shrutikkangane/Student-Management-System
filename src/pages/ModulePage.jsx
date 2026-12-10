import { useMemo, useState } from 'react'
import { Search, Plus, RefreshCw, Pencil, Trash2, Database, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from '../components/Modal'
import { API_CONFIG } from '../api/config'

const singular = name => name === 'Hostel' ? name : name.endsWith('s') ? name.slice(0,-1) : name

const pretty = value => value===null||value===undefined||value===''?'-':String(value)
export default function ModulePage({name,config,rows,onAdd,onUpdate,onDelete}) {
  const [query,setQuery]=useState(''),[modal,setModal]=useState(null),[page,setPage]=useState(1)
  const pageSize=8
  const visible=useMemo(()=>rows.filter(row=>Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())),[rows,query])
  const pages=Math.max(1,Math.ceil(visible.length/pageSize)),safePage=Math.min(page,pages),pageRows=visible.slice((safePage-1)*pageSize,safePage*pageSize)
  const idKey=config.fields[0][0]
  function save(record){if(modal.record)onUpdate(modal.record[idKey],record);else onAdd(record);setModal(null)}
  return <div className="module-page">
    <div className="module-title-row"><div><span className="kicker">MANAGEMENT / {name.toUpperCase()}</span><h1>{name}</h1><p>View and manage {name.toLowerCase()} information in your campus system.</p></div><button className="btn btn-primary" onClick={()=>setModal({})}><Plus size={16}/> Add {singular(name)}</button></div>
    <section className="panel records-panel"><div className="records-toolbar"><div className="search-field"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={`Search ${name.toLowerCase()}...`}/>{query&&<button onClick={()=>setQuery('')}>Clear</button>}</div><div className="toolbar-meta"><span><Database size={14}/> {API_CONFIG.useSeedData ? 'Local preview data' : 'Backend records'}</span><button className="btn btn-light btn-sm" onClick={()=>{setQuery('');setPage(1)}}><RefreshCw size={14}/> Reset search</button></div></div>
      <div className="table-scroll"><table className="records-table"><thead><tr>{config.fields.slice(0,7).map(f=><th key={f[0]}>{f[1]}</th>)}<th className="action-col">ACTIONS</th></tr></thead><tbody>{pageRows.length?pageRows.map((row,index)=><tr key={`${row[idKey]??index}-${index}`}>{config.fields.slice(0,7).map(f=><td key={f[0]}>{pretty(row[f[0]])}</td>)}<td><div className="row-actions"><button aria-label={`Edit ${name} record`} title="Edit record" onClick={()=>setModal({record:row})}><Pencil size={15}/></button><button aria-label={`Delete ${name} record`} title="Delete record" className="danger-action" onClick={()=>{if(window.confirm(`Delete this ${name.toLowerCase()} record?`))onDelete(row[idKey])}}><Trash2 size={15}/></button></div></td></tr>):<tr><td colSpan={9} className="empty-state"><Database size={25}/><b>{query ? 'No matching records' : 'No records yet'}</b><span>{query ? 'Try another search.' : 'Add a record to get started.'}</span></td></tr>}</tbody></table></div>
      <div className="table-footer"><span>Showing <b>{visible.length?((safePage-1)*pageSize)+1:0}-{Math.min(safePage*pageSize,visible.length)}</b> of <b>{visible.length}</b> records</span><div className="pagination"><button disabled={safePage<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/></button><span>Page {safePage} of {pages}</span><button disabled={safePage>=pages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={15}/></button></div></div>
    </section>
    <div className="info-banner"><span aria-hidden="true">i</span><div><b>{API_CONFIG.useSeedData ? 'Local preview data' : 'Backend data'}</b><p>{API_CONFIG.useSeedData ? 'Changes are stored locally in this browser. No backend or MySQL connection is active.' : 'This page uses records returned by the configured API.'}</p></div></div>
    {modal&&<Modal title={singular(name)} fields={config.fields} record={modal.record} onClose={()=>setModal(null)} onSave={save}/>}
  </div>
}
