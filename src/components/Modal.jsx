import { useCallback, useEffect, useRef, useState } from 'react'
import { X } from 'lucide-react'

export default function Modal({title,fields,record,onClose,onSave}) {
  const [closing,setClosing]=useState(false)
  const closingRef=useRef(false)
  const closeTimer=useRef(null)
  const closeRef=useRef(onClose)
  const dialogRef=useRef(null)
  closeRef.current=onClose
  const requestClose=useCallback(()=>{
    if(closingRef.current)return
    closingRef.current=true
    setClosing(true)
    closeTimer.current=window.setTimeout(()=>closeRef.current(),180)
  },[])
  useEffect(()=>{
    const previousFocus=document.activeElement
    const previousOverflow=document.body.style.overflow
    document.body.style.overflow='hidden'
    const focusFrame=window.requestAnimationFrame(()=>dialogRef.current?.querySelector('input,select,button')?.focus())
    const handler=e=>{
      if(e.key==='Escape'){e.preventDefault();requestClose();return}
      if(e.key==='Tab'&&dialogRef.current){
        const items=[...dialogRef.current.querySelectorAll('button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]')]
        if(!items.length)return
        const first=items[0],last=items[items.length-1]
        if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus()}
        else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus()}
      }
    }
    window.addEventListener('keydown',handler)
    return()=>{window.cancelAnimationFrame(focusFrame);window.clearTimeout(closeTimer.current);window.removeEventListener('keydown',handler);document.body.style.overflow=previousOverflow;previousFocus?.focus?.()}
  },[requestClose])
  return <div className="modal-overlay" data-state={closing?'closing':'open'} onMouseDown={e=>e.target===e.currentTarget&&requestClose()}>
    <section ref={dialogRef} className="modal-card" role="dialog" aria-modal="true" aria-labelledby="record-modal-title"><header className="modal-head"><div><span className="kicker">RECORD MANAGEMENT</span><h2 id="record-modal-title">{record?'Edit':'Add'} {title}</h2></div><button type="button" className="icon-btn" aria-label="Close dialog" onClick={requestClose}><X size={19}/></button></header>
      <form onSubmit={e=>{e.preventDefault();onSave(Object.fromEntries(new FormData(e.currentTarget).entries()))}}>
        <div className="form-grid">{fields.map(([key,label,type,options])=><label className="form-field" key={key}><span>{label}<i className="required-indicator" aria-hidden="true">*</i></span>{options?<select name={key} defaultValue={record?.[key]??options[0]} required>{options.map(o=><option key={o}>{o}</option>)}</select>:<input name={key} type={type} defaultValue={record?.[key]??''} required min={type==='number'?'0':undefined} step={type==='number'?'any':undefined}/>}</label>)}</div>
        <footer className="modal-actions"><button type="button" className="btn btn-light" onClick={requestClose}>Cancel</button><button className="btn btn-primary" type="submit">{record?'Save changes':'Add record'}</button></footer>
      </form>
    </section>
  </div>
}
