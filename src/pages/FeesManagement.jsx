import { useMemo, useState } from 'react'
import { IndianRupee, Users, BadgeCheck, CircleDollarSign, Search, Plus, X, SlidersHorizontal, RotateCcw, Pencil, Trash2, ChevronLeft, ChevronRight, CalendarDays, BookOpen, CreditCard } from 'lucide-react'
import Modal from '../components/Modal'
import './FeesManagement.css'

const valueOf = value => value === null || value === undefined || value === '' ? '—' : String(value)
const amountOf = value => value === null || value === undefined || value === '' || !Number.isFinite(Number(value)) ? null : Number(value)
const currency = value => amountOf(value) === null ? '—' : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(amountOf(value))
const isPaid = value => String(value || '').trim().toLowerCase() === 'yes'
const isUnpaid = value => String(value || '').trim().toLowerCase() === 'no'
const initials = value => String(value || 'Student').trim().split(/\s+/).slice(0, 2).map(part => part[0]).join('').toUpperCase()

function FeeActions({ fee, onEdit, onDelete }) {
  return <div className="fees-actions"><button type="button" aria-label={`Edit fee record ${fee.fees_id}`} title="Edit fee record" onClick={onEdit}><Pencil size={15}/></button><button type="button" aria-label={`Delete fee record ${fee.fees_id}`} title="Delete fee record" className="fees-delete" onClick={onDelete}><Trash2 size={15}/></button></div>
}

function FeeIdentity({ fee }) {
  return <div className="fees-identity"><span className="fees-avatar" aria-hidden="true">{initials(fee.student_name)}</span><span><b>{valueOf(fee.student_name)}</b><small>Student ID #{valueOf(fee.student_id)}</small></span></div>
}

export default function FeesManagement({ name, config, rows, onAdd, onUpdate, onDelete }) {
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState('')
  const [method, setMethod] = useState('')
  const [modal, setModal] = useState(null)
  const [page, setPage] = useState(1)
  const pageSize = 8
  const idKey = config.fields[0][0]
  const normalizedQuery = query.trim()
  const methods = useMemo(() => [...new Set(rows.map(row => String(row.payment_method || '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b)), [rows])
  const stats = useMemo(() => {
    const paid = rows.filter(row => isPaid(row.fees_paid))
    const unpaid = rows.filter(row => isUnpaid(row.fees_paid))
    const amountSum = list => list.reduce((sum, row) => sum + (amountOf(row.amount) ?? 0), 0)
    return [
      { label: 'Fee records', value: rows.length, note: 'Entries in this directory', Icon: IndianRupee, tone: 'indigo' },
      { label: 'Paid entries', value: paid.length, note: 'Records marked paid', Icon: BadgeCheck, tone: 'teal' },
      { label: 'Unpaid entries', value: unpaid.length, note: 'Records marked unpaid', Icon: CircleDollarSign, tone: 'violet' },
      { label: 'Recorded amount', value: currency(amountSum(rows)), note: `${rows.filter(row => amountOf(row.amount) !== null).length} records with an amount`, Icon: CreditCard, tone: 'blue' }
    ]
  }, [rows])
  const filtered = useMemo(() => rows.filter(row => {
    const text = [row.fees_id, row.student_name, row.student_id, row.course_name, row.payment_method, row.payment_date].filter(value => value !== null && value !== undefined).join(' ').toLowerCase()
    const matchesStatus = !status || (status === 'paid' ? isPaid(row.fees_paid) : isUnpaid(row.fees_paid))
    return text.includes(normalizedQuery.toLowerCase()) && matchesStatus && (!method || String(row.payment_method || '') === method)
  }), [rows, normalizedQuery, status, method])
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize))
  const safePage = Math.min(page, pages)
  const shown = filtered.slice((safePage - 1) * pageSize, safePage * pageSize)
  const clear = () => { setQuery(''); setStatus(''); setMethod(''); setPage(1) }
  const save = record => { if (modal.record) onUpdate(modal.record[idKey], record); else onAdd(record); setModal(null) }
  const remove = fee => { if (window.confirm(`Delete fee record ${fee.fees_id || ''}?`)) onDelete(fee[idKey]) }

  return <div className="fees-page">
    <header className="fees-heading"><div className="fees-heading-copy"><span className="fees-eyebrow">CAMPUS WORKSPACE <i>/</i> FEES</span><div className="fees-title-line"><span className="fees-title-icon"><IndianRupee size={21}/></span><div><h1>Fees Management</h1><p>Review student fee records, payment status and transaction details.</p></div></div></div><div className="fees-heading-actions"><span className="fees-caption"><CircleDollarSign size={14}/> Fee records</span><button type="button" className="btn btn-primary fees-add" onClick={() => setModal({})}><Plus size={17}/> Add New Fee</button></div></header>

    <section className="fees-stats" aria-label="Fees overview">{stats.map(({ label, value, note, Icon, tone }, index) => <article className={`fees-stat ${tone}`} key={label} style={{ '--card-index': index }}><div className="fees-stat-top"><span>{label}</span><i><Icon size={18}/></i></div><strong className={typeof value === 'string' ? 'fees-stat-money' : ''}>{typeof value === 'number' ? value.toLocaleString('en-IN') : value}</strong><small>{note}</small></article>)}</section>

    <section className="fees-directory" aria-labelledby="fees-directory-title"><div className="fees-directory-head"><div><span className="fees-eyebrow">PAYMENT RECORDS</span><h2 id="fees-directory-title">Fee directory</h2><p><b>{filtered.length.toLocaleString('en-IN')}</b> {filtered.length === 1 ? 'record' : 'records'} shown <span>of</span> {rows.length.toLocaleString('en-IN')}</p></div><span className="fees-live"><i/> Directory total <b>{rows.length.toLocaleString('en-IN')}</b></span></div>
      <div className="fees-toolbar"><label className="fees-search"><Search size={17}/><input aria-label="Search fees by student, ID, course or payment method" value={query} onChange={event => { setQuery(event.target.value); setPage(1) }} placeholder="Search student, fee ID, course or method"/>{query && <button type="button" aria-label="Clear search" onClick={() => { setQuery(''); setPage(1) }}><X size={15}/></button>}</label><label className="fees-filter"><SlidersHorizontal size={16}/><span className="sr-only">Filter by payment status</span><select aria-label="Filter by payment status" value={status} onChange={event => { setStatus(event.target.value); setPage(1) }}><option value="">All statuses</option><option value="paid">Paid</option><option value="unpaid">Unpaid</option></select></label><label className="fees-filter fees-method-filter"><CreditCard size={15}/><span className="sr-only">Filter by payment method</span><select aria-label="Filter by payment method" value={method} onChange={event => { setMethod(event.target.value); setPage(1) }}><option value="">All methods</option>{methods.map(value => <option key={value} value={value}>{value}</option>)}</select></label><button type="button" className="fees-clear" onClick={clear} disabled={!normalizedQuery && !status && !method}><RotateCcw size={15}/> Clear filters</button></div>
      {(normalizedQuery || status || method) && <div className="fees-active-filters"><span>Active filters</span>{normalizedQuery && <button type="button" onClick={() => { setQuery(''); setPage(1) }}>Search: “{normalizedQuery}” <X size={13}/></button>}{status && <button type="button" onClick={() => { setStatus(''); setPage(1) }}>Status: {status} <X size={13}/></button>}{method && <button type="button" onClick={() => { setMethod(''); setPage(1) }}>Method: {method} <X size={13}/></button>}<b>{filtered.length} {filtered.length === 1 ? 'match' : 'matches'}</b></div>}
      <div className="fees-table-scroll"><table className="fees-table"><thead><tr><th>STUDENT</th><th>FEE ID</th><th>COURSE</th><th>AMOUNT</th><th>PAYMENT STATUS</th><th>PAYMENT DATE</th><th>METHOD</th><th className="fees-actions-head">ACTIONS</th></tr></thead><tbody>
        {shown.length ? shown.map((fee, index) => <tr key={`${fee[idKey] ?? 'fee'}-${index}`} style={{ '--row-index': index }}><td><FeeIdentity fee={fee}/></td><td><span className="fees-id">#{valueOf(fee.fees_id)}</span></td><td><span className="fees-course"><BookOpen size={13}/>{valueOf(fee.course_name)}</span></td><td><span className="fees-amount">{currency(fee.amount)}</span></td><td><span className={`fees-status ${isPaid(fee.fees_paid) ? 'paid' : isUnpaid(fee.fees_paid) ? 'unpaid' : 'unknown'}`}><i/>{valueOf(fee.fees_paid)}</span></td><td><span className="fees-date"><CalendarDays size={13}/>{valueOf(fee.payment_date)}</span></td><td><span className="fees-method">{valueOf(fee.payment_method)}</span></td><td><FeeActions fee={fee} onEdit={() => setModal({ record: fee })} onDelete={() => remove(fee)}/></td></tr>) : <tr><td colSpan="8" className="fees-empty"><span className="fees-empty-icon"><IndianRupee size={22}/></span><b>{rows.length ? 'No fee records match these filters' : 'No fee records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filters.' : 'Add a fee record to start tracking payments.'}</span>{rows.length ? <button type="button" className="fees-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first fee record</button>}</td></tr>}
      </tbody></table></div>
      <div className="fees-mobile-list">{shown.length ? shown.map((fee, index) => <article className="fees-mobile-card" key={`mobile-${fee[idKey] ?? 'fee'}-${index}`} style={{ '--row-index': index }}><div className="fees-mobile-head"><FeeIdentity fee={fee}/><FeeActions fee={fee} onEdit={() => setModal({ record: fee })} onDelete={() => remove(fee)}/></div><div className="fees-mobile-grid"><div><span>Fee ID</span><b>#{valueOf(fee.fees_id)}</b></div><div><span>Course</span><b>{valueOf(fee.course_name)}</b></div><div><span>Amount</span><b>{currency(fee.amount)}</b></div><div><span>Payment status</span><b className={`fees-status ${isPaid(fee.fees_paid) ? 'paid' : isUnpaid(fee.fees_paid) ? 'unpaid' : 'unknown'}`}><i/>{valueOf(fee.fees_paid)}</b></div><div><span>Payment date</span><b>{valueOf(fee.payment_date)}</b></div><div><span>Method</span><b>{valueOf(fee.payment_method)}</b></div></div></article>) : <div className="fees-mobile-empty"><span className="fees-empty-icon"><IndianRupee size={22}/></span><b>{rows.length ? 'No fee records match these filters' : 'No fee records yet'}</b><span>{rows.length ? 'Try another search or clear the selected filters.' : 'Add a fee record to start tracking payments.'}</span>{rows.length ? <button type="button" className="fees-clear" onClick={clear}>Clear filters</button> : <button type="button" className="btn btn-primary" onClick={() => setModal({})}><Plus size={15}/> Add first fee record</button>}</div>}</div>
      <footer className="fees-table-footer"><span>Showing <b>{filtered.length ? (safePage - 1) * pageSize + 1 : 0}–{Math.min(safePage * pageSize, filtered.length)}</b> of <b>{filtered.length}</b> records</span><div><button type="button" aria-label="Previous page" disabled={safePage <= 1} onClick={() => setPage(value => value - 1)}><ChevronLeft size={16}/></button><span>Page {safePage} of {pages}</span><button type="button" aria-label="Next page" disabled={safePage >= pages} onClick={() => setPage(value => value + 1)}><ChevronRight size={16}/></button></div></footer>
    </section>
    {modal && <Modal title={name === 'Fees' ? 'Fee record' : name} fields={config.fields} record={modal.record} onClose={() => setModal(null)} onSave={save}/>}
  </div>
}
