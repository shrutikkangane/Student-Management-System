import { useMemo, useState } from 'react'
import { Bell, Menu, Search, ChevronDown, GraduationCap, CircleHelp } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import { modules } from './data/modules'
import { loadStore, saveStore, resetStore } from './api/mockStore'

export default function App() {
  const [active,setActive]=useState('Dashboard')
  const [sidebarOpen,setSidebarOpen]=useState(false)
  const [data,setData]=useState(()=>loadStore())
  const [toast,setToast]=useState('')
  const [globalSearch,setGlobalSearch]=useState('')
  const config=modules[active]
  function update(next){setData(next);saveStore(next)}
  function add(record){const next={...data,[active]:[...(data[active]||[]),record]};update(next);notify('Record added to mock database.')}
  function edit(id,record){const next={...data,[active]:(data[active]||[]).map(row=>String(row[config.fields[0][0]])===String(id)?record:row)};update(next);notify('Record updated.')}
  function remove(id){const next={...data,[active]:(data[active]||[]).filter(row=>String(row[config.fields[0][0]])!==String(id))};update(next);notify('Record deleted from mock database.')}
  function notify(message){setToast(message);window.clearTimeout(window.__smsToast);window.__smsToast=window.setTimeout(()=>setToast(''),2600)}
  function navigate(name){setActive(name);setGlobalSearch('')}
  function reset(){if(window.confirm('Reset all preview data to the original sample records?')){const next=resetStore();setData(next);notify('Mock data reset to sample records.')}}
  const date=useMemo(()=>new Intl.DateTimeFormat('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).format(new Date()),[])
  return <div className="app-shell">
    <Sidebar active={active} onNavigate={navigate} open={sidebarOpen} onClose={()=>setSidebarOpen(false)}/>
    <main className="main-area">
      <header className="topbar"><div className="topbar-left"><button className="mobile-menu" onClick={()=>setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div><div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> MOCK MODE</span><button className="top-icon" title="Help"><CircleHelp size={18}/></button><button className="top-icon notification" title="Notifications"><Bell size={18}/><i/></button><div className="top-profile">AD</div><span className="profile-name">Admin <ChevronDown size={13}/></span></div></header>
      <div className="content-wrap">{active==='Dashboard'?<Dashboard data={data} onNavigate={navigate}/>:<ModulePage key={active} name={active} config={config} rows={data[active]||[]} onAdd={add} onUpdate={edit} onDelete={remove}/>}</div>
      <footer className="app-footer"><span>© 2026 CampusFlow · Student Management System</span><button onClick={reset}>Reset demo data</button><span>Frontend preview · API integration pending</span></footer>
    </main>
    {toast&&<div className="toast-message">{toast}</div>}
  </div>
}
