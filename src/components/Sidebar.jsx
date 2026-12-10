import { LayoutDashboard, GraduationCap, Building2, Users, BookOpen, LibraryBig, School, ClipboardList, IndianRupee, FilePenLine, ChartNoAxesColumn, BookMarked, CalendarCheck, ClipboardCheck, House, PanelLeftClose } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { navGroups, modules } from '../data/modules'

const icons = {LayoutDashboard,GraduationCap,Building2,Users,BookOpen,LibraryBig,School,ClipboardList,IndianRupee,FilePenLine,ChartNoAxesColumn,BookMarked,CalendarCheck,ClipboardCheck,House}
export default function Sidebar({active,user,onNavigate,open,onClose}) {
  const sidebarRef=useRef(null)
  const name = user?.fullName || user?.name || user?.email || 'Campus user'
  const initials = name.split(/\s+/).map(part=>part[0]).slice(0,2).join('').toUpperCase()
  useEffect(()=>{
    if(!open||!window.matchMedia('(max-width: 800px)').matches)return
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const handler=event=>event.key==='Escape'&&onClose()
    window.addEventListener('keydown',handler)
    return()=>{document.body.style.overflow=previousOverflow;window.removeEventListener('keydown',handler)}
  },[open,onClose])
  useEffect(()=>{
    const media=window.matchMedia('(max-width: 800px)')
    const sync=()=>{if(sidebarRef.current)sidebarRef.current.inert=media.matches&&!open}
    sync();media.addEventListener('change',sync)
    return()=>media.removeEventListener('change',sync)
  },[open])
  return <><button type="button" aria-label="Close navigation" tabIndex={open?0:-1} className={`mobile-scrim ${open?'visible':''}`} onClick={onClose}/><aside ref={sidebarRef} id="workspace-navigation" className={`sidebar ${open?'sidebar-open':''}`} aria-label="Main navigation">
    <div className="brand"><div className="brand-logo">C</div><div><b>CampusFlow</b><small>STUDENT PORTAL</small></div><button className="sidebar-close" aria-label="Close navigation" onClick={onClose}><PanelLeftClose size={18}/></button></div>
    <nav className="nav-scroll" aria-label="Workspace"><div className="nav-group"><div className="nav-caption">CAMPUSFLOW</div><button className="nav-link" onClick={()=>{onNavigate('Home');onClose()}}><House size={17}/><span>Public home</span></button></div>{navGroups.map(group=><div className="nav-group" key={group.title}><div className="nav-caption">{group.title}</div>{group.items.map(item=>{const Icon=icons[modules[item]?.icon]||LayoutDashboard;return <button key={item} className={`nav-link ${active===item?'active':''}`} aria-current={active===item?'page':undefined} onClick={()=>{onNavigate(item);onClose()}}><Icon size={17}/><span>{item}</span></button>})}</div>)}</nav>
    <div className="sidebar-user"><div className="user-avatar">{initials}</div><div><b>{name}</b><small>{user?.guest ? 'GUEST DEMO · LOCAL' : user?.demo ? 'DEMO ONLY' : 'Signed in'}</small></div><span className="online-indicator"/></div>
  </aside></>
}
