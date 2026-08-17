import { useState, useEffect } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Menu, Bell, Moon, Sun } from 'lucide-react'
import { useStore } from '../../store/useStore'
import { ClockWidget, WeatherWidget, LangToggle, DateModeToggle, toast, UserDropdown, LucideIcon } from './UI'

export function Sidebar({ role='admin' }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { sections, tables, lang, currentUser, appName, appNameNe, logoUrl, logout } = useStore()
  const [collapsed, setCollapsed] = useState(false)
  const [expanded, setExpanded] = useState({ main:true, data:true, manage:true })

  const adminNav = [
    { group:'main', items:[
      { to:'/admin/dashboard', label:'Dashboard',  labelNe:'ड्यासबोर्ड', icon:'LayoutDashboard' },
      { to:'/admin/analytics', label:'Analytics',  labelNe:'विश्लेषण',    icon:'BarChart2' },
    ]},
    { group:'data', label:'Records', labelNe:'अभिलेख',
      items: sections.filter(s=>s.visible).sort((a,b)=>(a.order||0)-(b.order||0)).map(s => {
        const tbls = tables.filter(t=>t.section===s.id&&t.visible)
        const dest = tbls.length===1 ? `/admin/table/${tbls[0].id}` : `/admin/section/${s.id}`
        return { to:dest, label:s.label, labelNe:s.labelNe, icon:s.icon||'FileText' }
      })
    },
    { group:'manage', label:'Manage', labelNe:'व्यवस्थापन', items:[
      { to:'/admin/users',    label:'Users',    labelNe:'प्रयोगकर्ता', icon:'Users' },
      { to:'/admin/tables',   label:'Tables',   labelNe:'तालिका',       icon:'Table' },
      { to:'/admin/sections', label:'Sections', labelNe:'सेक्सन',       icon:'Layers' },
      { to:'/admin/settings', label:'Settings', labelNe:'सेटिङ',        icon:'Settings' },
    ]}
  ]
  const userNav = [
    { group:'main', items:[
      { to:'/user/dashboard', label:'Dashboard', labelNe:'ड्यासबोर्ड', icon:'LayoutDashboard' },
      { to:'/user/analytics', label:'My Charts',  labelNe:'मेरो चार्ट', icon:'BarChart2' },
    ]},
    { group:'data', label:'Tables', labelNe:'तालिका',
      items: tables.filter(t=>t.visible).map(t=>({ to:`/user/table/${t.id}`, label:t.name, labelNe:t.nameNe, icon:t.icon||'FileText' }))
    },
    { group:'account', label:'Account', labelNe:'खाता', items:[
      { to:'/user/profile', label:'Profile', labelNe:'प्रोफाइल', icon:'UserCheck' },
    ]}
  ]

  const nav = role==='user' ? userNav : adminNav
  const isActive = to => location.pathname===to || (location.pathname.startsWith(to+'/') && to!=='/')

  const handleLogout = () => { logout(); toast.info('Signed out'); navigate('/login') }
  const handleProfile = () => navigate(role==='user'?'/user/profile':'/admin/settings')

  return (
    <div className={`sidebar ${collapsed?'collapsed':''}`}>
      {/* Header */}
      <div style={{ padding:'10px 10px', borderBottom:'1px solid rgba(255,255,255,0.08)', display:'flex', alignItems:'center', gap:8, minHeight:54 }}>
        {!collapsed && (
          <div style={{ flex:1, overflow:'hidden' }}>
            {logoUrl
              ? <img src={logoUrl} alt="logo" style={{ height:28, objectFit:'contain', display:'block' }}/>
              : <p style={{ fontFamily:'"Playfair Display",serif', color:'white', fontWeight:700, fontSize:13, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                  {lang==='ne' ? appNameNe : appName}
                </p>
            }
          </div>
        )}
        <button onClick={()=>setCollapsed(!collapsed)}
          style={{ background:'rgba(255,255,255,0.1)', border:'none', borderRadius:7, padding:7, cursor:'pointer', color:'rgba(255,255,255,0.7)', display:'flex', flexShrink:0 }}>
          <Menu size={15}/>
        </button>
      </div>

      {/* Nav */}
      <div style={{ overflowY:'auto', flex:1, paddingTop:5, paddingBottom:5 }}>
        {nav.map((group, gi) => (
          <div key={gi}>
            {group.label && !collapsed && (
              <div className="nav-section-label" style={{ cursor:'pointer', display:'flex', justifyContent:'space-between', paddingRight:14 }}
                onClick={() => setExpanded(e => ({ ...e, [group.group]:!e[group.group] }))}>
                <span>{lang==='ne' ? group.labelNe : group.label}</span>
                <span style={{ fontSize:8 }}>{expanded[group.group]?'▲':'▼'}</span>
              </div>
            )}
            {(collapsed || expanded[group.group]!==false) && group.items.map(item => (
              <div key={item.to} onClick={() => navigate(item.to)}
                className={`nav-item ${isActive(item.to)?'active':''}`}
                style={{ justifyContent:collapsed?'center':'flex-start' }}
                title={collapsed?(lang==='ne'?item.labelNe:item.label):''}>
                <LucideIcon name={item.icon} size={15}/>
                {!collapsed && <span style={{ flex:1 }} className={lang==='ne'?'nep':''}>{lang==='ne'?item.labelNe:item.label}</span>}
              </div>
            ))}
          </div>
        ))}
      </div>

      {/* User dropdown footer */}
      {!collapsed && <UserDropdown currentUser={currentUser} onLogout={handleLogout} onProfile={handleProfile}/>}
      {collapsed && (
        <div style={{ padding:'8px 0', borderTop:'1px solid rgba(255,255,255,0.08)', display:'flex', justifyContent:'center' }}>
          <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#0099DA,#135EBD)', display:'flex', alignItems:'center', justifyContent:'center', color:'white', fontWeight:700, fontSize:13, cursor:'pointer', overflow:'hidden' }}
            onClick={handleProfile}>
            {currentUser?.avatar?<img src={currentUser.avatar} style={{ width:30, height:30, borderRadius:'50%', objectFit:'cover' }} alt=""/>:currentUser?.name?.charAt(0)||'U'}
          </div>
        </div>
      )}
    </div>
  )
}

export function Topbar({ role='admin' }) {
  const navigate = useNavigate()
  const { darkMode, toggleDark, pendingRegistrations, currentUser } = useStore()
  const [showNotifs, setShowNotifs] = useState(false)
  return (
    <div className="topbar">
      <WeatherWidget/>
      <div style={{ flex:1 }}/>
      <DateModeToggle/>
      <LangToggle/>
      <ClockWidget/>
      {/* Notifications */}
      <div style={{ position:'relative' }}>
        <button onClick={() => setShowNotifs(!showNotifs)} className="btn-icon" style={{ position:'relative' }}>
          <Bell size={15}/>
          {pendingRegistrations.length>0 && (
            <span style={{ position:'absolute', top:1, right:1, width:14, height:14, background:'#EF4444', borderRadius:'50%', fontSize:9, color:'white', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, border:'2px solid white' }}>
              {pendingRegistrations.length}
            </span>
          )}
        </button>
        <AnimatePresence>
          {showNotifs && (
            <>
              <div style={{ position:'fixed', inset:0, zIndex:99 }} onClick={() => setShowNotifs(false)}/>
              <motion.div initial={{ opacity:0, y:-6 }} animate={{ opacity:1, y:0 }} exit={{ opacity:0, y:-6 }}
                style={{ position:'absolute', top:'100%', right:0, width:250, background:'white', borderRadius:10, boxShadow:'0 8px 28px rgba(0,0,0,0.1)', border:'1px solid #E2E8F0', zIndex:100, overflow:'hidden', marginTop:4 }}>
                <div style={{ padding:'9px 13px', background:'#F8FAFC', borderBottom:'1px solid #E2E8F0' }}>
                  <p style={{ fontWeight:700, fontSize:13, color:'#135EBD' }}>Notifications</p>
                </div>
                {pendingRegistrations.length>0
                  ? <div style={{ padding:'10px 13px', cursor:'pointer', fontSize:12 }} onClick={() => { setShowNotifs(false); navigate('/admin/users') }}>
                      <span style={{ width:7, height:7, borderRadius:'50%', background:'#EF4444', display:'inline-block', marginRight:7 }}/>
                      <strong>{pendingRegistrations.length}</strong> pending approval(s)
                    </div>
                  : <div style={{ padding:'18px', textAlign:'center', color:'#94A3B8', fontSize:12 }}>All caught up ✓</div>
                }
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
      <button onClick={toggleDark} className="btn-icon">{darkMode ? <Sun size={15}/> : <Moon size={15}/>}</button>
    </div>
  )
}

export function AppShell({ children, role='admin' }) {
  const { darkMode, maintenanceMode, show404, currentUser } = useStore()
  const navigate = useNavigate()
  useEffect(() => { document.documentElement.classList.toggle('dark', darkMode) }, [darkMode])
  useEffect(() => { if (!currentUser) navigate('/login') }, [currentUser])
  if (!currentUser) return null
  if (show404) return <Page404/>
  if (maintenanceMode && currentUser?.role!=='superadmin') return <PageMaintenance/>
  return (
    <div className="app-shell">
      <Sidebar role={role}/>
      <div className="content-area">
        <Topbar role={role}/>
        <main style={{ flex:1, padding:'18px', overflowY:'auto' }}>
          <motion.div key={location.pathname} initial={{ opacity:0, y:6 }} animate={{ opacity:1, y:0 }} transition={{ duration:0.18 }}>
            {children}
          </motion.div>
        </main>
        <footer style={{ padding:'7px 18px', borderTop:'1px solid var(--border)', fontSize:11, color:'#94A3B8', textAlign:'center' }}>
          © {new Date().getFullYear()} GovSadak · सरकारी सडक व्यवस्थापन प्रणाली
        </footer>
      </div>
    </div>
  )
}

function Page404() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F8FAFC' }}>
      <div style={{ textAlign:'center' }}>
        <div style={{ fontFamily:'"Playfair Display",serif', fontWeight:900, fontSize:100, color:'#E2E8F0', lineHeight:1 }}>404</div>
        <h2 style={{ fontFamily:'"Playfair Display",serif', fontSize:22, color:'#135EBD', marginBottom:10 }}>Page Not Found</h2>
        <button className="btn btn-primary" onClick={() => window.history.back()}>← Go Back</button>
      </div>
    </div>
  )
}
function PageMaintenance() {
  return (
    <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'linear-gradient(135deg,#071f45,#135EBD)' }}>
      <div style={{ textAlign:'center', color:'white' }}>
        <div style={{ fontSize:60, marginBottom:14 }}>🔧</div>
        <h2 style={{ fontFamily:'"Playfair Display",serif', fontSize:26, marginBottom:7 }}>Under Maintenance</h2>
        <p style={{ color:'rgba(255,255,255,0.65)', fontFamily:'"Noto Sans Devanagari",sans-serif' }}>प्रणाली मर्मतकार्य चलिरहेको छ</p>
      </div>
    </div>
  )
}
