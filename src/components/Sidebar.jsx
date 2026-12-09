import { LayoutDashboard, GraduationCap, Building2, Users, BookOpen, LibraryBig, School, ClipboardList, IndianRupee, FilePenLine, ChartNoAxesColumn, BookMarked, CalendarCheck, ClipboardCheck, House, PanelLeftClose } from 'lucide-react'
import { navGroups, modules } from '../data/modules'

const icons = {LayoutDashboard,GraduationCap,Building2,Users,BookOpen,LibraryBig,School,ClipboardList,IndianRupee,FilePenLine,ChartNoAxesColumn,BookMarked,CalendarCheck,ClipboardCheck,House}
export default function Sidebar({active,onNavigate,open,onClose}) {
  return <><div className={`mobile-scrim ${open?'visible':''}`} onClick={onClose}/><aside className={`sidebar ${open?'sidebar-open':''}`}>
    <div className="brand"><div className="brand-logo">C</div><div><b>CampusFlow</b><small>STUDENT PORTAL</small></div><button className="sidebar-close" onClick={onClose}><PanelLeftClose size={18}/></button></div>
    <div className="nav-scroll">{navGroups.map(group=><div className="nav-group" key={group.title}><div className="nav-caption">{group.title}</div>{group.items.map(item=>{const Icon=icons[modules[item]?.icon]||LayoutDashboard;return <button key={item} className={`nav-link ${active===item?'active':''}`} onClick={()=>{onNavigate(item);onClose()}}><Icon size={17}/><span>{item}</span>{item==='Students'&&<i className="nav-count">3</i>}</button>})}</div>)}</div>
    <div className="sidebar-user"><div className="user-avatar">AD</div><div><b>Administrator</b><small>College Admin</small></div><span className="online-indicator"/></div>
  </aside></>
}
