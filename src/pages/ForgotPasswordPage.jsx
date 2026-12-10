import { useState } from 'react'
import { ArrowRight, KeyRound, Mail } from 'lucide-react'
import { AuthFormFooter, AuthNotice, AuthShell, authQuery } from '../components/AuthShell'
import { useAuth } from '../auth/AuthProvider'

export default function ForgotPasswordPage({ nextPath }) {
  const { requestPasswordReset, demoAuthEnabled } = useAuth()
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const [demoResetUrl, setDemoResetUrl] = useState('')

  async function submit(event) {
    event.preventDefault(); setBusy(true); setError('')
    const email = String(new FormData(event.currentTarget).get('email')).trim()
    try {
      const result = await requestPasswordReset(email)
      setDemoResetUrl(result?.demoResetUrl || '')
      setSent(true)
    } catch (err) { setError(err.message || 'We could not process the request. Please try again.') }
    finally { setBusy(false) }
  }

  return <AuthShell eyebrow="ACCOUNT RECOVERY" title="Reset your password" description="Enter your account email. If an account matches, we will send instructions to reset its password.">
    {error && <AuthNotice>{error}</AuthNotice>}
    {sent && <AuthNotice kind="success">{demoAuthEnabled ? (demoResetUrl ? <>A local demo reset link was created (it is not emailed): <a href={demoResetUrl}>Reset demo password</a></> : 'If a demo account matches that email, its reset link is available locally.') : 'If an account exists for that email, password reset instructions are on their way. Check your inbox.'}</AuthNotice>}
    <form className="auth-form" onSubmit={submit}>
      <label className="auth-label" htmlFor="forgot-email">Email address</label><div className="auth-input-wrap"><Mail size={17}/><input id="forgot-email" name="email" type="email" autoComplete="email" placeholder="you@yourcampus.edu" required/></div>
      <button className="auth-submit" type="submit" disabled={busy}>{busy ? 'Sending request…' : 'Send reset instructions'} {!busy && <ArrowRight size={16}/>}</button>
    </form>
    <div className="auth-reset-note"><KeyRound size={15}/><span>{demoAuthEnabled ? 'Demo reset links are stored locally and expire after 30 minutes. No email is sent in demo mode.' : 'For your security, the server should use short-lived, single-use reset links.'}</span></div>
    <AuthFormFooter><a href={`/login${authQuery(nextPath)}`}>Back to sign in</a></AuthFormFooter>
  </AuthShell>
}
