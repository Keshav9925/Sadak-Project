import { useState } from 'react'
import { motion } from 'framer-motion'
import { Plus, Trash2, Edit, Eye, EyeOff, Save, ToggleLeft, ToggleRight, GripVertical, UserPlus } from 'lucide-react'
import { useStore, GOV_ICONS } from '../../store/useStore'
import { Modal, ConfirmModal, PageHeader, UploadZone, Field, toast, IconPicker, LucideIcon, StatCard } from '../../components/shared/UI'
import { ChartRangeControls } from '../../components/charts/Charts'
import { fileToBase64 } from '../../utils/helpers'

// ── DASHBOARD ─────────────────────────────────────────────────────────────────
export function AdminDashboard() {
  const { tableData, users, lang } = useStore()
  const dartaCount   = (tableData['t_darta']||[]).length
  const chithiCount  = (tableData['t_chithi']||[]).length
  const chalaniCount = (tableData['t_chalani']||[]).length
  const stats = [
    { label:lang==='ne'?'दर्ता':'Darta Records',       value:dartaCount,   sub:'Total entries', icon:'📋', color:'#0099DA' },
    { label:lang==='ne'?'चिठी पर्जी':'Chithi Parji',  value:chithiCount,  sub:'Letter receipts', icon:'📨', color:'#135EBD' },
    { label:lang==='ne'?'चलानी किताब':'Chalani Kitab', value:chalaniCount, sub:'Dispatches', icon:'📖', color:'#00B5E2' },
    { label:lang==='ne'?'प्रयोगकर्ता':'Users', value:users.filter(u=>u.status==='active').length, sub:`${users.filter(u=>u.status==='pending').length} pending`, icon:'👥', color:'#0A3D7A' },
  ]
  return (
    <div>
      <PageHeader title={lang==='ne'?<span className="nep">ड्यासबोर्ड</span>:'Dashboard'} subtitle="GovSadak · Records Management System"
        actions={<button className="btn btn-ghost btn-sm" onClick={()=>window.print()}>🖨 Print</button>}/>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(175px,1fr))', gap:13, marginBottom:20 }}>
        {stats.map((s,i)=><motion.div key={s.label} initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:i*0.07}}><StatCard {...s}/></motion.div>)}
      </div>
      <ChartRangeControls lang={lang}/>
      {/* Pending approvals */}
      {users.filter(u=>u.status==='pending').length>0&&(
        <div className="card" style={{ marginTop:18 }}>
          <div className="card-header" style={{ background:'linear-gradient(135deg,#F59E0B,#D97706)' }}>⏳ Pending Approvals ({users.filter(u=>u.status==='pending').length})</div>
          <table className="gov-table">
            <thead><tr>{['Name','Email','Dept','Date','Action'].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {users.filter(u=>u.status==='pending').map(u=>(
                <tr key={u.id}>
                  <td style={{ fontWeight:600 }}>{u.name}</td>
                  <td style={{ fontSize:12 }}>{u.email}</td>
                  <td>{u.department||'—'}</td>
                  <td style={{ fontSize:11, color:'#94A3B8' }}>{u.createdAt?.split('T')[0]}</td>
                  <td><button className="btn btn-primary btn-sm" onClick={()=>useStore.getState().confirmUser(u.id)}>✓ Approve</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}

// ── ANALYTICS ─────────────────────────────────────────────────────────────────
export function AdminAnalytics() {
  const { lang } = useStore()
  return (
    <div>
      <PageHeader title={lang==='ne'?<span className="nep">विश्लेषण</span>:'Analytics'} subtitle="Data charts with range selection"/>
      <ChartRangeControls lang={lang}/>
    </div>
  )
}

// ── SETTINGS ──────────────────────────────────────────────────────────────────
export function SettingsPage() {
  const { appName, appNameNe, logoUrl, flagUrl, maintenanceMode, show404, darkMode, updateConfig, toggleDark } = useStore()
  const [form, setForm] = useState({ appName, appNameNe })
  const set = k => v => setForm(f => ({ ...f, [k]:v }))
  const hLogo = async f => { const b=await fileToBase64(f); updateConfig({logoUrl:b}); toast.success('Logo updated!') }
  const hFlag = async f => { const b=await fileToBase64(f); updateConfig({flagUrl:b}); toast.success('Flag updated!') }
  return (
    <div>
      <PageHeader title="Settings" subtitle="Branding & system configuration"/>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:18 }}>
        <div className="card">
          <div className="card-header">🎨 Branding</div>
          <div style={{ padding:18 }}>
            <Field label="App Name"><input value={form.appName} onChange={e=>set('appName')(e.target.value)} className="input"/></Field>
            <Field label="नेपाली नाम" ne><input value={form.appNameNe} onChange={e=>set('appNameNe')(e.target.value)} className="input nep"/></Field>
            <button className="btn btn-primary btn-sm" onClick={()=>{updateConfig(form);toast.success('Saved!')}}><Save size={13}/> Save</button>
          </div>
        </div>
        <div className="card">
          <div className="card-header">🖼️ Logo & Flag</div>
          <div style={{ padding:18 }}>
            <p style={{ fontSize:12, fontWeight:600, marginBottom:7 }}>Logo (sidebar + login)</p>
            <UploadZone onUpload={hLogo} accept="image/*" label="Upload Logo" preview={logoUrl}/>
            {logoUrl&&<button className="btn btn-ghost btn-sm" style={{ marginTop:5 }} onClick={()=>{updateConfig({logoUrl:null});toast.info('Removed')}}>Remove</button>}
            <div style={{ marginTop:13 }}>
              <p style={{ fontSize:12, fontWeight:600, marginBottom:7 }}>Flag (login page, left + right)</p>
              <UploadZone onUpload={hFlag} accept="image/*,.gif" label="Upload Flag" preview={flagUrl}/>
              {flagUrl&&<button className="btn btn-ghost btn-sm" style={{ marginTop:5 }} onClick={()=>{updateConfig({flagUrl:null});toast.info('Removed')}}>Remove</button>}
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">⚙️ System</div>
          <div style={{ padding:18 }}>
            {[
              {l:'Maintenance Mode',s:'Users see maintenance page',v:maintenanceMode,fn:()=>updateConfig({maintenanceMode:!maintenanceMode}),warn:true},
              {l:'Show 404 Page',s:'Trigger 404 for all',v:show404,fn:()=>updateConfig({show404:!show404}),warn:true},
              {l:'Dark Mode',s:'System-wide dark theme',v:darkMode,fn:toggleDark},
            ].map(item=>(
              <div key={item.l} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'9px 11px', background:item.warn&&item.v?'#FEF2F2':'#F8FAFC', borderRadius:9, border:`1px solid ${item.warn&&item.v?'#FECACA':'#E2E8F0'}`, marginBottom:9 }}>
                <div><p style={{ fontWeight:600, fontSize:13, color:item.warn&&item.v?'#DC2626':'#1A202C' }}>{item.l}</p><p style={{ fontSize:11, color:'#94A3B8' }}>{item.s}</p></div>
                <button onClick={item.fn} style={{ background:'none', border:'none', cursor:'pointer', color:item.v?'#10B981':'#94A3B8' }}>{item.v?<ToggleRight size={32}/>:<ToggleLeft size={32}/>}</button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

// ── USERS ─────────────────────────────────────────────────────────────────────
export function UsersPage() {
  const { users, confirmUser, deleteUser, addAdmin, updateUser } = useStore()
  const [search, setSearch] = useState('')
  const [adminModal, setAdminModal] = useState(false)
  const [confirmDel, setConfirmDel] = useState(null)
  const [form, setForm] = useState({ name:'', username:'', email:'', password:'', department:'' })
  const set = k => v => setForm(f => ({ ...f, [k]:v }))
  const filtered = users.filter(u => u.name?.toLowerCase().includes(search.toLowerCase()) || u.email?.toLowerCase().includes(search.toLowerCase()))
  const handleAdd = () => {
    if(!form.name||!form.email||!form.password){toast.error('Fill all fields');return}
    addAdmin(form);toast.success('Admin created!');setAdminModal(false)
    setForm({name:'',username:'',email:'',password:'',department:''})
  }
  const SC={active:'badge-green',pending:'badge-yellow',suspended:'badge-red',admin:'badge-dark',superadmin:'badge-dark',user:'badge-blue'}
  return (
    <div>
      <PageHeader title="User Management" subtitle={`${users.filter(u=>u.status==='active').length} active · ${users.filter(u=>u.status==='pending').length} pending`}
        actions={<button className="btn btn-primary btn-sm" onClick={()=>setAdminModal(true)}><UserPlus size={13}/> Add Admin</button>}/>
      {users.filter(u=>u.status==='pending').length>0&&<div style={{ background:'#FFFBEB', border:'1.5px solid #FDE68A', borderRadius:9, padding:'9px 13px', marginBottom:13, fontSize:12, color:'#92400E', fontWeight:600 }}>⚠️ {users.filter(u=>u.status==='pending').length} pending approval(s)</div>}
      <div className="card">
        <div style={{ padding:'11px 13px', borderBottom:'1px solid #E2E8F0' }}>
          <div style={{ position:'relative', maxWidth:260 }}>
            <span style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'#94A3B8', fontSize:13 }}>🔍</span>
            <input value={search} onChange={e=>setSearch(e.target.value)} className="input" style={{ paddingLeft:28 }} placeholder="Search..."/>
          </div>
        </div>
        <div style={{ overflowX:'auto' }}>
          <table className="gov-table">
            <thead><tr>{['Name','Email','Role','Dept','Status','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
            <tbody>
              {filtered.map(u=>(
                <tr key={u.id}>
                  <td><div style={{ display:'flex', alignItems:'center', gap:8 }}>
                    <div style={{ width:28, height:28, borderRadius:'50%', background:'linear-gradient(135deg,#0099DA,#135EBD)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:12, flexShrink:0, overflow:'hidden' }}>
                      {u.avatar?<img src={u.avatar} style={{ width:28, height:28, borderRadius:'50%', objectFit:'cover' }} alt=""/>:u.name?.charAt(0)}
                    </div>
                    <div><p style={{ fontWeight:600, fontSize:12 }}>{u.name}</p><p style={{ fontSize:10, color:'#94A3B8' }}>@{u.username}</p></div>
                  </div></td>
                  <td style={{ fontSize:12, color:'#64748B' }}>{u.email}</td>
                  <td><span className={`badge ${SC[u.role]||'badge-gray'}`}>{u.role}</span></td>
                  <td style={{ fontSize:12 }}>{u.department||'—'}</td>
                  <td><span className={`badge ${SC[u.status]||'badge-gray'}`}>{u.status}</span></td>
                  <td><div style={{ display:'flex', gap:4 }}>
                    {u.status==='pending'&&<button className="btn btn-primary btn-sm" onClick={()=>{confirmUser(u.id);toast.success('Approved')}}>✓</button>}
                    {u.status==='active'&&u.role!=='superadmin'&&<button className="btn btn-ghost btn-sm" onClick={()=>{updateUser(u.id,{status:'suspended'});toast.warning('Suspended')}}>🚫</button>}
                    {u.status==='suspended'&&<button className="btn btn-ghost btn-sm" onClick={()=>{updateUser(u.id,{status:'active'});toast.success('Activated')}}>✓</button>}
                    {u.role!=='superadmin'&&<button className="btn-icon" style={{ background:'#FEF2F2', color:'#EF4444', borderColor:'#FECACA' }} onClick={()=>setConfirmDel(u.id)}><Trash2 size={12}/></button>}
                  </div></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <Modal open={adminModal} onClose={()=>setAdminModal(false)} title="Create Admin"
        footer={<><button className="btn btn-ghost btn-sm" onClick={()=>setAdminModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={handleAdd}>Create</button></>}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11 }}>
          <Field label="Name *"><input value={form.name} onChange={e=>set('name')(e.target.value)} className="input"/></Field>
          <Field label="Username"><input value={form.username} onChange={e=>set('username')(e.target.value)} className="input"/></Field>
        </div>
        <Field label="Email *"><input type="email" value={form.email} onChange={e=>set('email')(e.target.value)} className="input"/></Field>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11 }}>
          <Field label="Password *"><input type="password" value={form.password} onChange={e=>set('password')(e.target.value)} className="input"/></Field>
          <Field label="Department"><input value={form.department} onChange={e=>set('department')(e.target.value)} className="input"/></Field>
        </div>
      </Modal>
      <ConfirmModal open={!!confirmDel} onClose={()=>setConfirmDel(null)} onConfirm={()=>{deleteUser(confirmDel);toast.success('Deleted')}} title="Delete User"/>
    </div>
  )
}

// ── TABLES MANAGER ────────────────────────────────────────────────────────────
const PRESET_FIELDS = {
  darta:['sn','date_ad','date_bs','time','pmes_no','project_reg_no','building_reg_no','branch_chalani_no','applicant','subject','remarks'],
  chithi:['sn','date_ad','date_bs','time','chalani_no','letter_no','letter_date_ad','letter_date_bs'],
  chalani:['sn','date_ad','date_bs','time','subject','officer_name','signature','remarks'],
}

export function TablesPage() {
  const { tables, addTable, updateTable, deleteTable, sections } = useStore()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name:'', nameNe:'', icon:'FileText', visible:true, section:'', fields:[], fieldLabels:{} })
  const [confirmId, setConfirmId] = useState(null)
  const [newField, setNewField] = useState('')
  const set = k => v => setForm(f => ({ ...f, [k]:v }))

  const toggleField = f => {
    const has = (form.fields||[]).includes(f)
    const next = has ? form.fields.filter(x=>x!==f) : [...form.fields, f]
    const labels = { ...form.fieldLabels }
    if (has) delete labels[f]
    else labels[f] = f.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase())
    setForm(fv=>({...fv, fields:next, fieldLabels:labels}))
  }
  const addCustomField = () => {
    if(!newField.trim()) return
    const key = newField.trim().toLowerCase().replace(/\s+/g,'_')
    if(form.fields.includes(key)) return
    setForm(fv=>({...fv, fields:[...fv.fields,key], fieldLabels:{...fv.fieldLabels,[key]:newField.trim()}}))
    setNewField('')
  }
  const loadPreset = preset => {
    const f = PRESET_FIELDS[preset]||[]
    const labels = {}
    f.forEach(k=>{ labels[k]=k.replace(/_/g,' ').replace(/\b\w/g,c=>c.toUpperCase()) })
    setForm(fv=>({...fv, fields:f, fieldLabels:labels}))
    toast.info(`Loaded ${preset} preset fields`)
  }
  const save = () => {
    if(!form.name){toast.error('Name required');return}
    if(editing){updateTable(editing,form);toast.success('Updated')}
    else{addTable(form);toast.success('Table created!')}
    setModal(false)
  }
  const openAdd = () => { setEditing(null); setForm({name:'',nameNe:'',icon:'FileText',visible:true,section:'',fields:['sn','date_ad','date_bs','time'],fieldLabels:{sn:'S.N.',date_ad:'Date (AD)',date_bs:'Date (BS)',time:'Time'}}); setModal(true) }

  return (
    <div>
      <PageHeader title="Tables Manager" subtitle="Configure data tables and fields"
        actions={<button className="btn btn-primary btn-sm" onClick={openAdd}><Plus size={13}/> New Table</button>}/>
      <div className="card">
        <table className="gov-table">
          <thead><tr>{['Name','Nepali','Section','Fields','Visible','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {tables.map(t=>(
              <tr key={t.id}>
                <td style={{ fontWeight:600 }}><div style={{ display:'flex', alignItems:'center', gap:6 }}><LucideIcon name={t.icon} size={14} color="#0099DA"/>{t.name}</div></td>
                <td className="nep">{t.nameNe}</td>
                <td><span className="badge badge-blue">{sections.find(s=>s.id===t.section)?.label||'—'}</span></td>
                <td style={{ fontSize:11, color:'#64748B', maxWidth:180, overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{(t.fields||[]).join(', ')}</td>
                <td><button onClick={()=>{updateTable(t.id,{visible:!t.visible});toast.info(t.visible?'Hidden':'Shown')}} style={{ background:'none', border:'none', cursor:'pointer', color:t.visible?'#10B981':'#94A3B8' }}>{t.visible?<Eye size={15}/>:<EyeOff size={15}/>}</button></td>
                <td><div style={{ display:'flex', gap:4 }}>
                  <button className="btn-icon" onClick={()=>{setEditing(t.id);setForm({...t,fields:[...(t.fields||[])],fieldLabels:{...(t.fieldLabels||{})}});setModal(true)}}><Edit size={12}/></button>
                  <button className="btn-icon" style={{ background:'#FEF2F2', color:'#EF4444', borderColor:'#FECACA' }} onClick={()=>setConfirmId(t.id)}><Trash2 size={12}/></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modal} onClose={()=>setModal(false)} title={editing?'Edit Table':'Create Table'} size="lg"
        footer={<><button className="btn btn-ghost btn-sm" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={save}><Save size={13}/> Save</button></>}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11, marginBottom:4 }}>
          <Field label="Name *"><input value={form.name} onChange={e=>set('name')(e.target.value)} className="input" placeholder="Darta"/></Field>
          <Field label="Nepali Name" ne><input value={form.nameNe} onChange={e=>set('nameNe')(e.target.value)} className="input nep" placeholder="दर्ता"/></Field>
          <Field label="Icon"><IconPicker value={form.icon} onChange={v=>set('icon')(v)}/></Field>
          <Field label="Section">
            <select value={form.section} onChange={e=>set('section')(e.target.value)} className="input">
              <option value="">— None —</option>
              {useStore.getState().sections.map(s=><option key={s.id} value={s.id}>{s.label}</option>)}
            </select>
          </Field>
        </div>
        <Field label="Quick Presets">
          <div style={{ display:'flex', gap:7 }}>
            {['darta','chithi','chalani'].map(p=><button key={p} type="button" className="btn btn-ghost btn-sm" onClick={()=>loadPreset(p)}>{p}</button>)}
          </div>
        </Field>
        <Field label="Fields (toggle)">
          <div style={{ display:'flex', flexWrap:'wrap', gap:5, marginBottom:8 }}>
            {['sn','date_ad','date_bs','time','pmes_no','project_reg_no','building_reg_no','branch_chalani_no','applicant','subject','remarks','chalani_no','letter_no','letter_date_ad','letter_date_bs','officer_name','signature','addedBy'].map(f=>(
              <button key={f} type="button" onClick={()=>toggleField(f)}
                style={{ padding:'3px 9px', border:`1.5px solid ${(form.fields||[]).includes(f)?'#0099DA':'#E2E8F0'}`, borderRadius:20, cursor:'pointer', fontSize:11, fontWeight:600, color:(form.fields||[]).includes(f)?'#0099DA':'#64748B', background:(form.fields||[]).includes(f)?'#E8F5FF':'white', transition:'all 0.12s' }}>
                {f}
              </button>
            ))}
          </div>
          <div style={{ display:'flex', gap:7 }}>
            <input value={newField} onChange={e=>setNewField(e.target.value)} className="input" placeholder="Custom field..." style={{ flex:1 }} onKeyDown={e=>e.key==='Enter'&&addCustomField()}/>
            <button className="btn btn-outline btn-sm" onClick={addCustomField}><Plus size={12}/> Add</button>
          </div>
          <p style={{ fontSize:10, color:'#94A3B8', marginTop:4 }}>Selected: {(form.fields||[]).join(', ')}</p>
        </Field>
        {(form.fields||[]).length>0&&(
          <Field label="Customize Labels">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:7 }}>
              {(form.fields||[]).map(f=>(
                <div key={f} style={{ display:'flex', alignItems:'center', gap:5 }}>
                  <span style={{ fontSize:10, color:'#94A3B8', width:80, flexShrink:0, overflow:'hidden', textOverflow:'ellipsis' }}>{f}:</span>
                  <input value={form.fieldLabels?.[f]||''} onChange={e=>setForm(fv=>({...fv,fieldLabels:{...fv.fieldLabels,[f]:e.target.value}}))} className="input nep" placeholder={f} style={{ fontSize:11 }}/>
                </div>
              ))}
            </div>
          </Field>
        )}
      </Modal>
      <ConfirmModal open={!!confirmId} onClose={()=>setConfirmId(null)} onConfirm={()=>{deleteTable(confirmId);toast.success('Deleted')}} title="Delete Table" message="All data will be lost."/>
    </div>
  )
}

// ── SECTIONS ──────────────────────────────────────────────────────────────────
export function SectionsPage() {
  const { sections, addSection, updateSection, deleteSection, toggleSection, reorderSections } = useStore()
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ label:'', labelNe:'', icon:'Folder', visible:true })
  const [confirmId, setConfirmId] = useState(null)
  const [dragIdx, setDragIdx] = useState(null)
  const set = k => v => setForm(f => ({ ...f, [k]:v }))
  const sorted = [...sections].sort((a,b)=>(a.order||0)-(b.order||0))
  const save = () => {
    if(!form.label){toast.error('Label required');return}
    if(editing){updateSection(editing,form);toast.success('Updated')}
    else{addSection(form);toast.success('Added!')}
    setModal(false)
  }
  const handleDrop = ti => {
    if(dragIdx===null||dragIdx===ti) return
    const r=[...sorted]; const [m]=r.splice(dragIdx,1); r.splice(ti,0,m)
    reorderSections(r.map((s,i)=>({...s,order:i+1}))); setDragIdx(null)
  }
  return (
    <div>
      <PageHeader title="Sidebar Sections" subtitle="Drag to reorder · click eye to toggle"
        actions={<button className="btn btn-primary btn-sm" onClick={()=>{setEditing(null);setForm({label:'',labelNe:'',icon:'Folder',visible:true});setModal(true)}}><Plus size={13}/> Add</button>}/>
      <div className="card">
        <table className="gov-table">
          <thead><tr>{['⠿','Icon','Label','नेपाली','Visible','Actions'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {sorted.map((s,i)=>(
              <tr key={s.id} draggable onDragStart={()=>setDragIdx(i)} onDragOver={e=>e.preventDefault()} onDrop={()=>handleDrop(i)} style={{ opacity:dragIdx===i?0.4:1, cursor:'grab' }}>
                <td><GripVertical size={14} color="#CBD5E1"/></td>
                <td><LucideIcon name={s.icon} size={15} color="#0099DA"/></td>
                <td style={{ fontWeight:600 }}>{s.label}</td>
                <td className="nep">{s.labelNe}</td>
                <td><button onClick={()=>{toggleSection(s.id);toast.info(s.visible?'Hidden':'Shown')}} style={{ background:'none', border:'none', cursor:'pointer', color:s.visible?'#10B981':'#94A3B8' }}>{s.visible?<Eye size={15}/>:<EyeOff size={15}/>}</button></td>
                <td><div style={{ display:'flex', gap:4 }}>
                  <button className="btn-icon" onClick={()=>{setEditing(s.id);setForm({...s});setModal(true)}}><Edit size={12}/></button>
                  <button className="btn-icon" style={{ background:'#FEF2F2', color:'#EF4444', borderColor:'#FECACA' }} onClick={()=>setConfirmId(s.id)}><Trash2 size={12}/></button>
                </div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Modal open={modal} onClose={()=>setModal(false)} title={editing?'Edit Section':'Add Section'}
        footer={<><button className="btn btn-ghost btn-sm" onClick={()=>setModal(false)}>Cancel</button><button className="btn btn-primary btn-sm" onClick={save}><Save size={13}/> Save</button></>}>
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:11 }}>
          <Field label="Label *"><input value={form.label} onChange={e=>set('label')(e.target.value)} className="input" placeholder="Darta"/></Field>
          <Field label="नेपाली" ne><input value={form.labelNe} onChange={e=>set('labelNe')(e.target.value)} className="input nep" placeholder="दर्ता"/></Field>
        </div>
        <Field label="Icon"><IconPicker value={form.icon} onChange={v=>set('icon')(v)}/></Field>
      </Modal>
      <ConfirmModal open={!!confirmId} onClose={()=>setConfirmId(null)} onConfirm={()=>{deleteSection(confirmId);toast.success('Deleted')}} title="Delete Section"/>
    </div>
  )
}
