import { useState } from 'react'
import { ArrowRight, Eye, EyeOff, LockKeyhole } from 'lucide-react'
import { AuthFormFooter, AuthNotice, AuthShell, authQuery, passwordIssue } from '../components/AuthShell'
import { useAuth } from '../auth/AuthProvider'

export default function ResetPasswordPage({ token, nextPath, onComplete }) {
  const { resetPassword, demoAuthEnabled } = useAuth()
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmation, setShowConfirmation] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(token ? '' : 'This reset link is missing its token. Request a new password reset link.')
  const [complete, setComplete] = useState(false)

  async function submit(event) {
    event.preventDefault(); setError('')
    const form = new FormData(event.currentTarget)
    const password = String(form.get('password'))
    const issue = passwordIssue(password)
    if (issue) { setError(issue); return }
    if (password !== form.get('confirmPassword')) { setError('Your passwords do not match.'); return }
    setBusy(true)
    try {
      await resetPassword({ token, password })
      setComplete(true)
    } catch (err) { setError(err.message || 'This reset link may have expired. Request a new one and try again.') }
    finally { setBusy(false) }
  }

  return <AuthShell eyebrow="CHOOSE A NEW PASSWORD" title="Secure your account" description="Set a new password for your CampusFlow account.">
    {error && <AuthNotice>{error}</AuthNotice>}
    {complete && <AuthNotice kind="success">{demoAuthEnabled ? 'Your demo password was updated locally. Sign in with the new password.' : 'Your password was updated. You can now sign in with the new password.'}</AuthNotice>}
    {!complete && <form className="auth-form" onSubmit={submit}>
      <label className="auth-label" htmlFor="reset-password">New password</label><div className="auth-input-wrap"><LockKeyhole size={17}/><input id="reset-password" name="password" type={showPassword ? 'text' : 'password'} autoComplete="new-password" minLength={10} placeholder="At least 10 characters" required disabled={!token}/><button type="button" className="auth-password-toggle" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword(value => !value)}>{showPassword ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      <label className="auth-label" htmlFor="reset-confirm">Confirm new password</label><div className="auth-input-wrap"><LockKeyhole size={17}/><input id="reset-confirm" name="confirmPassword" type={showConfirmation ? 'text' : 'password'} autoComplete="new-password" minLength={10} placeholder="Enter it again" required disabled={!token}/><button type="button" className="auth-password-toggle" aria-label={showConfirmation ? 'Hide confirmation' : 'Show confirmation'} onClick={() => setShowConfirmation(value => !value)}>{showConfirmation ? <EyeOff size={17}/> : <Eye size={17}/>}</button></div>
      <p className="auth-field-hint">Use 10+ characters with uppercase, lowercase, and a number.</p>
      <button className="auth-submit" type="submit" disabled={busy || !token}>{busy ? 'Updating password…' : 'Update password'} {!busy && <ArrowRight size={16}/>}</button>
    </form>}
    <AuthFormFooter>{complete ? <button onClick={onComplete}>Go to sign in</button> : <a href={`/forgot-password${authQuery(nextPath)}`}>Request a new reset link</a>}</AuthFormFooter>
  </AuthShell>
}
