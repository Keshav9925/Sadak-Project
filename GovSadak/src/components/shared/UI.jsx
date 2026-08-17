import { useState, useEffect, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Info, AlertTriangle, Facebook, Twitter, Mail, Copy, MessageCircle, Printer, Download, Share2, Eye, Edit, Trash2, ChevronDown, LogOut, User as UserIcon } from 'lucide-react'
import * as LucideIcons from 'lucide-react'
import { shareVia, downloadCSV, fmt12, getCurrentBs, getCurrentBsNe, getNepaliDay, getEnDay, STATUS_COLORS, adToBs, bsToAd, fetchWeather } from '../../utils/helpers'
import { useStore, GOV_ICONS } from '../../store/useStore'

// ── Lucide Icon ─────────────────────────────────────────────────────────────
export function LucideIcon({ name, size=16, color, className, style }) {
  const Ic = LucideIcons[name] || LucideIcons['FileText']
  return <Ic size={size} color={color} className={className} style={style}/>
}

// ── Icon Picker ─────────────────────────────────────────────────────────────
export function IconPicker({ value, onChange }) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState('')
  const icons = GOV_ICONS.filter(n => !search || n.toLowerCase().includes(search.toLowerCase()))
  const Cur = LucideIcons[value] || LucideIcons['FileText']
  return (
    <div style={{ position:'relative' }}>
      <button type="button" onClick={() => setOpen(!open)}
        style={{ display:'flex', alignItems:'center', gap:8, padding:'7px 12px', border:'1.5px solid var(--border)', borderRadius:8, background:'white', cursor:'pointer', width:'100%', fontSize:13, fontWeight:600, color:'#135EBD' }}>
        <Cur size={15}/> {value || 'Choose Icon'} <ChevronDown size={12} style={{ marginLeft:'auto', color:'#94A3B8' }}/>
      </button>
      {open && (
        <>
          <div style={{ position:'fixed', inset:0, zIndex:49 }} onClick={() => setOpen(false)}/>
          <div style={{ position:'absolute', top:'calc(100% + 4px)', left:0, width:300, background:'white', border:'1.5px solid var(--border)', borderRadius:10, boxShadow:'0 8px 30px rgba(0,0,0,0.12)', zIndex:50, padding:10 }}>
            <input value={search} onChange={e => setSearch(e.target.value)} className="input" placeholder="Search icons..." style={{ marginBottom:8, fontSize:12 }}/>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(9,1fr)', gap:3, maxHeight:200, overflowY:'auto' }}>
              {icons.map(ic => {
                const Ic = LucideIcons[ic]
                if (!Ic) return null
                return (
                  <button key={ic} title={ic} onClick={() => { onChange(ic); setOpen(false) }}
                    style={{ padding:6, border:`1.5px solid ${value===ic?'#0099DA':'transparent'}`, borderRadius:6, background:value===ic?'#E8F5FF':'white', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', color:value===ic?'#0099DA':'#64748B', transition:'all 0.12s' }}
                    onMouseEnter={e => { e.currentTarget.style.background='#E8F5FF'; e.currentTarget.style.color='#0099DA' }}
                    onMouseLeave={e => { if(value!==ic){e.currentTarget.style.background='white';e.currentTarget.style.color='#64748B'} }}>
                    <Ic size={15}/>
                  </button>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}

// ── Clock ────────────────────────────────────────────────────────────────────
export function ClockWidget() {
  const [t, setT] = useState(new Date())
  const { dateMode, lang } = useStore()
  useEffect(() => { const i=setInterval(()=>setT(new Date()),1000); return()=>clearInterval(i) },[])
  const bsDate = dateMode==='BS' ? getCurrentBsNe() : t.toLocaleDateString('en-IN')
  const day = lang==='ne' ? getNepaliDay(t) : getEnDay(t)
  return (
    <div className="clock-widget">
      <div className="clock-time">{fmt12(t)}</div>
      <div className="clock-date nep">{day} · {bsDate}</div>
    </div>
  )
}

// ── Weather ───────────────────────────────────────────────────────────────────
export function WeatherWidget() {
  const [wx, setWx] = useState({ temp:'--', icon:'🌡️' })
  useEffect(() => { fetchWeather().then(setWx) }, [])
  return (
    <div style={{ display:'flex', alignItems:'center', gap:5, padding:'4px 9px', background:'#E8F5FF', borderRadius:7, border:'1px solid #BAE6FD', fontSize:12, whiteSpace:'nowrap', flexShrink:0 }}>
      <span style={{ fontSize:15 }}>{wx.icon}</span>
      <span style={{ fontWeight:700, color:'#0369A1' }}>{wx.temp}°C</span>
      <span style={{ color:'#64748B', fontSize:10 }}>KTM</span>
    </div>
  )
}

// ── Lang Toggle ───────────────────────────────────────────────────────────────
export function LangToggle() {
  const { lang, setLang } = useStore()
  return (
    <button onClick={() => setLang(lang==='ne'?'en':'ne')}
      style={{ display:'flex', alignItems:'center', gap:4, padding:'5px 10px', border:'1.5px solid var(--border)', borderRadius:7, background:'white', cursor:'pointer', fontSize:12, fontWeight:700, color:'#0099DA', flexShrink:0, transition:'all 0.15s' }}
      onMouseEnter={e=>{e.currentTarget.style.background='#0099DA';e.currentTarget.style.color='white'}}
      onMouseLeave={e=>{e.currentTarget.style.background='white';e.currentTarget.style.color='#0099DA'}}>
      🌐 {lang==='ne'?'EN':'NE'}
    </button>
  )
}

// ── Date Mode Toggle ──────────────────────────────────────────────────────────
export function DateModeToggle() {
  const { dateMode, setDateMode, lang } = useStore()
  return (
    <div style={{ display:'flex', border:'1.5px solid var(--border)', borderRadius:7, overflow:'hidden', flexShrink:0 }}>
      {['AD','BS'].map(m => (
        <button key={m} onClick={() => setDateMode(m)}
          style={{ padding:'5px 10px', border:'none', cursor:'pointer', fontWeight:700, fontSize:11, background:dateMode===m?'#0099DA':'white', color:dateMode===m?'white':'#64748B', transition:'all 0.15s', fontFamily: m==='BS'&&lang==='ne'?'"Noto Sans Devanagari",sans-serif':'inherit' }}>
          {m==='BS'&&lang==='ne' ? '१११' : m==='AD'&&lang==='ne' ? '111' : m}
        </button>
      ))}
    </div>
  )
}

// ── Toast ─────────────────────────────────────────────────────────────────────
let _addToast=null
export function initToast(fn){_addToast=fn}
export const toast=(msg,type='info')=>_addToast?.(msg,type)
toast.success=m=>toast(m,'success')
toast.error=m=>toast(m,'error')
toast.warning=m=>toast(m,'warning')
toast.info=m=>toast(m,'info')

export function ToastContainer() {
  const [toasts,setToasts]=useState([])
  useEffect(()=>{initToast((msg,type)=>{const id=Date.now();setToasts(p=>[...p,{id,msg,type}]);setTimeout(()=>setToasts(p=>p.filter(t=>t.id!==id)),4000)})},[])
  const icons={success:<CheckCircle size={14}/>,error:<AlertCircle size={14}/>,info:<Info size={14}/>,warning:<AlertTriangle size={14}/>}
  const cols={success:'#10B981',error:'#EF4444',info:'#0099DA',warning:'#F59E0B'}
  return (
    <div style={{position:'fixed',bottom:18,right:18,zIndex:9999,display:'flex',flexDirection:'column',gap:6,maxWidth:320}}>
      <AnimatePresence>
        {toasts.map(t=>(
          <motion.div key={t.id} initial={{opacity:0,x:36}} animate={{opacity:1,x:0}} exit={{opacity:0,x:36}}
            style={{background:'white',border:`1.5px solid ${cols[t.type]}`,borderLeft:`4px solid ${cols[t.type]}`,borderRadius:9,padding:'9px 13px',display:'flex',alignItems:'center',gap:8,boxShadow:'0 4px 14px rgba(0,0,0,0.09)'}}>
            <span style={{color:cols[t.type]}}>{icons[t.type]}</span>
            <span style={{flex:1,fontSize:12,fontWeight:500}}>{t.msg}</span>
            <button onClick={()=>setToasts(p=>p.filter(x=>x.id!==t.id))} style={{background:'none',border:'none',cursor:'pointer',color:'#94A3B8'}}><X size={12}/></button>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  )
}

// ── Modal ─────────────────────────────────────────────────────────────────────
export function Modal({ open, onClose, title, children, footer, size='md' }) {
  const maxW={sm:380,md:580,lg:800,xl:1020}
  if(!open) return null
  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <motion.div initial={{scale:0.93,opacity:0}} animate={{scale:1,opacity:1}} className="modal" style={{maxWidth:maxW[size]}}>
        <div className="modal-hd">
          <h3 style={{fontWeight:700,fontSize:14,color:'#135EBD'}}>{title}</h3>
          <button onClick={onClose} className="btn-icon" style={{background:'#FEF2F2',color:'#EF4444',border:'none'}}><X size={14}/></button>
        </div>
        <div className="modal-bd">{children}</div>
        {footer&&<div className="modal-ft">{footer}</div>}
      </motion.div>
    </div>
  )
}

export function ConfirmModal({ open, onClose, onConfirm, title='Confirm Delete', message='This cannot be undone.' }) {
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm"
      footer={<><button className="btn btn-ghost btn-sm" onClick={onClose}>Cancel</button><button className="btn btn-danger btn-sm" onClick={()=>{onConfirm();onClose()}}>Delete</button></>}>
      <p style={{color:'#64748B',fontSize:13}}>{message}</p>
    </Modal>
  )
}

// ── Share Modal ───────────────────────────────────────────────────────────────
export function ShareModal({ open, onClose, title, text, data }) {
  const [copied,setCopied]=useState(false)
  const url=window.location.href
  const btns=[
    {icon:<Facebook size={14}/>,label:'Facebook',color:'#1877F2',fn:()=>shareVia.facebook(url,text)},
    {icon:<Twitter size={14}/>,label:'Twitter',color:'#1DA1F2',fn:()=>shareVia.twitter(url,text)},
    {icon:<MessageCircle size={14}/>,label:'WhatsApp',color:'#25D366',fn:()=>shareVia.whatsapp(`${text}\n${url}`)},
    {icon:<Mail size={14}/>,label:'Email',color:'#EF4444',fn:()=>shareVia.email(title,`${text}\n\n${url}`)},
    {icon:<Printer size={14}/>,label:'Print',color:'#6B7280',fn:()=>shareVia.print()},
    {icon:<Download size={14}/>,label:'CSV',color:'#10B981',fn:()=>data&&downloadCSV(data,`${title}.csv`)},
  ]
  return (
    <Modal open={open} onClose={onClose} title="Share / Export" size="sm">
      <p style={{color:'#64748B',fontSize:12,marginBottom:12}}>{text}</p>
      <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:7,marginBottom:12}}>
        {btns.map(b=>(
          <button key={b.label} onClick={b.fn}
            style={{display:'flex',alignItems:'center',gap:6,padding:'8px 11px',border:`1.5px solid #E2E8F0`,borderRadius:8,background:'white',cursor:'pointer',fontWeight:600,fontSize:12,color:b.color,transition:'all 0.15s'}}
            onMouseEnter={e=>{e.currentTarget.style.background=b.color;e.currentTarget.style.color='white';e.currentTarget.style.borderColor=b.color}}
            onMouseLeave={e=>{e.currentTarget.style.background='white';e.currentTarget.style.color=b.color;e.currentTarget.style.borderColor='#E2E8F0'}}>
            {b.icon}{b.label}
          </button>
        ))}
      </div>
      <div style={{display:'flex',gap:7}}>
        <input value={url} readOnly className="input" style={{flex:1,fontSize:11}}/>
        <button className="btn btn-outline btn-sm" onClick={()=>{shareVia.copy(url);setCopied(true);setTimeout(()=>setCopied(false),2000)}}>
          <Copy size={11}/>{copied?'Copied!':'Copy'}
        </button>
      </div>
    </Modal>
  )
}

// ── Field ─────────────────────────────────────────────────────────────────────
export function Field({ label, required, children, error, ne }) {
  return (
    <div style={{marginBottom:13}}>
      {label&&<label className={`label${ne?' nep':''}`}>{label}{required&&<span style={{color:'#EF4444',marginLeft:2}}>*</span>}</label>}
      {children}
      {error&&<p style={{color:'#EF4444',fontSize:11,marginTop:3}}>{error}</p>}
    </div>
  )
}

// ── AD/BS Date Pair ───────────────────────────────────────────────────────────
export function DatePairField({ labelAD='Date (AD)', labelBS='मिति (BS)', adValue, bsValue, onAdChange, onBsChange, required }) {
  const handleAdChange = (val) => {
    onAdChange(val)
    if (val) onBsChange(adToBs(val))
  }
  const handleBsChange = (val) => {
    onBsChange(val)
    const ad = bsToAd(val)
    if (ad) onAdChange(ad)
  }
  return (
    <div style={{gridColumn:'1/-1'}}>
      <div className="date-pair">
        <div>
          <label className="label">{labelAD}{required&&<span style={{color:'#EF4444',marginLeft:2}}>*</span>}</label>
          <input type="date" value={adValue||''} onChange={e=>handleAdChange(e.target.value)} className="input"/>
        </div>
        <div>
          <label className="label nep">{labelBS}</label>
          <input value={bsValue||''} onChange={e=>handleBsChange(e.target.value)} className="input nep" placeholder="YYYY/MM/DD"/>
          {adValue&&<p style={{fontSize:10,color:'#0099DA',marginTop:2,fontFamily:'"Noto Sans Devanagari",sans-serif'}}>→ {adToBs(adValue)}</p>}
        </div>
      </div>
    </div>
  )
}

// ── Page Header ───────────────────────────────────────────────────────────────
export function PageHeader({ title, subtitle, actions }) {
  return (
    <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start',marginBottom:18,flexWrap:'wrap',gap:10}}>
      <div>
        <h1 className="page-title">{title}</h1>
        {subtitle&&<p style={{color:'#64748B',fontSize:12,marginTop:2}}>{subtitle}</p>}
      </div>
      {actions&&<div style={{display:'flex',gap:6,flexWrap:'wrap'}}>{actions}</div>}
    </div>
  )
}

// ── Row Actions ───────────────────────────────────────────────────────────────
export function RowActions({ onView, onEdit, onDelete, onShare }) {
  return (
    <div style={{display:'flex',gap:3}}>
      {onView  &&<button className="btn-icon" title="View"   onClick={onView}><Eye size={12}/></button>}
      {onEdit  &&<button className="btn-icon" title="Edit"   onClick={onEdit}><Edit size={12}/></button>}
      {onShare &&<button className="btn-icon" title="Share"  onClick={onShare} style={{background:'#E8F5FF',color:'#0099DA'}}><Share2 size={12}/></button>}
      {onDelete&&<button className="btn-icon" title="Delete" onClick={onDelete} style={{background:'#FEF2F2',color:'#EF4444',borderColor:'#FECACA'}}><Trash2 size={12}/></button>}
    </div>
  )
}

// ── Stat Card ─────────────────────────────────────────────────────────────────
export function StatCard({ label, value, sub, icon, color='#0099DA' }) {
  return (
    <div className="stat-card">
      <div style={{display:'flex',justifyContent:'space-between',alignItems:'flex-start'}}>
        <div>
          <p style={{color:'#64748B',fontSize:10,fontWeight:700,textTransform:'uppercase',letterSpacing:'0.05em',marginBottom:5}}>{label}</p>
          <p style={{fontFamily:'"Playfair Display",serif',fontWeight:900,fontSize:28,color,lineHeight:1}}>{value}</p>
          {sub&&<p style={{color:'#94A3B8',fontSize:11,marginTop:4}}>{sub}</p>}
        </div>
        <div style={{width:42,height:42,borderRadius:10,background:`${color}18`,display:'flex',alignItems:'center',justifyContent:'center',color,fontSize:19}}>{icon}</div>
      </div>
    </div>
  )
}

// ── Upload Zone ───────────────────────────────────────────────────────────────
export function UploadZone({ onUpload, accept='image/*', label='Upload', preview }) {
  const [drag,setDrag]=useState(false)
  const inp=useRef(null)
  return (
    <div onClick={()=>inp.current?.click()}
      onDragOver={e=>{e.preventDefault();setDrag(true)}}
      onDragLeave={()=>setDrag(false)}
      onDrop={e=>{e.preventDefault();setDrag(false);const f=e.dataTransfer.files[0];f&&onUpload(f)}}
      style={{border:`2px dashed ${drag?'#0099DA':'#CBD5E1'}`,borderRadius:9,padding:'14px',textAlign:'center',cursor:'pointer',background:drag?'#E8F5FF':'#F8FAFC',transition:'all 0.18s'}}>
      {preview?<img src={preview} alt="preview" style={{maxHeight:55,borderRadius:5,marginBottom:6,objectFit:'contain'}}/>:<div style={{fontSize:26,marginBottom:6}}>📁</div>}
      <p style={{fontWeight:600,fontSize:12,color:'#0099DA'}}>{label}</p>
      <p style={{color:'#94A3B8',fontSize:10,marginTop:2}}>Drag & drop or click</p>
      <input ref={inp} type="file" accept={accept} style={{display:'none'}} onChange={e=>e.target.files[0]&&onUpload(e.target.files[0])}/>
    </div>
  )
}

// ── Empty State ───────────────────────────────────────────────────────────────
export function EmptyState({ icon='📋', title='No data', subtitle, action }) {
  return (
    <div style={{textAlign:'center',padding:'36px 20px',color:'#94A3B8'}}>
      <div style={{fontSize:40,marginBottom:10}}>{icon}</div>
      <p style={{fontWeight:700,fontSize:14,color:'#64748B',marginBottom:4}}>{title}</p>
      {subtitle&&<p style={{fontSize:12}}>{subtitle}</p>}
      {action&&<div style={{marginTop:12}}>{action}</div>}
    </div>
  )
}

// ── Captcha ───────────────────────────────────────────────────────────────────
export function CaptchaField({ onValid }) {
  const [cap]=useState(()=>{const a=Math.floor(Math.random()*9+1),b=Math.floor(Math.random()*9+1);return{q:`${a} + ${b}`,ans:String(a+b)}})
  const [val,setVal]=useState('')
  const [ok,setOk]=useState(false)
  const check=v=>{setVal(v);const valid=v===cap.ans;setOk(valid);onValid(valid)}
  return (
    <Field label="Captcha Verification">
      <div style={{display:'flex',alignItems:'center',gap:9}}>
        <div style={{background:'linear-gradient(135deg,#135EBD,#0099DA)',color:'white',padding:'8px 16px',borderRadius:8,fontFamily:'monospace',fontWeight:700,fontSize:15,letterSpacing:3,flexShrink:0,userSelect:'none'}}>
          {cap.q} = ?
        </div>
        <input value={val} onChange={e=>check(e.target.value)} className="input" placeholder="Answer" style={{width:80}}/>
        {ok&&<CheckCircle size={16} color="#10B981"/>}
      </div>
    </Field>
  )
}

// ── User Dropdown (sidebar) ───────────────────────────────────────────────────
export function UserDropdown({ currentUser, onLogout, onProfile }) {
  const [open,setOpen]=useState(false)
  const initial=currentUser?.name?.charAt(0)||'U'
  return (
    <div style={{position:'relative',padding:'8px 10px',borderTop:'1px solid rgba(255,255,255,0.08)'}}>
      <button onClick={()=>setOpen(!open)}
        style={{width:'100%',display:'flex',alignItems:'center',gap:9,padding:'7px 8px',background:'transparent',border:'1px solid rgba(255,255,255,0.12)',borderRadius:9,cursor:'pointer',transition:'background 0.18s'}}
        onMouseEnter={e=>e.currentTarget.style.background='rgba(255,255,255,0.07)'}
        onMouseLeave={e=>e.currentTarget.style.background='transparent'}>
        <div style={{width:30,height:30,borderRadius:'50%',background:'linear-gradient(135deg,#0099DA,#135EBD)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:13,flexShrink:0,overflow:'hidden'}}>
          {currentUser?.avatar?<img src={currentUser.avatar} style={{width:30,height:30,borderRadius:'50%',objectFit:'cover'}} alt=""/>:initial}
        </div>
        <div style={{flex:1,overflow:'hidden',textAlign:'left'}}>
          <p style={{color:'white',fontWeight:600,fontSize:12,whiteSpace:'nowrap',overflow:'hidden',textOverflow:'ellipsis'}}>{currentUser?.name}</p>
          <p style={{color:'rgba(255,255,255,0.4)',fontSize:10}}>{currentUser?.role}</p>
        </div>
        <ChevronDown size={12} style={{color:'rgba(255,255,255,0.4)',transform:open?'rotate(180deg)':'none',transition:'transform 0.2s',flexShrink:0}}/>
      </button>
      <AnimatePresence>
        {open&&(
          <motion.div initial={{opacity:0,y:6}} animate={{opacity:1,y:0}} exit={{opacity:0,y:6}}
            style={{position:'absolute',bottom:'calc(100% - 4px)',left:8,right:8,background:'white',border:'1px solid var(--border)',borderRadius:10,boxShadow:'0 -8px 24px rgba(0,0,0,0.12)',overflow:'hidden',zIndex:200}}>
            <div style={{padding:'12px 14px',borderBottom:'1px solid #F1F5F9',display:'flex',alignItems:'center',gap:10,background:'linear-gradient(135deg,#f0f8ff,white)'}}>
              <div style={{width:36,height:36,borderRadius:'50%',background:'linear-gradient(135deg,#0099DA,#135EBD)',display:'flex',alignItems:'center',justifyContent:'center',color:'white',fontWeight:700,fontSize:15,overflow:'hidden',flexShrink:0}}>
                {currentUser?.avatar?<img src={currentUser.avatar} style={{width:36,height:36,borderRadius:'50%',objectFit:'cover'}} alt=""/>:initial}
              </div>
              <div>
                <p style={{fontWeight:700,fontSize:13,color:'#135EBD'}}>{currentUser?.name}</p>
                <p style={{fontSize:11,color:'#94A3B8'}}>{currentUser?.email}</p>
              </div>
            </div>
            <button onClick={()=>{onProfile?.();setOpen(false)}}
              style={{width:'100%',display:'flex',alignItems:'center',gap:9,padding:'10px 14px',background:'none',border:'none',cursor:'pointer',fontSize:13,fontWeight:600,color:'#135EBD',transition:'background 0.15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='#F0F8FF'}
              onMouseLeave={e=>e.currentTarget.style.background='none'}>
              <UserIcon size={15}/> My Profile
            </button>
            <button onClick={()=>{onLogout();setOpen(false)}}
              style={{width:'100%',display:'flex',alignItems:'center',gap:9,padding:'10px 14px',background:'none',border:'none',borderTop:'1px solid #F1F5F9',cursor:'pointer',fontSize:13,fontWeight:600,color:'#EF4444',transition:'background 0.15s'}}
              onMouseEnter={e=>e.currentTarget.style.background='#FEF2F2'}
              onMouseLeave={e=>e.currentTarget.style.background='none'}>
              <LogOut size={15}/> Sign Out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
