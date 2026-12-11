import { useEffect, useRef, useState } from 'react'
import {
  Activity, ArrowDownRight, ArrowRight, ArrowUpRight, Bell, BookOpen,
  CalendarCheck, CalendarDays, ChartNoAxesColumnIncreasing, Check, CheckCircle2,
  ChevronRight, CircleDollarSign, Clock3, GraduationCap, House, Menu,
  MessageCircle, Network, ShieldCheck, Sparkles, Users, X, LayoutDashboard,
  BookUser, Building2, ClipboardCheck, LibraryBig, BedDouble, GraduationCap as GraduationCapIcon
} from 'lucide-react'
import './LandingPage.css'

const roles = {
  Student: {
    icon: GraduationCap,
    label: 'My learning',
    heading: 'A good day to make progress.',
    description: 'Your courses and campus details, together.',
    metrics: [{ label: 'GPA', value: '3.8', tone: 'violet' }, { label: 'Attendance', value: '96%', tone: 'blue' }, { label: 'Courses', value: '06', tone: 'mint' }],
    detail: 'TODAY’S TIMETABLE',
    rows: [{ icon: Clock3, main: 'Design systems', sub: 'Room B · 10:30 AM', badge: 'UP NEXT', tone: 'blue' }, { icon: BookOpen, main: 'Applied mathematics', sub: 'Room A · 1:00 PM', badge: 'UPCOMING', tone: 'neutral' }]
  },
  Faculty: {
    icon: Users,
    label: 'Teaching desk',
    heading: 'Your classes, in clear view.',
    description: 'A sample teaching workspace for the day.',
    metrics: [{ label: 'Present', value: '24', tone: 'mint' }, { label: 'Absent', value: '02', tone: 'amber' }, { label: 'Sections', value: '04', tone: 'blue' }],
    detail: 'ATTENDANCE · SAMPLE CLASS',
    rows: [{ icon: CheckCircle2, main: 'Student A', sub: 'Year 2 · Computer Science', badge: 'PRESENT', tone: 'mint' }, { icon: Clock3, main: 'Student B', sub: 'Year 2 · Computer Science', badge: 'PENDING', tone: 'amber' }]
  },
  Admin: {
    icon: ChartNoAxesColumnIncreasing,
    label: 'Campus overview',
    heading: 'The whole campus, connected.',
    description: 'A sample overview of records and operations.',
    metrics: [{ label: 'Enrollments', value: '1,284', tone: 'violet' }, { label: 'Fees tracked', value: '₹8.4L', tone: 'blue' }, { label: 'Courses', value: '36', tone: 'mint' }],
    detail: 'OPERATIONS SNAPSHOT · SAMPLE DATA',
    rows: [{ icon: CircleDollarSign, main: 'Fee records', sub: 'Billing activity overview', badge: 'TRACKED', tone: 'mint' }, { icon: GraduationCap, main: 'New enrollments', sub: 'Admissions overview', badge: 'REVIEW', tone: 'blue' }]
  }
}

const featureCards = [
  { id: 'attendance', icon: CalendarCheck, title: 'Smart attendance', text: 'Keep daily participation easy to mark, review, and find.', size: 'feature-bento-wide' },
  { id: 'fees', icon: CircleDollarSign, title: 'Fee management', text: 'Bring payment records and student details into one view.', size: '' },
  { id: 'grades', icon: ChartNoAxesColumnIncreasing, title: 'Exams & gradebook', text: 'Keep examination and result records connected to students.', size: '' },
  { id: 'communication', icon: MessageCircle, title: 'Parent communication', text: 'A concept preview of a more connected campus conversation.', size: '' },
  { id: 'timetable', icon: CalendarDays, title: 'Timetable & events', text: 'A concept preview for the rhythm of classes and campus life.', size: 'feature-bento-wide' }
]

function Brand({ light = false }) {
  return <a className={`landing-brand ${light ? 'landing-brand-light' : ''}`} href="#home" aria-label="Acadentra home">
    <span className="landing-brand-mark"><GraduationCap size={21} strokeWidth={2.2}/></span>
    <span>Aca<span>dentra</span></span>
  </a>
}

function Reveal({ children, className = '', delay = 0, as: Element = 'div', ...props }) {
  const ref = useRef(null)
  const [visible, setVisible] = useState(false)
  useEffect(() => {
    const node = ref.current
    if (!node) return
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reduce || !('IntersectionObserver' in window)) { setVisible(true); return }
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) { setVisible(true); observer.disconnect() }
    }, { threshold: 0.12 })
    observer.observe(node)
    return () => observer.disconnect()
  }, [])
  return <Element {...props} ref={ref} className={`landing-reveal ${visible ? 'is-visible' : ''} ${className}`} style={{ ...props.style, '--reveal-delay': `${delay}ms` }}>{children}</Element>
}

function AnimatedCount({ value }) {
  const node = useRef(null)
  const [count, setCount] = useState(0)
  useEffect(() => {
    const element = node.current
    if (!element) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setCount(value); return }
    let frame = 0
    let startedAt = 0
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || frame) return
      const animate = timestamp => {
        if (!startedAt) startedAt = timestamp
        const progress = Math.min((timestamp - startedAt) / 850, 1)
        setCount(Math.round(value * (1 - (1 - progress) ** 3)))
        if (progress < 1) frame = requestAnimationFrame(animate)
      }
      frame = requestAnimationFrame(animate)
      observer.disconnect()
    }, { threshold: 0.5 })
    observer.observe(element)
    return () => { observer.disconnect(); if (frame) cancelAnimationFrame(frame) }
  }, [value])
  return <b ref={node}>{String(count).padStart(2, '0')}</b>
}

function RolePreview({ role, onRoleChange }) {
  const data = roles[role]
  const RoleIcon = data.icon
  const [marked, setMarked] = useState(false)
  useEffect(() => setMarked(false), [role])
  return <div className="role-preview-wrap">
    <div className="role-switcher" role="tablist" aria-label="Preview dashboard by role" style={{ '--role-active-index': Object.keys(roles).indexOf(role) }}>
      {Object.keys(roles).map(name => {
        const Icon = roles[name].icon
        return <button type="button" key={name} role="tab" aria-selected={role === name} className={role === name ? 'role-tab active' : 'role-tab'} onClick={() => onRoleChange(name)}><Icon size={15}/>{name}</button>
      })}
    </div>
    <div className="role-preview-card" role="tabpanel" aria-label={`${role} dashboard sample preview`} key={role}>
      <div className="role-preview-sidebar"><div className="role-preview-brand"><span><GraduationCap size={14}/></span><b>Acadentra</b></div><span className="role-preview-caption">YOUR WORKSPACE</span><div className="role-preview-nav active"><House size={13}/>{data.label}</div><div className="role-preview-nav"><BookOpen size={13}/>Courses</div><div className="role-preview-nav"><CalendarCheck size={13}/>Attendance</div><div className="role-preview-user"><span className="role-avatar">{role === 'Student' ? 'ST' : role === 'Faculty' ? 'FC' : 'AD'}</span><span><b>{role} view</b><small>Illustrative preview</small></span></div></div>
      <div className="role-preview-main">
        <div className="role-preview-top"><span>Workspace <i>/</i> {role}</span><span className="role-preview-demo"><Sparkles size={10}/> SAMPLE DATA</span></div>
        <div className="role-preview-greeting"><div><span className="role-preview-kicker"><RoleIcon size={12}/>{role.toUpperCase()} DASHBOARD</span><h3>{data.heading}</h3><p>{data.description}</p></div><span className="role-preview-date">MON · 12</span></div>
        <div className="role-preview-metrics">{data.metrics.map(metric => <div className="role-metric" key={metric.label}><span>{metric.label}</span><b className="tabular-nums">{metric.value}</b><i className={`role-metric-dot ${metric.tone}`}/></div>)}</div>
        <div className="role-preview-detail"><div className="role-preview-detail-heading"><span>{data.detail}</span><span>VIEW ALL <ArrowUpRight size={11}/></span></div>
          {data.rows.map((row, index) => { const Icon = row.icon; const isMarked = role === 'Faculty' && index === 1 && marked; return <div className="role-preview-row" key={row.main}><span className="role-row-icon"><Icon size={14}/></span><span className="role-row-copy"><b>{row.main}</b><small>{row.sub}</small></span>{role === 'Faculty' && index === 1 ? <button type="button" className={`role-row-badge ${isMarked ? 'tone-mint' : 'tone-amber'}`} onClick={() => setMarked(value => !value)} aria-label={isMarked ? 'Mark Student B pending' : 'Mark Student B present'}>{isMarked ? 'PRESENT' : 'PENDING'}</button> : <span className={`role-row-badge tone-${row.tone}`}>{row.badge}</span>}</div> })}
        </div>
      </div>
      <span className="role-preview-footnote">Illustrative role preview · not an access-control setting</span>
    </div>
  </div>
}

function FeatureMicroUI({ id, onToggleAttendance, attendance, notice, onToggleNotice }) {
  if (id === 'attendance') return <div className="micro-attendance" aria-label="Interactive sample attendance list">{attendance.map(item => <button type="button" key={item.name} className="micro-attendance-row" onClick={() => onToggleAttendance(item.name)}><span className="micro-person">{item.initials}</span><span className="micro-person-name">{item.name}</span><span className={`micro-status ${item.present ? 'status-present' : 'status-pending'}`}>{item.present ? 'Present' : 'Pending'}</span></button>)}<small>Tap a sample row to toggle its status</small></div>
  if (id === 'fees') return <div className="micro-fees"><div className="micro-fees-head"><span>Billing overview</span><span className="micro-demo-chip">SAMPLE</span></div><div className="micro-fee-number tabular-nums">Fee records <b>In view</b></div><div className="micro-progress"><i style={{ width: '72%' }}/></div><div className="micro-fee-foot"><span><i className="status-dot-emerald"/> Paid status</span><span><i className="status-dot-amber"/> Pending status</span></div></div>
  if (id === 'grades') return <div className="micro-gradebook"><div className="micro-grade-row micro-grade-header"><span>SUBJECT</span><span>GRADE</span><span>STATUS</span></div><div className="micro-grade-row"><span>Mathematics</span><b className="tabular-nums">A−</b><i>Reviewed</i></div><div className="micro-grade-row"><span>Science</span><b className="tabular-nums">B+</b><i>Reviewed</i></div><small>Sample gradebook view</small></div>
  if (id === 'communication') return <div className="micro-message"><span className="micro-message-icon"><MessageCircle size={15}/></span><span><b>Campus update</b><small>Sample announcement preview</small></span><button type="button" onClick={onToggleNotice} className={notice ? 'micro-notice-read' : ''} aria-label={notice ? 'Mark sample announcement unread' : 'Mark sample announcement read'}><Bell size={14}/>{notice ? 'Read' : 'New'}</button></div>
  return <div className="micro-timetable"><div className="micro-time"><b>09:30</b><i/><span><strong>Morning classes</strong><small>Class schedule concept</small></span></div><div className="micro-time"><b>12:00</b><i/><span><strong>Campus event</strong><small>Events calendar concept</small></span></div></div>
}

function FeatureBento({ onToggleAttendance, attendance, notice, onToggleNotice }) {
  return <div className="landing-feature-grid landing-bento-grid">{featureCards.map(({ id, icon: Icon, title, text, size }, index) => <Reveal as="article" key={id} delay={index * 55} className={`landing-feature-card landing-bento-card ${size}`}>
    <div className="bento-card-head"><span className="landing-feature-icon"><Icon size={20} strokeWidth={1.8}/></span><span className="landing-feature-index">0{index + 1}</span></div><h3>{title}</h3><p>{text}</p><FeatureMicroUI id={id} onToggleAttendance={onToggleAttendance} attendance={attendance} notice={notice} onToggleNotice={onToggleNotice}/>{(id === 'communication' || id === 'timetable') && <span className="bento-concept-label">CONCEPT PREVIEW</span>}
  </Reveal>)}</div>
}

function CampusStudentsIllustration() {
  return <svg className="campus-students-illustration" viewBox="0 0 420 310" role="img" aria-label="Illustration of students collaborating around a laptop">
    <defs>
      <linearGradient id="campus-card" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#202a50"/><stop offset="1" stopColor="#121b30"/></linearGradient>
      <linearGradient id="campus-screen" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#7883f4"/><stop offset="1" stopColor="#4f46e5"/></linearGradient>
    </defs>
    <rect className="campus-scene-shadow" x="16" y="24" width="388" height="264" rx="24"/>
    <rect x="10" y="16" width="400" height="268" rx="24" fill="url(#campus-card)" stroke="#46527a" strokeWidth="1.5"/>
    <path d="M10 42a26 26 0 0 1 26-26h348a26 26 0 0 1 26 26v20H10z" fill="#ffffff08"/>
    <circle cx="34" cy="39" r="4" fill="#f47e8b"/><circle cx="49" cy="39" r="4" fill="#f3c36b"/><circle cx="64" cy="39" r="4" fill="#65d3b3"/>
    <text x="86" y="42" fill="#aab5d4" fontSize="9" fontFamily="DM Sans, sans-serif">ACADENTRA  /  STUDENT HUB</text>
    <rect x="31" y="78" width="117" height="133" rx="12" fill="#17213a" stroke="#303d61"/>
    <text x="45" y="99" fill="#9eacd0" fontSize="7" fontWeight="700" fontFamily="DM Sans, sans-serif">MY LEARNING</text>
    <rect x="45" y="110" width="85" height="7" rx="3.5" fill="#344064"/><rect x="45" y="124" width="62" height="5" rx="2.5" fill="#293655"/>
    <rect x="45" y="145" width="87" height="48" rx="7" fill="#202b4c"/>
    <path d="M53 179h71" stroke="#354369" strokeWidth="1"/><path d="M53 166h71" stroke="#354369" strokeWidth="1"/>
    <path className="campus-chart-line" d="m55 179 13-9 12 3 13-12 12 5 13-12" fill="none" stroke="#a5b4fc" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"/>
    <rect x="286" y="78" width="96" height="44" rx="10" fill="#202b4c" stroke="#3d4972"/>
    <circle cx="305" cy="100" r="10" fill="#283661"/><path d="M301 100l3 3 6-7" fill="none" stroke="#a5b4fc" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
    <text x="322" y="97" fill="#dce3f7" fontSize="7" fontWeight="700" fontFamily="DM Sans, sans-serif">CLASS PROJECT</text><text x="322" y="108" fill="#8997b7" fontSize="6" fontFamily="DM Sans, sans-serif">Team workspace</text>
    <path d="M141 236c2-30 18-48 42-48 20 0 34 13 39 39l-3 26h-77z" fill="#7c83f0"/>
    <path d="M166 166c0-16 10-26 24-26 14 0 24 10 24 26 0 15-10 26-24 26-14 0-24-11-24-26z" fill="#d79c78"/>
    <path d="M164 164c-2-19 9-33 26-33 15 0 25 11 23 27-5-3-10-8-14-14-7 9-19 14-35 15z" fill="#302a48"/>
    <path d="M224 239c1-34 17-55 43-55 25 0 42 20 44 55l-3 16h-82z" fill="#54bda9"/>
    <path d="M244 160c0-16 10-27 24-27 15 0 25 11 25 27 0 16-10 27-25 27-14 0-24-11-24-27z" fill="#edbd91"/>
    <path d="M242 157c0-19 11-32 28-32 16 0 27 11 26 29-8-2-16-7-22-15-7 9-18 15-32 18z" fill="#423650"/>
    <path d="M183 191c10 7 21 7 31 0l13 20-17 17-34-17z" fill="#e7b48d"/>
    <path d="M242 190c10 7 21 7 31 0l-4 25-20 11-18-16z" fill="#e7b48d"/>
    <rect x="178" y="218" width="108" height="57" rx="7" fill="#273459" stroke="#6874d7" strokeWidth="1.5"/>
    <rect x="185" y="225" width="94" height="42" rx="3" fill="url(#campus-screen)"/>
    <rect x="194" y="233" width="34" height="4" rx="2" fill="#ffffffb8"/><rect x="194" y="241" width="54" height="3" rx="1.5" fill="#ffffff75"/>
    <rect x="194" y="250" width="15" height="11" rx="2" fill="#ffffff5c"/><rect x="213" y="246" width="15" height="15" rx="2" fill="#ffffff8a"/><rect x="232" y="238" width="15" height="23" rx="2" fill="#ffffffb8"/>
    <path d="M166 277h132l17 7H149z" fill="#9ca8d6"/><path d="M204 279h53" stroke="#59658c" strokeWidth="2" strokeLinecap="round"/>
    <circle className="campus-spark campus-spark-one" cx="366" cy="155" r="4" fill="#c7d2fe"/><circle className="campus-spark campus-spark-two" cx="164" cy="91" r="3" fill="#65d3b3"/>
  </svg>
}

export default function LandingPage({ onGetStarted, onLogin, demoEnabled = true, demoError = '' }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeRole, setActiveRole] = useState('Admin')
  const [attendance, setAttendance] = useState([{ name: 'Student A', initials: 'SA', present: true }, { name: 'Student B', initials: 'SB', present: false }])
  const [noticeRead, setNoticeRead] = useState(false)
  const [walkthroughInfo, setWalkthroughInfo] = useState(false)
  useEffect(() => {
    if (!walkthroughInfo) return
    const closeOnEscape = event => event.key === 'Escape' && setWalkthroughInfo(false)
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [walkthroughInfo])
  const closeMenu = () => setMenuOpen(false)
  const toggleAttendance = name => setAttendance(rows => rows.map(row => row.name === name ? { ...row, present: !row.present } : row))
  return <div className="landing-page" id="home">
    <header className="landing-header"><div className="landing-nav-shell">
      <Brand/>
      <button className="landing-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
      <nav className={`landing-nav ${menuOpen ? 'landing-nav-open' : ''}`} aria-label="Main navigation">
        <a href="#home" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#workflow" onClick={closeMenu}>How it works</a><a href="#about" onClick={closeMenu}>About</a>
        <div className="landing-nav-actions"><button className="landing-login" onClick={() => { closeMenu(); onLogin() }}>Portal Login</button><button className="landing-button landing-button-small shimmer-button" onClick={() => { closeMenu(); demoEnabled ? onGetStarted() : onLogin() }}>{demoEnabled ? 'Explore Live Demo' : 'Open Portal'} <ArrowRight size={15}/></button></div>
      </nav>
    </div></header>

    <main>
      <section className="landing-hero">
        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow"><span><Sparkles size={14}/></span> A calmer way to run your campus</div>
            <h1>Manage Your Campus.<br/><em>Simplify Your Future.</em></h1>
            <p className="landing-tagline">One Campus. Every Operation. Connected.</p>
            <p>Bring student records, academic operations, and campus services into one thoughtful workspace built for the people who keep education moving.</p>
            <div className="landing-hero-actions"><button className="landing-button shimmer-button" onClick={demoEnabled ? onGetStarted : onLogin}>{demoEnabled ? 'Explore Live Demo' : 'Portal Login'} <ArrowRight size={17}/></button><button className="landing-secondary-button" onClick={() => setWalkthroughInfo(true)}>Product Tour <ArrowDownRight size={17}/></button></div>
            {demoError && <p className="landing-demo-error" role="alert">{demoError}</p>}
            <div className="landing-trust-note"><span className="trust-icon"><ShieldCheck size={15}/></span>Designed to make everyday campus work feel simpler.</div>
          </div>
          <RolePreview role={activeRole} onRoleChange={setActiveRole}/>
        </div>
        <a className="landing-scroll-cue" href="#features"><span>SCROLL TO EXPLORE</span><span className="landing-scroll-line"/></a>
      </section>

      <Reveal as="section" className="landing-facts" delay={30} aria-label="Acadentra platform overview">
        <div className="landing-facts-inner"><div className="landing-facts-intro"><span className="landing-section-label">THE PLATFORM</span><p>One connected view of campus operations.</p></div><div className="landing-fact"><AnimatedCount value={14}/><span>management areas</span></div><div className="landing-fact"><AnimatedCount value={6}/><span>connected workflows</span></div><div className="landing-fact"><AnimatedCount value={2}/><span>flexible data modes</span></div><small className="landing-facts-note">Acadentra product counts. Preview data is illustrative; no institutional outcomes are implied.</small></div>
      </Reveal>

      <section className="landing-section landing-features" id="features">
        <Reveal className="landing-section-heading"><div><span className="landing-section-label">BUILT FOR THE FULL PICTURE</span><h2>Campus life has a lot of moving parts.<br/><em>Bring them together.</em></h2></div><p>Move from everyday records to a broader campus view without switching between disconnected tools.</p></Reveal>
        <FeatureBento onToggleAttendance={toggleAttendance} attendance={attendance} notice={noticeRead} onToggleNotice={() => setNoticeRead(value => !value)}/>
        <p className="landing-preview-disclaimer">Some module previews are product concepts and are not connected to a live campus backend.</p>
      </section>

      <Reveal as="section" className="landing-trust-strip" aria-label="Acadentra product overview">
        <div className="trust-strip-logos"><span className="landing-section-label">ONE WORKSPACE FOR</span><div className="trust-wordmark"><GraduationCap size={17}/> ACADEMICS</div><div className="trust-wordmark"><Users size={17}/> PEOPLE</div><div className="trust-wordmark"><Network size={17}/> CAMPUS SERVICES</div><div className="trust-wordmark"><Activity size={17}/> OPERATIONS</div></div>
        <div className="trust-strip-metrics"><div><b><AnimatedCount value={14}/></b><span>management areas</span></div><div><b><AnimatedCount value={6}/></b><span>connected workflows</span></div><div><b><AnimatedCount value={2}/></b><span>data modes</span></div><p>Platform capabilities, not customer or institution statistics.</p></div>
      </Reveal>

      <section className="landing-workflow" id="workflow"><Reveal className="landing-section-heading workflow-heading"><div><span className="landing-section-label">A CLEARER WAY TO GET STARTED</span><h2>From campus setup to<br/><em>useful insight.</em></h2></div><p>A simple path for bringing campus information into a more approachable workspace.</p></Reveal>
        <div className="workflow-steps">{[
          { number: '01', icon: Network, title: 'Campus setup', text: 'Organize the spaces and records your institution needs to manage.' },
          { number: '02', icon: Users, title: 'Student & staff records', text: 'Bring people and academic information into a consistent structure.' },
          { number: '03', icon: ChartNoAxesColumnIncreasing, title: 'Workspace insights', text: 'Review activity and records through a clearer campus overview.' }
        ].map(({ number, icon: Icon, title, text }, index) => <Reveal as="article" key={number} className="workflow-step" delay={index * 90}><div className="workflow-step-top"><span className="workflow-icon"><Icon size={19}/></span><span className="workflow-number">{number}</span></div><div className="workflow-connector"/><h3>{title}</h3><p>{text}</p></Reveal>)}</div>
      </section>

      <Reveal as="section" className="landing-about" id="about">
        <div className="landing-about-inner"><div className="landing-about-art"><div className="about-ring about-ring-outer"/><div className="about-ring about-ring-inner"/><div className="campus-scene"><CampusStudentsIllustration/></div><span className="about-orbit-card about-card-one"><Users size={17}/><b>People</b></span><span className="about-orbit-card about-card-two"><BookOpen size={17}/><b>Learning</b></span><span className="about-orbit-card about-card-three"><CalendarCheck size={17}/><b>Campus life</b></span><span className="about-spark about-spark-one">*</span><span className="about-spark about-spark-two">*</span></div>
          <div className="landing-about-copy"><span className="landing-section-label">A BETTER CAMPUS RHYTHM</span><h2>More clarity for the people behind <em>every school day.</em></h2><p>Acadentra brings the details that keep an educational institution moving into one approachable place. Teams can find the information they need, understand what is happening, and spend less time untangling administrative work.</p><p>Start with illustrative sample records, then connect your own API when your backend is ready.</p><ul><li><Check size={16}/> A consistent view across academic and campus services</li><li><Check size={16}/> Simple record workflows for day-to-day tasks</li><li><Check size={16}/> Flexible foundation for a future backend</li></ul><button className="landing-text-link" onClick={demoEnabled ? onGetStarted : onLogin}>{demoEnabled ? 'Explore Live Demo' : 'Portal Login'} <ArrowRight size={16}/></button></div>
        </div>
      </Reveal>

      <section className="landing-cta-section" id="contact"><div className="landing-cta-card"><div className="landing-cta-decoration cta-decoration-one"/><div className="landing-cta-decoration cta-decoration-two"/><div className="landing-cta-content"><span className="landing-section-label">A CLEARER CAMPUS STARTS HERE</span><h2>Make room for what<br/><em>matters most.</em></h2><p>Take a look around Acadentra and see how your campus can feel more connected.</p><div className="landing-cta-actions"><button className="landing-button landing-button-light" onClick={demoEnabled ? onGetStarted : onLogin}>{demoEnabled ? 'Explore Live Demo' : 'Portal Login'} <ArrowRight size={17}/></button><button className="landing-button landing-button-outline" onClick={() => setWalkthroughInfo(true)}>Product Tour <Sparkles size={16}/></button></div></div><div className="landing-cta-aside"><span className="cta-icon"><GraduationCap size={26}/></span><b>Your campus.<br/>One clear view.</b><span>Student records | Academic work | Campus services</span></div></div></section>
    </main>

    <footer className="landing-footer"><div className="landing-footer-main"><div className="landing-footer-brand"><Brand light/><p>A thoughtful workspace for the people<br/>who make education happen.</p></div><div className="landing-footer-links"><span>EXPLORE</span><a href="#home">Home</a><a href="#features">Features</a><a href="#workflow">How it works</a><a href="#about">About Acadentra</a><button onClick={() => setWalkthroughInfo(true)}>Product tour <ArrowUpRight size={14}/></button></div><div className="landing-footer-links"><span>YOUR WORKSPACE</span><button onClick={onLogin}>Portal login <ArrowUpRight size={14}/></button><button onClick={demoEnabled ? onGetStarted : onLogin}>{demoEnabled ? 'Explore Live Demo' : 'Open portal'} <ArrowUpRight size={14}/></button></div><div className="landing-footer-note"><span className="footer-note-mark"><Sparkles size={16}/></span><p>Built to bring campus<br/>work into focus.</p></div></div><div className="landing-footer-bottom"><span>Copyright {new Date().getFullYear()} Acadentra · Campus Management Platform</span><span className="landing-footer-credit"><b>Designed &amp; Developed by Shrutik Kangane</b><small>Academic Project · 2026</small></span></div></footer>

    {walkthroughInfo && <div className="walkthrough-overlay" role="presentation" onMouseDown={event => event.target === event.currentTarget && setWalkthroughInfo(false)}><section className="walkthrough-dialog product-tour-dialog" role="dialog" aria-modal="true" aria-labelledby="walkthrough-title"><button className="walkthrough-close" aria-label="Close product tour" onClick={() => setWalkthroughInfo(false)}><X size={18}/></button><span className="walkthrough-dialog-icon"><GraduationCap size={20}/></span><span className="landing-section-label">ACADENTRA PRODUCT TOUR</span><h2 id="walkthrough-title">One workspace, connected modules</h2><p>Explore the implemented Acadentra workspace using sample records. Create, update and remove demo records; changes remain in this browser.</p><div className="tour-module-grid"><span><LayoutDashboard/>Dashboard overview</span><span><Users/>Student management</span><span><BookUser/>Faculty directory</span><span><Building2/>Departments & courses</span><span><ClipboardCheck/>Attendance & assignments</span><span><LibraryBig/>Exams, results & library</span><span><BedDouble/>Hostel & campus records</span><span><GraduationCapIcon/>Enrollments & fees</span></div><div className="tour-honesty-note">Live workspace modules are available in this build. Preview data is illustrative; this is not a connected institutional system.</div><div className="tour-actions"><button className="landing-button" onClick={() => { setWalkthroughInfo(false); demoEnabled ? onGetStarted() : onLogin() }}>{demoEnabled ? 'Enter demo workspace' : 'Go to portal login'} <ArrowRight size={16}/></button><button className="walkthrough-cancel" onClick={() => setWalkthroughInfo(false)}>Close</button></div></section></div>}
  </div>
}
