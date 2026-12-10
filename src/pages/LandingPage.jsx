import { useState } from 'react'
import {
  ArrowDownRight, ArrowRight, ArrowUpRight, BookOpen, CalendarCheck,
  ChartNoAxesColumnIncreasing, Check, ChevronRight, GraduationCap, House,
  Menu, Network, ShieldCheck, Sparkles, Users, X
} from 'lucide-react'
import './LandingPage.css'

const features = [
  { icon: GraduationCap, title: 'Student management', text: 'Keep student profiles, enrollment details, and records organized in one clear workspace.' },
  { icon: CalendarCheck, title: 'Attendance tracking', text: 'Review attendance records and keep daily participation easy to find.' },
  { icon: BookOpen, title: 'Courses & subjects', text: 'Connect courses, subjects, classrooms, and assignments in a consistent view.' },
  { icon: Users, title: 'Faculty management', text: 'Maintain faculty details and make academic responsibilities easier to navigate.' },
  { icon: ChartNoAxesColumnIncreasing, title: 'Performance monitoring', text: 'Bring results, examinations, and student progress together for quick review.' },
  { icon: Network, title: 'Reports & operations', text: 'Move between fees, library, hostel, and other campus records without losing context.' }
]

function Brand({ light = false }) {
  return <a className={`landing-brand ${light ? 'landing-brand-light' : ''}`} href="#home" aria-label="CampusFlow home">
    <span className="landing-brand-mark"><GraduationCap size={21} strokeWidth={2.2}/></span>
    <span>Campus<span>Flow</span></span>
  </a>
}

function DashboardPreview() {
  return <div className="preview-scene" aria-label="Illustrative preview of the CampusFlow dashboard">
    <div className="preview-orbit preview-orbit-one"/><div className="preview-orbit preview-orbit-two"/>
    <div className="preview-float preview-float-top"><span className="preview-float-icon"><Check size={15}/></span><span><b>Everything in sync</b><small>Campus overview</small></span></div>
    <div className="preview-float preview-float-bottom"><span className="preview-live-dot"/><span><b>Ready when you are</b><small>One connected workspace</small></span></div>
    <div className="preview-window">
      <div className="preview-sidebar">
        <div className="preview-logo"><GraduationCap size={16}/><b>CampusFlow</b></div>
        <span className="preview-nav-label">WORKSPACE</span>
        <div className="preview-nav preview-nav-active"><House size={14}/>Overview</div>
        <div className="preview-nav"><GraduationCap size={14}/>Students</div>
        <div className="preview-nav"><Users size={14}/>Faculty</div>
        <div className="preview-nav"><BookOpen size={14}/>Courses</div>
        <div className="preview-nav"><CalendarCheck size={14}/>Attendance</div>
        <div className="preview-sidebar-user"><span>AD</span><span><b>Administrator</b><small>Campus office</small></span></div>
      </div>
      <div className="preview-main">
        <div className="preview-topline"><span>Workspace <i>/</i> Overview</span><span className="preview-sample-tag"><Sparkles size={11}/> SAMPLE PREVIEW</span></div>
        <div className="preview-greeting"><div><small>MONDAY, CAMPUS TEAM</small><h3>Your campus, in one place.</h3><p>A clear view of today's records.</p></div><span className="preview-avatar">AD</span></div>
        <div className="preview-metrics">
          <div className="preview-metric"><span>Students</span><b>03</b><small><GraduationCap size={12}/> Student records</small></div>
          <div className="preview-metric"><span>Faculty</span><b>02</b><small><Users size={12}/> Faculty records</small></div>
          <div className="preview-metric"><span>Courses</span><b>02</b><small><BookOpen size={12}/> Course records</small></div>
        </div>
        <div className="preview-lower">
          <div className="preview-chart-card"><div className="preview-card-heading"><span><b>Campus activity</b><small>Illustrative sample view</small></span><span className="preview-period">This term <ChevronRight size={12}/></span></div><div className="preview-chart"><div className="preview-y-labels"><i>100</i><i>50</i><i>0</i></div><div className="preview-chart-area"><div className="preview-gridline one"/><div className="preview-gridline two"/><div className="preview-gridline three"/><svg viewBox="0 0 360 100" preserveAspectRatio="none" aria-hidden="true"><path className="preview-chart-fill" d="M0 78 C28 68 30 45 62 56 S100 66 126 43 S164 59 194 32 S230 51 255 25 S305 39 330 14 S348 22 360 8 L360 100 L0 100 Z"/><path className="preview-chart-line" d="M0 78 C28 68 30 45 62 56 S100 66 126 43 S164 59 194 32 S230 51 255 25 S305 39 330 14 S348 22 360 8"/></svg><div className="preview-x-labels"><i>Aug</i><i>Sep</i><i>Oct</i><i>Nov</i><i>Dec</i></div></div></div></div>
          <div className="preview-updates"><div className="preview-card-heading"><span><b>Recent records</b><small>Sample students</small></span><ArrowUpRight size={14}/></div><div className="preview-person"><span className="preview-person-avatar avatar-mint">AS</span><span><b>Aarav Shah</b><small>Computer Engineering</small></span><i>Active</i></div><div className="preview-person"><span className="preview-person-avatar avatar-lilac">RP</span><span><b>Riya Patil</b><small>Information Technology</small></span><i>Active</i></div></div>
        </div>
      </div>
    </div>
  </div>
}

export default function LandingPage({ onGetStarted, onLogin }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const closeMenu = () => setMenuOpen(false)
  return <div className="landing-page" id="home">
    <header className="landing-header">
      <div className="landing-nav-shell">
        <Brand/>
        <button className="landing-menu-toggle" aria-label={menuOpen ? 'Close navigation' : 'Open navigation'} aria-expanded={menuOpen} onClick={() => setMenuOpen(value => !value)}>{menuOpen ? <X size={21}/> : <Menu size={21}/>}</button>
        <nav className={`landing-nav ${menuOpen ? 'landing-nav-open' : ''}`} aria-label="Main navigation">
          <a href="#home" onClick={closeMenu}>Home</a><a href="#features" onClick={closeMenu}>Features</a><a href="#about" onClick={closeMenu}>About</a><a href="#contact" onClick={closeMenu}>Contact</a>
          <div className="landing-nav-actions"><button className="landing-login" onClick={() => { closeMenu(); onLogin() }}>Login</button><button className="landing-button landing-button-small" onClick={() => { closeMenu(); onGetStarted() }}>Get Started <ArrowRight size={15}/></button></div>
        </nav>
      </div>
    </header>

    <main>
      <section className="landing-hero">
        <div className="landing-hero-grid">
          <div className="landing-hero-copy">
            <div className="landing-eyebrow"><span><Sparkles size={14}/></span> A calmer way to run your campus</div>
            <h1>Manage Your Campus.<br/><em>Simplify Your Future.</em></h1>
            <p>Bring student records, academic operations, and campus services into one thoughtful workspace built for the people who keep education moving.</p>
            <div className="landing-hero-actions"><button className="landing-button" onClick={onGetStarted}>Get Started <ArrowRight size={17}/></button><a className="landing-secondary-button" href="#features">Explore Features <ArrowDownRight size={17}/></a></div>
            <div className="landing-trust-note"><span className="trust-icon"><ShieldCheck size={15}/></span>Designed to make everyday campus work feel simpler.</div>
          </div>
          <DashboardPreview/>
        </div>
        <a className="landing-scroll-cue" href="#features"><span>SCROLL TO EXPLORE</span><span className="landing-scroll-line"/></a>
      </section>

      <section className="landing-facts" aria-label="CampusFlow platform overview">
        <div className="landing-facts-inner"><div className="landing-facts-intro"><span className="landing-section-label">THE PLATFORM</span><p>One connected view of campus operations.</p></div><div className="landing-fact"><b>14</b><span>management areas</span></div><div className="landing-fact"><b>06</b><span>connected workflows</span></div><div className="landing-fact"><b>02</b><span>flexible data modes</span></div><small className="landing-facts-note">Platform counts, not institutional outcome statistics.</small></div>
      </section>

      <section className="landing-section landing-features" id="features">
        <div className="landing-section-heading"><div><span className="landing-section-label">BUILT FOR THE FULL PICTURE</span><h2>Campus life has a lot of moving parts.<br/><em>Bring them together.</em></h2></div><p>Move from everyday records to a broader campus view without switching between disconnected tools.</p></div>
        <div className="landing-feature-grid">{features.map(({ icon: Icon, title, text }, index) => <article className="landing-feature-card" key={title}><span className={`landing-feature-icon feature-tone-${index + 1}`}><Icon size={21} strokeWidth={1.8}/></span><span className="landing-feature-index">0{index + 1}</span><h3>{title}</h3><p>{text}</p><span className="landing-feature-link" aria-hidden="true"><ArrowUpRight size={16}/></span></article>)}</div>
      </section>

      <section className="landing-about" id="about">
        <div className="landing-about-inner"><div className="landing-about-art" aria-hidden="true"><div className="about-ring about-ring-outer"/><div className="about-ring about-ring-inner"/><div className="about-center"><GraduationCap size={40}/></div><span className="about-orbit-card about-card-one"><Users size={17}/><b>People</b></span><span className="about-orbit-card about-card-two"><BookOpen size={17}/><b>Learning</b></span><span className="about-orbit-card about-card-three"><CalendarCheck size={17}/><b>Campus life</b></span><span className="about-spark about-spark-one">*</span><span className="about-spark about-spark-two">*</span></div>
          <div className="landing-about-copy"><span className="landing-section-label">A BETTER CAMPUS RHYTHM</span><h2>More clarity for the people behind <em>every school day.</em></h2><p>CampusFlow brings the details that keep an educational institution moving into one approachable place. Teams can find the information they need, understand what is happening, and spend less time untangling administrative work.</p><p>Start with illustrative sample records, then connect your own API when your backend is ready.</p><ul><li><Check size={16}/> A consistent view across academic and campus services</li><li><Check size={16}/> Simple record workflows for day-to-day tasks</li><li><Check size={16}/> Flexible foundation for a future backend</li></ul><button className="landing-text-link" onClick={onGetStarted}>Explore the workspace <ArrowRight size={16}/></button></div>
        </div>
      </section>

      <section className="landing-cta-section" id="contact"><div className="landing-cta-card"><div className="landing-cta-decoration cta-decoration-one"/><div className="landing-cta-decoration cta-decoration-two"/><div className="landing-cta-content"><span className="landing-section-label">A CLEARER CAMPUS STARTS HERE</span><h2>Make room for what<br/><em>matters most.</em></h2><p>Take a look around CampusFlow and see how your campus can feel more connected.</p><button className="landing-button landing-button-light" onClick={onGetStarted}>Explore CampusFlow <ArrowRight size={17}/></button></div><div className="landing-cta-aside"><span className="cta-icon"><GraduationCap size={26}/></span><b>Your campus.<br/>One clear view.</b><span>Student records | Academic work | Campus services</span></div></div></section>
    </main>

    <footer className="landing-footer"><div className="landing-footer-main"><div className="landing-footer-brand"><Brand light/><p>A thoughtful workspace for the people<br/>who make education happen.</p></div><div className="landing-footer-links"><span>EXPLORE</span><a href="#home">Home</a><a href="#features">Features</a><a href="#about">About CampusFlow</a></div><div className="landing-footer-links"><span>YOUR WORKSPACE</span><button onClick={onGetStarted}>Open dashboard <ArrowUpRight size={14}/></button><a href="#contact">Get in touch</a></div><div className="landing-footer-note"><span className="footer-note-mark"><Sparkles size={16}/></span><p>Built to bring campus<br/>work into focus.</p></div></div><div className="landing-footer-bottom"><span>Copyright {new Date().getFullYear()} CampusFlow Student Management System</span><span>Designed for clearer campus operations.</span></div></footer>
  </div>
}
