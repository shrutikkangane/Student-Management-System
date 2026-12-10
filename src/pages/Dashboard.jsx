import { Users, BookOpen, Wallet, ArrowUpRight, GraduationCap, Building2, CalendarCheck, ClipboardList, BookMarked, ChevronRight, Sparkles, Clock3, CircleCheck, Plus, TrendingUp, Activity, IndianRupee, ChartNoAxesColumnIncreasing } from 'lucide-react'
import { moduleNames } from '../data/modules'
import './Dashboard.css'

const iconMap = {Students:GraduationCap,Departments:Building2,Faculty:Users,Courses:BookOpen,Attendance:CalendarCheck,Assignments:ClipboardList,Library:BookMarked}

export default function Dashboard({data,onNavigate,seedMode}) {
  const students=data.Students||[], faculty=data.Faculty||[], courses=data.Courses||[], attendance=data.Attendance||[], departments=data.Departments||[], fees=data.Fees||[]
  const paidFees=fees.filter(row=>String(row.fees_paid).toLowerCase()==='yes')
  const feeTotal=paidFees.reduce((sum,row)=>sum+Number(row.amount||0),0)
  const presentCount=attendance.filter(row=>String(row.status).toLowerCase()==='present').length
  const attendanceRate=attendance.length?Math.round(presentCount/attendance.length*100):null
  const recent=students.slice(-5).reverse()
  const departmentNames=new Map(departments.map(row=>[String(row.dept_id),row.dept_name]))
  const departmentCounts=students.reduce((counts,row)=>{
    const key=String(row.dept_id||'unassigned')
    counts.set(key,(counts.get(key)||0)+1)
    return counts
  },new Map())
  const departmentBars=[...departmentCounts.entries()].sort((a,b)=>b[1]-a[1]).slice(0,5)
  const maxDepartmentCount=Math.max(1,...departmentBars.map(([,count])=>count))
  const absentCount=attendance.filter(row=>String(row.status).toLowerCase()==='absent').length
  const lateCount=attendance.filter(row=>String(row.status).toLowerCase()==='late').length
  const stats=[
    {label:'Student records',value:students.length,note:'Across your departments',icon:GraduationCap,cls:'mint'},
    {label:'Faculty records',value:faculty.length,note:'People in your directory',icon:Users,cls:'lavender'},
    {label:'Courses',value:courses.length,note:'Available in this workspace',icon:BookOpen,cls:'peach'},
    {label:'Attendance recorded',value:attendanceRate===null?'—':`${attendanceRate}%`,note:attendance.length?`${presentCount} present of ${attendance.length} entries`:'No attendance entries yet',icon:CalendarCheck,cls:'sky'}
  ]
  return <div className="dashboard-page">
    <section className="hero-welcome dashboard-welcome"><div className="hero-copy"><div className="eyebrow"><Sparkles size={14}/> CAMPUSFLOW OVERVIEW</div><h1>Your campus,<br/><em>in focus.</em></h1><p>A considered view of the records and activity currently in your workspace.</p><button className="hero-cta" onClick={()=>onNavigate('Students')}><Plus size={17}/> Add a student <ArrowUpRight size={16}/></button></div><div className="hero-art" aria-hidden="true"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="art-card card-top"><span className="art-icon"><GraduationCap size={20}/></span><div><b>Campus directory</b><small>{students.length} student records</small></div><span className="art-dot"/></div><div className="art-number"><strong>{students.length.toString().padStart(2,'0')}</strong><span>STUDENT<br/>RECORDS</span></div><div className="art-card card-bottom"><span className="mini-bars"><i/><i/><i/><i/><i/></span><div><b>Workspace activity</b><small>{attendance.length} attendance entries</small></div></div></div></section>
    <div className="section-intro"><div><span className="section-kicker">WORKSPACE SNAPSHOT</span><h2>Campus at a glance</h2></div><span className="live-label"><i/> {seedMode?'Local demo data':'Current API records'}</span></div>
    <div className="stats-grid">{stats.map((stat,index)=><article className="stat-card" style={{'--card-index':index}} key={stat.label}><div className="stat-card-head"><span>{stat.label}</span><span className={`stat-icon ${stat.cls}`}><stat.icon size={19}/></span></div><div className="stat-value">{stat.value}</div><div className="stat-foot"><span>{stat.note}</span></div></article>)}</div>
    <div className="dashboard-analytics">
      <section className="panel analytics-panel"><div className="panel-heading"><div><span className="section-kicker">STUDENT DISTRIBUTION</span><h2>By department</h2><p>Grouped from the student records currently loaded.</p></div><span className="panel-heading-icon"><ChartNoAxesColumnIncreasing size={17}/></span></div>{departmentBars.length?<div className="department-chart">{departmentBars.map(([key,count],index)=><div className="department-bar-row" key={key}><span className="department-bar-label">{departmentNames.get(key)|| (key==='unassigned'?'Not assigned':`Department ${key}`)}</span><div className="department-bar-track"><span className={`department-bar-fill department-fill-${index%5}`} style={{'--bar-width':`${count/maxDepartmentCount*100}%`}}/></div><b>{count}</b></div>)}</div>:<div className="chart-empty"><span><GraduationCap size={20}/></span><b>Department data will appear here</b><small>Add student records to see the distribution.</small></div>}</section>
      <section className="panel analytics-panel attendance-panel"><div className="panel-heading"><div><span className="section-kicker">ATTENDANCE</span><h2>Recorded sessions</h2><p>Based on attendance entries in this workspace.</p></div><span className="panel-heading-icon"><Activity size={17}/></span></div><div className="attendance-visual"><div className="attendance-ring" style={{'--attendance-rate':`${attendanceRate||0}%`}}><div><strong>{attendanceRate===null?'—':`${attendanceRate}%`}</strong><span>present</span></div></div><div className="attendance-legend"><div><i className="legend-present"/><span>Present</span><b>{presentCount}</b></div><div><i className="legend-absent"/><span>Absent</span><b>{absentCount}</b></div><div><i className="legend-late"/><span>Late</span><b>{lateCount}</b></div><div className="attendance-total"><span>Total entries</span><b>{attendance.length}</b></div></div></div></section>
    </div>
    <div className="dashboard-lower"><section className="panel activity-panel"><div className="panel-heading"><div><span className="section-kicker">RECENT RECORDS</span><h2>Recently added students</h2><p>Student entries from the current workspace.</p></div><button className="text-action" onClick={()=>onNavigate('Students')}>View directory <ArrowUpRight size={15}/></button></div>{recent.length?<div className="recent-list">{recent.map((student,index)=><div className="recent-row" key={student.student_id||index}><div className="person-avatar">{String(student.name||'ST').split(' ').map(part=>part[0]).slice(0,2).join('')}</div><div className="person-info"><b>{student.name}</b><small>{student.email}</small></div><span className="dept-chip">{departmentNames.get(String(student.dept_id))||`Dept. ${student.dept_id||'—'}`}</span><span className="record-status"><CircleCheck size={13}/> In directory</span></div>)}</div>:<div className="empty-dashboard"><span className="chart-empty-icon"><GraduationCap size={20}/></span><b>No student records yet</b><span>Add a student to begin building your directory.</span></div>}</section>
    <section className="panel quick-panel"><div className="panel-heading"><div><span className="section-kicker">QUICK ACCESS</span><h2>Workspace areas</h2><p>Go directly to a management module.</p></div></div><div className="quick-grid">{moduleNames.slice(0,8).map(name=>{const Icon=iconMap[name]||BookOpen;return <button key={name} onClick={()=>onNavigate(name)}><span className="quick-icon"><Icon size={18}/></span><span><b>{name}</b><small>{(data[name]||[]).length} records</small></span><ChevronRight size={16}/></button>})}</div></section></div>
    <div className="dashboard-revenue-strip"><span className="revenue-strip-icon"><Wallet size={17}/></span><span><small>Fees marked paid</small><b>{paidFees.length} {paidFees.length===1?'payment':'payments'} recorded</b></span><strong><IndianRupee size={17}/>{feeTotal.toLocaleString('en-IN')}</strong><span className="revenue-strip-caption">From current fee records</span></div>
    <div className="bottom-note"><div className="note-symbol"><Clock3 size={17}/></div><div><b>{seedMode?'Demo workspace':'Connected workspace'}</b><span>{seedMode?'Changes made in this presentation are saved in this browser.':'Records are loaded from your configured backend.'}</span></div><span className="demo-tag">{seedMode?'DEMO DATA':'BACKEND DATA'}</span></div>
  </div>
}
