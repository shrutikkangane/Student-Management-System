import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, Phone, UserRound } from 'lucide-react'
import { AuthFormFooter, AuthNotice, AuthShell, authQuery, passwordIssue } from '../components/AuthShell'
import { useAuth } from '../auth/AuthProvider'

export default function RegistrationPage({ nextPath, onRegistered }) {
  const { register, demoAuthEnabled } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(false)

  async function submit(event) {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    const issue = passwordIssue(password)
    if (issue) { setError(issue); return }
    if (password !== form.get('confirmPassword')) { setError('Your passwords do not match.'); return }
    setBusy(true)
    try {
      await register({ fullName: String(form.get('fullName')).trim(), email: String(form.get('email')).trim(), phone: String(form.get('phone')).trim(), password, termsAccepted: form.get('terms') === 'on' })
      setCreated(true)
    } catch (err) { setError(err.message || 'We could not create the account. Please try again.') }
    finally { setBusy(false) }
  }

  return <AuthShell eyebrow="CREATE YOUR ACCOUNT" title="Join your campus workspace" description={demoAuthEnabled ? 'Create a demo account stored only in this browser for your CampusFlow presentation.' : 'Create an account with the details provided by your institution.'}>
    {error && <AuthNotice>{error}</AuthNotice>}
    {created && <AuthNotice kind="success">{demoAuthEnabled ? 'Your demo account was created on this browser. Sign in to continue.' : 'Your account request was accepted. Sign in to continue.'}</AuthNotice>}
    <form className="auth-form auth-form-compact" onSubmit={submit}>
      <label className="auth-label" htmlFor="register-name">Full name</label><div className="auth-input-wrap"><UserRound size={17}/><input id="register-name" name="fullName" autoComplete="name" placeholder="Your full name" required/></div>
      <label className="auth-label" htmlFor="register-email">Email address</label><div className="auth-input-wrap"><Mail size={17}/><input id="register-email" name="email" type="email" autoComplete="email" placeholder="you@yourcampus.edu" required/></div>
      <label className="auth-label" htmlFor="register-phone">Phone number</label><div className="auth-input-wrap"><Phone size={17}/><input id="register-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your contact number" required/></div>
      <label className="auth-label" htmlFor="register-password">Password</label><div className="auth-input-wrap"><LockKeyhole size={17}/><input id="register-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={10} placeholder="At least 10 characters" required/><button type="button" className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      <label className="auth-label" htmlFor="register-confirm">Confirm password</label><div className="auth-input-wrap"><LockKeyhole size={17}/><input id="register-confirm" name="confirmPassword" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" minLength={10} placeholder="Enter the password again" required/><button type="button" className="auth-password-toggle" aria-label={showConfirmation ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setShowConfirmation(value => !value)}>{showConfirmation ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      <p className="auth-field-hint">Use 10+ characters with uppercase, lowercase, and a number.</p>
      <label className="auth-check-row auth-terms"><input name="terms" type="checkbox" required/><span>I agree to the terms and conditions.</span></label>
      <button className="auth-submit" type="submit" disabled={busy || created}>{busy ? 'Creating account…' : 'Create account'} {!busy && <ArrowRight size={16}/>}</button>
    </form>
    <AuthFormFooter>Already have an account? <a href={`/login${authQuery(nextPath)}`}>Sign in</a></AuthFormFooter>
    {created && <button className="auth-inline-action" onClick={onRegistered}>Continue to sign in <ArrowRight size={14}/></button>}
  </AuthShell>
}
