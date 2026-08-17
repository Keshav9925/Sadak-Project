import { useState } from 'react'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Camera, Save, Lock } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { StatCard, PageHeader, Modal, Field, UploadZone, toast } from '../../components/shared/UI'
import { ChartRangeControls } from '../../components/charts/Charts'
import { fileToBase64, translateText } from '../../utils/helpers'

export function UserDashboard() {
  const { tableData, tables, currentUser, lang, dateMode } = useStore()
  const myRows = Object.values(tableData).flat().filter(r => r.addedBy===currentUser?.username||r.addedBy===currentUser?.name)
  const dartaCount  = (tableData['t_darta']||[]).length
  const chithiCount = (tableData['t_chithi']||[]).length
  const chalaniCount= (tableData['t_chalani']||[]).length
  const stats = [
    { label:lang==='ne'?'दर्ता':'Darta',             value:dartaCount,   sub:'Total',  icon:'📋', color:'#0099DA' },
    { label:lang==='ne'?'चिठी पर्जी':'Chithi Parji', value:chithiCount,  sub:'Total',  icon:'📨', color:'#135EBD' },
    { label:lang==='ne'?'चलानी':'Chalani',            value:chalaniCount, sub:'Total',  icon:'📖', color:'#00B5E2' },
    { label:lang==='ne'?'मेरा रेकर्ड':'My Records',  value:myRows.length,sub:'By me',  icon:'👤', color:'#0A3D7A' },
  ]
  return (
    <div>
      <div style={{ background:`linear-gradient(135deg,#071f45,#135EBD,#0099DA)`, borderRadius:13, padding:'20px 24px', marginBottom:18, position:'relative', overflow:'hidden' }}>
        <div style={{ position:'absolute', right:18, top:'50%', transform:'translateY(-50%)', opacity:0.07, fontSize:100, pointerEvents:'none' }}>🏛️</div>
        <p style={{ color:'rgba(255,255,255,0.6)', fontSize:12, marginBottom:3 }}>{lang==='ne'?'स्वागत छ,':'Welcome,'}</p>
        <h2 style={{ fontFamily:'"Playfair Display",serif', color:'white', fontWeight:700, fontSize:20, marginBottom:4 }}>{currentUser?.name}</h2>
        <div style={{ display:'flex', gap:14, flexWrap:'wrap' }}>
          <span style={{ color:'rgba(255,255,255,0.6)', fontSize:12 }}>🏢 {currentUser?.department||'—'}</span>
          <span style={{ color:'rgba(255,255,255,0.6)', fontSize:12 }}>📧 {currentUser?.email}</span>
        </div>
      </div>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(165px,1fr))', gap:12, marginBottom:18 }}>
        {stats.map((s,i)=><motion.div key={s.label} initial={{opacity:0,y:14}} animate={{opacity:1,y:0}} transition={{delay:i*0.07}}><StatCard {...s}/></motion.div>)}
      </div>
      <ChartRangeControls lang={lang}/>
      {/* Recent */}
      <div className="card" style={{ marginTop:18 }}>
        <div className="card-header">🕐 {lang==='ne'?'हालैका रेकर्ड':'Recent Records'}</div>
        {myRows.length===0
          ? <div style={{ padding:'24px', textAlign:'center', color:'#94A3B8', fontSize:13 }}>No records yet. Use the sections to add data.</div>
          : <div style={{ overflowX:'auto' }}>
              <table className="gov-table">
                <thead><tr>{['Subject/Field','Date (AD)','Date (BS)','Time','Added By'].map(h=><th key={h}>{h}</th>)}</tr></thead>
                <tbody>
                  {myRows.slice(-6).reverse().map((r,i)=>(
                    <tr key={i}>
                      <td style={{ fontFamily:'"Noto Sans Devanagari",sans-serif', fontSize:12 }}>{r.subject||r.applicant||r.chalani_no||r.pmes_no||'—'}</td>
                      <td style={{ fontFamily:'monospace', fontSize:11 }}>{r.date_ad||'—'}</td>
                      <td style={{ fontFamily:'"Noto Sans Devanagari",sans-serif', fontSize:11, color:'#059669' }}>{r.date_bs||'—'}</td>
                      <td style={{ fontFamily:'monospace', fontSize:11, color:'#0099DA' }}>{r.time||'—'}</td>
                      <td style={{ fontSize:11, color:'#94A3B8' }}>{r.addedBy}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
        }
      </div>
    </div>
  )
}

export function UserAnalytics() {
  const { lang } = useStore()
  return (
    <div>
      <PageHeader title={lang==='ne'?<span className="nep">मेरो विश्लेषण</span>:'My Analytics'} subtitle="Charts with range selection"/>
      <ChartRangeControls lang={lang}/>
    </div>
  )
}

export function UserProfile() {
  const { currentUser, updateCurrentUser } = useStore()
  const [form, setForm] = useState({ name:currentUser?.name||'', email:currentUser?.email||'', phone:currentUser?.phone||'', department:currentUser?.department||'' })
  const [pwForm, setPwForm] = useState({ current:'', next:'', confirm:'' })
  const [showPw, setShowPw] = useState({ c:false, n:false })
  const [pwModal, setPwModal] = useState(false)
  const [emailVerified, setEmailVerified] = useState(false)
  const [emailInput, setEmailInput] = useState('')
  const [transText, setTransText] = useState('')
  const [transResult, setTransResult] = useState('')
  const [transDir, setTransDir] = useState('en|ne')
  const [transLoading, setTransLoading] = useState(false)
  const set = k => v => setForm(f => ({ ...f, [k]:v }))

  const handleSave = () => { updateCurrentUser(form); toast.success('Profile updated!') }
  const verifyEmail = () => {
    if (emailInput===currentUser?.email) { setEmailVerified(true); toast.success('Email verified!') }
    else toast.error('Email does not match account')
  }
  const handlePw = () => {
    if (!emailVerified) { toast.error('Verify email first'); return }
    if (pwForm.current!==currentUser?.password) { toast.error('Current password incorrect'); return }
    if (pwForm.next!==pwForm.confirm) { toast.error('Passwords do not match'); return }
    if (pwForm.next.length<6) { toast.error('Min 6 chars'); return }
    updateCurrentUser({ password:pwForm.next }); toast.success('Password changed!'); setPwModal(false); setEmailVerified(false)
  }
  const handleTranslate = async () => {
    if (!transText.trim()) return
    setTransLoading(true)
    const [from,to]=transDir.split('|')
    const r = await translateText(transText, from, to)
    setTransResult(r); setTransLoading(false)
  }
  const handleAvatar = async file => { const b=await fileToBase64(file); updateCurrentUser({avatar:b}); toast.success('Photo updated!') }

  return (
    <div>
      <PageHeader title="My Profile" subtitle="Manage account settings"/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        <div className="card">
          <div className="card-header"><Camera size={13}/> Profile</div>
          <div style={{ padding:18 }}>
            <div style={{ display:'flex', alignItems:'center', gap:13, marginBottom:18 }}>
              <div style={{ position:'relative' }}>
                <div style={{ width:60, height:60, borderRadius:'50%', background:'linear-gradient(135deg,#0099DA,#135EBD)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:24, overflow:'hidden' }}>
                  {currentUser?.avatar?<img src={currentUser.avatar} style={{ width:60, height:60, borderRadius:'50%', objectFit:'cover' }} alt=""/>:currentUser?.name?.charAt(0)}
                </div>
                <label style={{ position:'absolute', bottom:0, right:0, width:18, height:18, borderRadius:'50%', background:'#0099DA', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', border:'2px solid white' }}>
                  <Camera size={9} color="white"/>
                  <input type="file" accept="image/*" style={{ display:'none' }} onChange={e=>e.target.files[0]&&handleAvatar(e.target.files[0])}/>
                </label>
              </div>
              <div>
                <p style={{ fontWeight:700, fontSize:14 }}>{currentUser?.name}</p>
                <p style={{ color:'#94A3B8', fontSize:12 }}>{currentUser?.role} · {currentUser?.department}</p>
              </div>
            </div>
            <Field label="Full Name"><input value={form.name} onChange={e=>set('name')(e.target.value)} className="input"/></Field>
            <Field label="Email"><input type="email" value={form.email} onChange={e=>set('email')(e.target.value)} className="input"/></Field>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
              <Field label="Phone"><input value={form.phone} onChange={e=>set('phone')(e.target.value)} className="input"/></Field>
              <Field label="Department"><input value={form.department} onChange={e=>set('department')(e.target.value)} className="input"/></Field>
            </div>
            <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={12}/> Save</button>
          </div>
        </div>
        <div style={{ display:'flex', flexDirection:'column', gap:18 }}>
          <div className="card">
            <div className="card-header"><Lock size={13}/> Security</div>
            <div style={{ padding:18 }}>
              <p style={{ color:'#64748B', fontSize:12, marginBottom:11 }}>Verify email first to change password.</p>
              <Field label="Verify Email">
                <div style={{ display:'flex', gap:7 }}>
                  <input value={emailInput} onChange={e=>setEmailInput(e.target.value)} className="input" type="email" placeholder="your@email.com"/>
                  <button className="btn btn-outline btn-sm" onClick={verifyEmail} style={{ whiteSpace:'nowrap' }}>Verify</button>
                </div>
              </Field>
              {emailVerified&&<div style={{ background:'#ECFDF5', border:'1px solid #A7F3D0', borderRadius:7, padding:'6px 10px', marginBottom:9, color:'#059669', fontSize:11 }}>✓ Email verified</div>}
              <button className="btn btn-primary btn-sm" onClick={()=>setPwModal(true)} disabled={!emailVerified}><Lock size={12}/> Change Password</button>
            </div>
          </div>
          <div className="card">
            <div className="card-header">🌐 Translator (EN ↔ NE)</div>
            <div style={{ padding:18 }}>
              <Field label="Direction">
                <select value={transDir} onChange={e=>setTransDir(e.target.value)} className="input">
                  <option value="en|ne">English → नेपाली</option>
                  <option value="ne|en">नेपाली → English</option>
                </select>
              </Field>
              <Field label="Text"><textarea value={transText} onChange={e=>setTransText(e.target.value)} className="input nep" rows={3} placeholder="Enter text..."/></Field>
              <button className="btn btn-primary btn-sm" onClick={handleTranslate} disabled={transLoading} style={{ width:'100%', justifyContent:'center', marginBottom:9 }}>
                {transLoading?'Translating...':'🌐 Translate'}
              </button>
              {transResult&&<div style={{ background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:8, padding:'10px', fontSize:13, lineHeight:1.7, fontFamily:'"Noto Sans Devanagari",sans-serif' }}>{transResult}</div>}
              <p style={{ fontSize:10, color:'#94A3B8', marginTop:6 }}>MyMemory Free API</p>
            </div>
          </div>
        </div>
      </div>
      <Modal open={pwModal} onClose={()=>setPwModal(false)} title="Change Password" size="sm"
        footer={<><button className="btn btn-ghost btn-sm" onClick={()=>setPwModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={handlePw}>Change</button></>}>
        <Field label="Current Password">
          <div style={{ position:'relative' }}>
            <input type={showPw.c?'text':'password'} value={pwForm.current} onChange={e=>setPwForm(f=>({...f,current:e.target.value}))} className="input" style={{ paddingRight:36 }}/>
            <button type="button" onClick={()=>setShowPw(s=>({...s,c:!s.c}))} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94A3B8' }}>{showPw.c?<EyeOff size={13}/>:<Eye size={13}/>}</button>
          </div>
        </Field>
        <Field label="New Password">
          <div style={{ position:'relative' }}>
            <input type={showPw.n?'text':'password'} value={pwForm.next} onChange={e=>setPwForm(f=>({...f,next:e.target.value}))} className="input" style={{ paddingRight:36 }}/>
            <button type="button" onClick={()=>setShowPw(s=>({...s,n:!s.n}))} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94A3B8' }}>{showPw.n?<EyeOff size={13}/>:<Eye size={13}/>}</button>
          </div>
        </Field>
        <Field label="Confirm"><input type="password" value={pwForm.confirm} onChange={e=>setPwForm(f=>({...f,confirm:e.target.value}))} className="input"/></Field>
      </Modal>
    </div>
  )
}
