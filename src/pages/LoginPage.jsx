import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldAlert, Sparkles } from 'lucide-react'
import { AuthFormFooter, AuthNotice, AuthShell, authQuery } from '../components/AuthShell'
import { useAuth } from '../auth/AuthProvider'
import { API_CONFIG } from '../api/config'

export default function LoginPage({ nextPath, onAuthenticated }) {
  const { login, continueAsGuest, demoAuthEnabled } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [rememberMe, setRememberMe] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true)
    const form = new FormData(event.currentTarget)
    try {
      await login({ email: String(form.get('email')).trim(), password: form.get('password'), rememberMe })
      onAuthenticated()
    } catch (err) { setError(err.message || 'We could not sign you in. Check your details and try again.') }
    finally { setBusy(false) }
  }

  async function enterGuest() {
    setError(''); setBusy(true)
    try { await continueAsGuest(); onAuthenticated() }
    catch (err) { setError(err.message || 'The demo workspace could not be opened.') }
    finally { setBusy(false) }
  }

  return <AuthShell eyebrow="WELCOME BACK" title="Sign in to CampusFlow" description="Use your campus account to continue to your workspace.">
    {error && <AuthNotice>{error}</AuthNotice>}
    <form className="auth-form" onSubmit={submit}>
      <label className="auth-label" htmlFor="login-email">Email address</label><div className="auth-input-wrap"><Mail size={17}/><input id="login-email" name="email" type="email" autoComplete="username" placeholder="you@yourcampus.edu" required/></div>
      <div className="auth-label-row"><label className="auth-label" htmlFor="login-password">Password</label><a href={`/forgot-password${authQuery(nextPath)}`}>Forgot password?</a></div>
      <div className="auth-input-wrap"><LockKeyhole size={17}/><input id="login-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Enter your password" required/><button type="button" className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      <label className="auth-check-row"><input type="checkbox" checked={rememberMe} onChange={event => setRememberMe(event.target.checked)}/><span>Remember me on this device</span></label>
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'} {!busy && <ArrowRight size={16}/>}</button>
    </form>
    {demoAuthEnabled && <div className="auth-demo-box"><div className="auth-demo-heading"><span><ShieldAlert size={15}/></span><div><b>DEMO ENVIRONMENT</b><small>Sample data saved in this browser</small></div></div><p>Explore the workspace without creating an account. Demo changes stay in this browser's LocalStorage and are not sent to an authentication server.</p><button type="button" className="auth-guest-button" onClick={enterGuest} disabled={busy}><Sparkles size={16}/>{busy ? 'Opening demo…' : 'Continue as Demo'}<ArrowRight size={15}/></button></div>}
    <AuthFormFooter>New to CampusFlow? <a href={`/register${authQuery(nextPath)}`}>Create an account</a></AuthFormFooter>
    <p className="auth-security-note"><LockKeyhole size={13}/> {API_CONFIG.useSeedData ? 'DEMO ONLY: local browser authentication is not secure for real accounts.' : 'Passwords are verified by your configured authentication server.'}</p>
  </AuthShell>
}
