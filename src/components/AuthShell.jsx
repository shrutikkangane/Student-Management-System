import { ArrowLeft, ArrowUpRight, GraduationCap, ShieldCheck, Sparkles } from 'lucide-react'
import './auth.css'

export function AuthShell({ eyebrow, title, description, children }) {
  return <main className="auth-page">
    <section className="auth-story">
      <a className="auth-brand" href="/" aria-label="Acadentra home"><span><GraduationCap size={21}/></span>Aca<span>dentra</span></a>
      <a className="auth-back" href="/"><ArrowLeft size={14}/> Back to home</a>
      <div className="auth-story-content"><span className="auth-story-kicker"><Sparkles size={13}/> ACADENTRA WORKSPACE</span><h1>Make campus<br/>work feel <em>lighter.</em></h1><p>One thoughtful workspace for the student records, academic details, and daily operations that keep your campus moving.</p><div className="auth-story-art" aria-hidden="true"><div className="auth-art-orbit auth-art-orbit-one"/><div className="auth-art-orbit auth-art-orbit-two"/><div className="auth-art-center"><GraduationCap size={39}/></div><span className="auth-art-card auth-art-card-top"><ShieldCheck size={16}/>Campus account</span><span className="auth-art-card auth-art-card-bottom"><span className="auth-art-dot"/>Campus overview</span><i className="auth-art-star">*</i></div></div>
      <div className="auth-story-foot"><span>Acadentra · Campus Management Platform</span><span>One Campus. Every Operation. Connected.</span></div>
    </section>
    <section className="auth-form-side"><div className="auth-form-wrap"><div className="auth-mobile-brand"><a className="auth-brand" href="/" aria-label="Acadentra home"><span><GraduationCap size={21}/></span>Aca<span>dentra</span></a><a href="/">Home <ArrowUpRight size={13}/></a></div><header className="auth-heading"><span>{eyebrow}</span><h2>{title}</h2><p>{description}</p></header>{children}</div></section>
  </main>
}

export function AuthNotice({ kind = 'error', children }) {
  return <div className={`auth-notice auth-notice-${kind}`} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>
}

export function AuthFormFooter({ children }) {
  return <div className="auth-form-footer">{children}</div>
}

export function authQuery(nextPath) {
  return nextPath && nextPath !== '/dashboard' ? `?next=${encodeURIComponent(nextPath)}` : ''
}

export function passwordIssue(password) {
  if (password.length < 10) return 'Use at least 10 characters.'
  if (!/[a-z]/.test(password) || !/[A-Z]/.test(password) || !/[0-9]/.test(password)) return 'Include an uppercase letter, a lowercase letter, and a number.'
  return ''
}
