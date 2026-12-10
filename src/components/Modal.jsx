import { useEffect } from 'react'
import { X } from 'lucide-react'

export default function Modal({title,fields,record,onClose,onSave}) {
  useEffect(()=>{const handler=e=>e.key==='Escape'&&onClose();window.addEventListener('keydown',handler);return()=>window.removeEventListener('keydown',handler)},[onClose])
  return <div className="modal-overlay" onMouseDown={e=>e.target===e.currentTarget&&onClose()}>
    <section className="modal-card" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><header className="modal-head"><div><span className="kicker">RECORD MANAGEMENT</span><h2 id="record-modal-title">{record?'Edit':'Add'} {title}</h2></div><button type="button" className="icon-btn" aria-label="Close dialog" onClick={onClose}><X size={19}/></button></header>
      <form onSubmit={e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(e.currentTarget).entries()))}}>
        <div className="form-grid">{fields.map(([key,label,type,options])=><label className="form-field" key={key}><span>{label}</span>{options?<select name={key} defaultValue={record?.[key]??options[0]}>{options.map(o=><option key={o}>{o}</option>)}</select>:<input name={key} type={type} defaultValue={record?.[key]??''} required min={type==='number'?'0':undefined} step={type==='number'?'any':undefined}/>}</label>)}</div>
        <footer className="modal-actions"><button type="button" className="btn btn-light" onClick={onClose}>Cancel</button><button className="btn btn-primary" type="submit">{record?'Save changes':'Add record'}</button></footer>
      </form>
    </section>
  </div>
}
