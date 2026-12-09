import { useMemo, useState } from 'react'
import { Search, Plus, RefreshCw, Pencil, Trash2, Database, ChevronLeft, ChevronRight } from 'lucide-react'
import Modal from '../components/Modal'

const pretty = value => value===null||value===undefined||value===''?'—':String(value)
export default function ModulePage({name,config,rows,onAdd,onUpdate,onDelete}) {
  const [query,setQuery]=useState(''),[modal,setModal]=useState(null),[page,setPage]=useState(1)
  const pageSize=8
  const visible=useMemo(()=>rows.filter(row=>Object.values(row).join(' ').toLowerCase().includes(query.toLowerCase())),[rows,query])
  const pages=Math.max(1,Math.ceil(visible.length/pageSize)),pageRows=visible.slice((page-1)*pageSize,page*pageSize)
  const idKey=config.fields[0][0]
  function save(record){if(modal.record)onUpdate(modal.record[idKey],record);else onAdd(record);setModal(null)}
  return <div className="module-page">
    <div className="module-title-row"><div><span className="kicker">MANAGEMENT / {name.toUpperCase()}</span><h1>{name}</h1><p>View and manage {name.toLowerCase()} information in your campus system.</p></div><button className="btn btn-primary" onClick={()=>setModal({})}><Plus size={16}/> Add {name.slice(0,-1)||'record'}</button></div>
    <section className="panel records-panel"><div className="records-toolbar"><div className="search-field"><Search size={17}/><input value={query} onChange={e=>{setQuery(e.target.value);setPage(1)}} placeholder={`Search ${name.toLowerCase()}...`}/>{query&&<button onClick={()=>setQuery('')}>Clear</button>}</div><div className="toolbar-meta"><span><Database size={14}/> Mock database</span><button className="btn btn-light btn-sm" onClick={()=>{setQuery('');setPage(1)}}><RefreshCw size={14}/> Reset search</button></div></div>
      <div className="table-scroll"><table className="records-table"><thead><tr>{config.fields.slice(0,7).map(f=><th key={f[0]}>{f[1]}</th>)}<th className="action-col">ACTIONS</th></tr></thead><tbody>{pageRows.length?pageRows.map((row,index)=><tr key={`${row[idKey]??index}-${index}`}>{config.fields.slice(0,7).map(f=><td key={f[0]}>{pretty(row[f[0]])}</td>)}<td><div className="row-actions"><button title="Edit record" onClick={()=>setModal({record:row})}><Pencil size={15}/></button><button title="Delete record" className="danger-action" onClick={()=>{if(window.confirm(`Delete this ${name.toLowerCase()} record from mock data?`))onDelete(row[idKey])}}><Trash2 size={15}/></button></div></td></tr>):<tr><td colSpan={9} className="empty-state"><Database size={25}/><b>No records found</b><span>Try another search or add a new record.</span></td></tr>}</tbody></table></div>
      <div className="table-footer"><span>Showing <b>{visible.length?((page-1)*pageSize)+1:0}–{Math.min(page*pageSize,visible.length)}</b> of <b>{visible.length}</b> records</span><div className="pagination"><button disabled={page<=1} onClick={()=>setPage(p=>p-1)}><ChevronLeft size={15}/></button><span>Page {page} of {pages}</span><button disabled={page>=pages} onClick={()=>setPage(p=>p+1)}><ChevronRight size={15}/></button></div></div>
    </section>
    <div className="info-banner"><span>ⓘ</span><div><b>Frontend mock mode</b><p>Changes are saved in this browser using LocalStorage. No backend or MySQL connection is active. The REST API contract is documented for a later phase.</p></div></div>
    {modal&&<Modal title={name.slice(0,-1)||name} fields={config.fields} record={modal.record} onClose={()=>setModal(null)} onSave={save}/>}
  </div>
}
