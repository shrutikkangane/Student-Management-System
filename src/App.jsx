import { useCallback, useEffect, useMemo, useState } from 'react'
import { Bell, ChevronDown, CircleHelp, Menu, ArrowLeft, Home, RefreshCw, LogOut } from 'lucide-react'
import Sidebar from './components/Sidebar'
import Dashboard from './pages/Dashboard'
import ModulePage from './pages/ModulePage'
import LandingPage from './pages/LandingPage'
import { modules } from './data/modules'
import { API_CONFIG } from './api/config'
import { createRecord, deleteRecord, loadRecords, resetSeedRecords, updateRecord } from './api/recordService'
import { useAuth } from './auth/AuthProvider'
import LoginPage from './pages/LoginPage'
import RegistrationPage from './pages/RegistrationPage'
import ForgotPasswordPage from './pages/ForgotPasswordPage'
import ResetPasswordPage from './pages/ResetPasswordPage'

const routeFor = name => name === 'Dashboard' ? '/dashboard' : `/${name.toLowerCase()}`
const nameFor = pathname => {
  const normalizedPath = pathname.replace(/\/+$/, '') || '/'
  return normalizedPath === '/dashboard' ? 'Dashboard' : Object.keys(modules).find(name => name !== 'Dashboard' && routeFor(name) === normalizedPath) || null
}
const authPaths = new Set(['/login', '/register', '/forgot-password', '/reset-password'])
function safeNextPath(value) {
  if (!value || !value.startsWith('/') || value.startsWith('//')) return '/dashboard'
  const pathOnly = value.split(/[?#]/)[0]
  return pathOnly === '/dashboard' || nameFor(pathOnly) ? value : '/dashboard'
}

function NotFound({ onHome }) {
  return <section className="not-found"><span className="section-kicker">PAGE NOT FOUND</span><strong>404</strong><h1>We cannot find that page</h1><p>The address may be incorrect, or the page may have moved.</p><div><button className="btn btn-primary" onClick={onHome}><Home size={16}/> Go to dashboard</button><button className="btn btn-light" onClick={() => window.history.length > 1 ? window.history.back() : onHome()}><ArrowLeft size={16}/> Go back</button></div></section>
}

export default function App() {
  const [pathname, setPathname] = useState(window.location.pathname)
  const auth = useAuth()
  const active = nameFor(pathname)
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [toast, setToast] = useState('')
  const [globalError, setGlobalError] = useState('')
  const [landingError, setLandingError] = useState('')
  const date = useMemo(() => new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date()), [])
  const isAuthPage = authPaths.has(pathname)
  const requestedNext = safeNextPath(new URLSearchParams(window.location.search).get('next'))
  const resetToken = new URLSearchParams(window.location.search).get('token') || ''

  const refresh = useCallback(async () => {
    setLoading(true); setLoadError('')
    try { setData(await loadRecords()) }
    catch (error) { setLoadError(error.message || 'Unable to load records.') }
    finally { setLoading(false) }
  }, [])
  useEffect(() => {
    if (pathname === '/' || isAuthPage || !active || auth.checking || !auth.user) { setLoading(false); return }
    refresh()
  }, [pathname, isAuthPage, active, auth.checking, auth.user, refresh])
  useEffect(() => {
    const sync = () => setPathname(window.location.pathname)
    window.addEventListener('popstate', sync)
    return () => window.removeEventListener('popstate', sync)
  }, [])

  function navigate(name) {
    const nextPath = name === 'Home' ? '/' : routeFor(name)
    navigatePath(nextPath)
  }
  function navigatePath(nextPath, replace = false) {
    if (`${window.location.pathname}${window.location.search}` !== nextPath) {
      if (replace) window.history.replaceState({}, '', nextPath)
      else window.history.pushState({}, '', nextPath)
    }
    setPathname(window.location.pathname); setGlobalError(''); setSidebarOpen(false)
  }
  function notify(message) { setToast(message); window.clearTimeout(window.__smsToast); window.__smsToast = window.setTimeout(() => setToast(''), 2600) }
  async function mutate(operation, success) {
    setGlobalError('')
    try { setData(await operation()); notify(success) }
    catch (error) { setGlobalError(error.message || 'The change could not be saved.') }
  }
  function reset() {
    if (!API_CONFIG.useSeedData) return
    if (window.confirm('Reset all preview data to the original sample records?')) { setData(resetSeedRecords()); notify('Mock data reset to sample records.') }
  }
  async function enterDemo() {
    if (!auth.demoAuthEnabled) { navigatePath('/login?next=%2Fdashboard'); return }
    setLandingError('')
    try { await auth.continueAsGuest(); navigatePath('/dashboard', true) }
    catch (error) { setLandingError(error.message || 'The demo workspace could not be opened.') }
  }
  useEffect(() => {
    if (pathname === '/' || isAuthPage || !active || auth.checking) return
    if (!auth.user) navigatePath(`/login?next=${encodeURIComponent(`${pathname}${window.location.search}`)}`, true)
  }, [pathname, isAuthPage, active, auth.checking, auth.user])
  useEffect(() => {
    if (isAuthPage && auth.user) navigatePath(requestedNext, true)
  }, [isAuthPage, auth.user, requestedNext])

  const finishLogin = () => navigatePath(requestedNext, true)
  const fullName = auth.user?.fullName || auth.user?.name || auth.user?.email || 'CampusFlow user'
  const initials = fullName.split(/\s+/).map(part => part[0]).slice(0, 2).join('').toUpperCase()
  const config = active ? modules[active] : null
  if (pathname === '/') return <LandingPage demoEnabled={auth.demoAuthEnabled} demoError={landingError} onGetStarted={enterDemo} onLogin={() => navigatePath('/login?next=%2Fdashboard')}/>
  if (pathname === '/login') return <LoginPage nextPath={requestedNext} onAuthenticated={finishLogin}/>
  if (pathname === '/register') return <RegistrationPage nextPath={requestedNext} onRegistered={() => navigatePath(`/login?next=${encodeURIComponent(requestedNext)}`)}/>
  if (pathname === '/forgot-password') return <ForgotPasswordPage nextPath={requestedNext}/>
  if (pathname === '/reset-password') return <ResetPasswordPage token={resetToken} nextPath={requestedNext} onComplete={() => navigatePath(`/login?next=${encodeURIComponent(requestedNext)}`)}/>
  if (!active) return <div className="app-shell"><main className="main-area main-area-full"><div className="content-wrap"><NotFound onHome={() => navigate('Dashboard')}/></div></main></div>
  if (auth.checking) return <div className="status-state" role="status"><span className="loading-spinner"/>Checking your session…</div>
  if (!auth.user) return <LoginPage nextPath={`${pathname}${window.location.search}`} onAuthenticated={finishLogin}/>

  return <div className="app-shell">
    {active && <Sidebar active={active} user={auth.user} onNavigate={navigate} open={sidebarOpen} onClose={() => setSidebarOpen(false)}/>}
    <main className={`main-area ${active ? '' : 'main-area-full'}`}>
      {active && <header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" aria-controls="workspace-navigation" aria-expanded={sidebarOpen} onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumb"><span>Workspace</span><b>/</b><strong>{active}</strong></div></div><div className="topbar-right"><span className="date-label">{date}</span><span className="mode-pill"><i/> {API_CONFIG.useSeedData ? 'SEED DATA' : 'BACKEND MODE'}</span><button className="top-icon" title="Help" aria-label="Help"><CircleHelp size={18}/></button><button className="top-icon notification" title="Notifications" aria-label="Notifications"><Bell size={18}/><i/></button><div className="top-profile">{initials}</div><span className="profile-name">{fullName} <ChevronDown size={13}/></span><button className="top-icon" title="Sign out" aria-label="Sign out" onClick={async () => { await auth.logout(); navigatePath('/login') }}><LogOut size={17}/></button></div></header>}
      <div className="content-wrap">
        {!active ? <NotFound onHome={() => navigate('Dashboard')}/> : loading ? <div className="status-state" role="status"><span className="loading-spinner"/>Loading workspace...</div> : loadError ? <div className="status-state error-state" role="alert"><h1>Workspace unavailable</h1><p>{loadError}</p><button className="btn btn-primary" onClick={refresh}><RefreshCw size={15}/> Try again</button></div> : <>
          {globalError && <div className="error-banner" role="alert">{globalError}</div>}
          {active === 'Dashboard' ? <Dashboard data={data || {}} seedMode={API_CONFIG.useSeedData} onNavigate={navigate}/> : <ModulePage key={active} name={active} config={config} rows={data?.[active] || []} onAdd={record => mutate(() => createRecord(active, record, data), API_CONFIG.useSeedData ? 'Record added to local preview data.' : 'Record added.')} onUpdate={(id, record) => mutate(() => updateRecord(active, id, record, data), 'Record updated.')} onDelete={id => mutate(() => deleteRecord(active, id, data), API_CONFIG.useSeedData ? 'Record removed from local preview data.' : 'Record deleted.')}/>}
        </>}
      </div>
      {active && <footer className="app-footer"><span>CampusFlow Student Management System</span>{API_CONFIG.useSeedData && <button onClick={reset}>Reset demo data</button>}<span>{API_CONFIG.useSeedData ? 'Local preview - changes stay in this browser' : 'Connected backend - API data'}</span></footer>}
    </main>
    {toast && <div className="toast-message" role="status">{toast}</div>}
  </div>
}
