import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { CaptchaField, toast } from '../../components/shared/UI'

function Shell({ children }) {
  const { appName, appNameNe, logoUrl, flagUrl } = useStore()
  return (
    <div className="auth-shell">
      <div style={{ position:'absolute', inset:0, overflow:'hidden', pointerEvents:'none' }}>
        {[260,460,660].map((s,i)=><div key={i} style={{ position:'absolute', width:s, height:s, border:'1px solid rgba(255,255,255,0.05)', borderRadius:'50%', top:'50%', left:'50%', transform:'translate(-50%,-50%)' }}/>)}
      </div>
      <motion.div initial={{ opacity:0, y:20 }} animate={{ opacity:1, y:0 }} style={{ width:'100%', maxWidth:440, position:'relative' }}>
        {/* Flag · Logo · Flag */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:14, marginBottom:14 }}>
          {flagUrl
            ? <img src={flagUrl} alt="" style={{ height:42, objectFit:'contain', borderRadius:4 }}/>
            : <div style={{ width:42, height:42, borderRadius:8, background:'rgba(255,255,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>🇳🇵</div>
          }
          <div style={{ textAlign:'center' }}>
            {logoUrl
              ? <img src={logoUrl} alt="logo" style={{ height:48, objectFit:'contain', marginBottom:4 }}/>
              : <div style={{ width:48, height:48, borderRadius:12, background:'rgba(255,255,255,0.18)', margin:'0 auto 5px', display:'flex', alignItems:'center', justifyContent:'center', fontSize:24 }}>🏛️</div>
            }
            <p style={{ color:'white', fontFamily:'"Playfair Display",serif', fontWeight:700, fontSize:16, lineHeight:1.2, fontFamily:'"Noto Sans Devanagari",sans-serif' }}>{appNameNe}</p>
            <p style={{ color:'rgba(255,255,255,0.55)', fontSize:11 }}>{appName}</p>
          </div>
          {flagUrl
            ? <img src={flagUrl} alt="" style={{ height:42, objectFit:'contain', borderRadius:4 }}/>
            : <div style={{ width:42, height:42, borderRadius:8, background:'rgba(255,255,255,0.12)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }}>🇳🇵</div>
          }
        </div>
        <div className="auth-card">{children}</div>
      </motion.div>
    </div>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const { login } = useStore()
  const [form, setForm] = useState({ credential:'', password:'' })
  const [showPw, setShowPw] = useState(false)
  const [loading, setLoading] = useState(false)
  const [captchaOk, setCaptchaOk] = useState(false)
  const [err, setErr] = useState('')
  const s = k => v => setForm(f => ({ ...f, [k]:v }))

  const submit = async e => {
    e.preventDefault()
    if (!captchaOk) { setErr('Please complete captcha'); return }
    setLoading(true); setErr('')
    await new Promise(r => setTimeout(r, 500))
    const res = login(form.credential, form.password)
    if (res.ok) { toast.success(`Welcome, ${res.user.name}!`); navigate(res.user.role==='user'?'/user/dashboard':'/admin/dashboard') }
    else setErr(res.msg)
    setLoading(false)
  }

  return (
    <Shell>
      <h3 style={{ fontFamily:'"Playfair Display",serif', fontSize:21, fontWeight:700, color:'#135EBD', textAlign:'center', marginBottom:4 }}>Sign In</h3>
      <p style={{ textAlign:'center', color:'#64748B', fontSize:12, marginBottom:18 }}>Access the government records portal</p>
      {err && <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:8, padding:'8px 12px', marginBottom:12, color:'#DC2626', fontSize:12 }}>⚠️ {err}</div>}
      <form onSubmit={submit}>
        <div style={{ marginBottom:11 }}>
          <label className="label">Username or Email</label>
          <input value={form.credential} onChange={e=>s('credential')(e.target.value)} className="input" placeholder="admin@gov.np" required/>
        </div>
        <div style={{ marginBottom:6 }}>
          <label className="label">Password</label>
          <div style={{ position:'relative' }}>
            <input type={showPw?'text':'password'} value={form.password} onChange={e=>s('password')(e.target.value)} className="input" style={{ paddingRight:36 }} placeholder="••••••••" required/>
            <button type="button" onClick={()=>setShowPw(!showPw)} style={{ position:'absolute', right:10, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer', color:'#94A3B8' }}>
              {showPw?<EyeOff size={14}/>:<Eye size={14}/>}
            </button>
          </div>
        </div>
        <div style={{ textAlign:'right', marginBottom:12 }}>
          <Link to="/forgot-password" style={{ color:'#0099DA', fontSize:12, fontWeight:600, textDecoration:'none' }}>Forgot password?</Link>
        </div>
        <CaptchaField onValid={setCaptchaOk}/>
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'10px', fontSize:14, marginTop:5 }}>
          {loading ? <span style={{ width:14, height:14, border:'2px solid rgba(255,255,255,0.3)', borderTop:'2px solid white', borderRadius:'50%', display:'inline-block', animation:'spin 0.8s linear infinite' }}/> : 'Sign In →'}
        </button>
      </form>
      <div style={{ display:'flex', alignItems:'center', gap:8, margin:'14px 0' }}>
        <div style={{ flex:1, height:1, background:'#E2E8F0' }}/><span style={{ color:'#94A3B8', fontSize:11 }}>or</span><div style={{ flex:1, height:1, background:'#E2E8F0' }}/>
      </div>
      <button onClick={()=>toast.info('Google OAuth — connect backend')}
        style={{ width:'100%', padding:'9px', border:'1.5px solid #E2E8F0', borderRadius:8, background:'white', cursor:'pointer', fontWeight:600, fontSize:13, display:'flex', alignItems:'center', justifyContent:'center', gap:9 }}>
        <svg viewBox="0 0 48 48" width="16" height="16"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>
        Continue with Google
      </button>
      <p style={{ textAlign:'center', fontSize:12, color:'#64748B', marginTop:14 }}>
        No account? <Link to="/register" style={{ color:'#0099DA', fontWeight:600, textDecoration:'none' }}>Request Access</Link>
      </p>
      <p style={{ textAlign:'center', fontSize:10, color:'#CBD5E1', marginTop:5 }}>Demo: admin@gov.np / Admin@123</p>
    </Shell>
  )
}

export function RegisterPage() {
  const navigate = useNavigate()
  const { register } = useStore()
  const [form, setForm] = useState({ name:'', username:'', email:'', phone:'', department:'', password:'', confirm:'' })
  const [captchaOk, setCaptchaOk] = useState(false)
  const [loading, setLoading] = useState(false)
  const [err, setErr] = useState('')
  const s = k => v => setForm(f => ({ ...f, [k]:v }))
  const submit = async e => {
    e.preventDefault()
    if (!captchaOk) { setErr('Complete captcha'); return }
    if (form.password !== form.confirm) { setErr('Passwords do not match'); return }
    if (form.password.length < 6) { setErr('Password min 6 chars'); return }
    setLoading(true); setErr('')
    await new Promise(r => setTimeout(r, 600))
    const res = register(form)
    if (res.ok) { toast.success('Registration submitted!'); navigate('/login') }
    else setErr(res.msg)
    setLoading(false)
  }
  return (
    <Shell>
      <h3 style={{ fontFamily:'"Playfair Display",serif', fontSize:21, fontWeight:700, color:'#135EBD', textAlign:'center', marginBottom:4 }}>Request Access</h3>
      <p style={{ textAlign:'center', color:'#64748B', fontSize:12, marginBottom:14 }}>Register for the government records portal</p>
      {err && <div style={{ background:'#FEF2F2', border:'1px solid #FECACA', borderRadius:8, padding:'8px 12px', marginBottom:10, color:'#DC2626', fontSize:12 }}>⚠️ {err}</div>}
      <form onSubmit={submit}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:9 }}>
          <div><label className="label">Full Name *</label><input value={form.name} onChange={e=>s('name')(e.target.value)} className="input" required/></div>
          <div><label className="label">Username *</label><input value={form.username} onChange={e=>s('username')(e.target.value)} className="input" required/></div>
        </div>
        <div style={{ marginBottom:9 }}><label className="label">Email *</label><input type="email" value={form.email} onChange={e=>s('email')(e.target.value)} className="input" required/></div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:9 }}>
          <div><label className="label">Phone</label><input value={form.phone} onChange={e=>s('phone')(e.target.value)} className="input" placeholder="98XXXXXXXX"/></div>
          <div><label className="label">Department</label><input value={form.department} onChange={e=>s('department')(e.target.value)} className="input"/></div>
        </div>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:9, marginBottom:9 }}>
          <div><label className="label">Password *</label><input type="password" value={form.password} onChange={e=>s('password')(e.target.value)} className="input" required/></div>
          <div><label className="label">Confirm *</label><input type="password" value={form.confirm} onChange={e=>s('confirm')(e.target.value)} className="input" required/></div>
        </div>
        <CaptchaField onValid={setCaptchaOk}/>
        <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'10px', marginTop:4 }}>
          {loading?'Submitting...':'Submit →'}
        </button>
      </form>
      <p style={{ textAlign:'center', fontSize:12, color:'#64748B', marginTop:12 }}>
        <Link to="/login" style={{ color:'#0099DA', fontWeight:600, textDecoration:'none' }}>← Back to Sign In</Link>
      </p>
    </Shell>
  )
}

export function ForgotPasswordPage() {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const submit = async e => {
    e.preventDefault(); setLoading(true)
    await new Promise(r => setTimeout(r, 900))
    setLoading(false); setStep(2); toast.info(`Reset link sent to ${email}`)
  }
  return (
    <Shell>
      <h3 style={{ fontFamily:'"Playfair Display",serif', fontSize:21, fontWeight:700, color:'#135EBD', textAlign:'center', marginBottom:4 }}>{step===1?'Forgot Password':'Check Email'}</h3>
      {step===1 ? (
        <>
          <p style={{ textAlign:'center', color:'#64748B', fontSize:12, marginBottom:16 }}>Enter your email to receive a reset link</p>
          <form onSubmit={submit}>
            <label className="label">Email</label>
            <div style={{ position:'relative', marginBottom:14 }}>
              <Mail size={13} style={{ position:'absolute', left:10, top:'50%', transform:'translateY(-50%)', color:'#94A3B8' }}/>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} className="input" style={{ paddingLeft:30 }} required/>
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ width:'100%', justifyContent:'center', padding:'10px' }}>
              {loading?'Sending...':'Send Reset Link'}
            </button>
          </form>
        </>
      ) : (
        <div style={{ textAlign:'center', padding:'14px 0' }}>
          <div style={{ fontSize:48, marginBottom:12 }}>📧</div>
          <p style={{ fontWeight:600, color:'#135EBD', marginBottom:6 }}>Reset link sent!</p>
          <p style={{ color:'#64748B', fontSize:12, marginBottom:16 }}>Check <strong>{email}</strong></p>
          <button className="btn btn-outline btn-sm" onClick={()=>setStep(1)}>Try another email</button>
        </div>
      )}
      <p style={{ textAlign:'center', fontSize:12, color:'#64748B', marginTop:14 }}>
        <Link to="/login" style={{ color:'#0099DA', fontWeight:600, textDecoration:'none' }}>← Back to Sign In</Link>
      </p>
    </Shell>
  )
}
