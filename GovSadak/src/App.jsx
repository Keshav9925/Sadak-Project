import { Routes, Route, Navigate } from 'react-router-dom'
import { useStore } from './store/useStore'
import { AppShell } from './components/shared/Layout'
import { ToastContainer } from './components/shared/UI'
import { LoginPage, RegisterPage, ForgotPasswordPage } from './pages/auth/AuthPages'
import { AdminDashboard, AdminAnalytics, SettingsPage, UsersPage, TablesPage, SectionsPage } from './pages/admin/AdminPages'
import { UserDashboard, UserAnalytics, UserProfile } from './pages/user/UserPages'
import { DataTablePage } from './pages/DataTable'

function Guard({ children, adminOnly=false }) {
  const { currentUser } = useStore()
  if (!currentUser) return <Navigate to="/login" replace/>
  if (adminOnly && currentUser.role==='user') return <Navigate to="/user/dashboard" replace/>
  return children
}
const AS = ({ children }) => { const { currentUser } = useStore(); return <Guard adminOnly><AppShell role={currentUser?.role}>{children}</AppShell></Guard> }
const US = ({ children }) => <Guard><AppShell role="user">{children}</AppShell></Guard>

export default function App() {
  const { currentUser } = useStore()
  return (
    <>
      <ToastContainer/>
      <Routes>
        <Route path="/login"           element={<LoginPage/>}/>
        <Route path="/register"        element={<RegisterPage/>}/>
        <Route path="/forgot-password" element={<ForgotPasswordPage/>}/>
        <Route path="/" element={
          currentUser?.role==='user' ? <Navigate to="/user/dashboard" replace/>
          : currentUser ? <Navigate to="/admin/dashboard" replace/>
          : <Navigate to="/login" replace/>
        }/>
        {/* Admin */}
        <Route path="/admin/dashboard" element={<AS><AdminDashboard/></AS>}/>
        <Route path="/admin/analytics" element={<AS><AdminAnalytics/></AS>}/>
        <Route path="/admin/users"     element={<AS><UsersPage/></AS>}/>
        <Route path="/admin/tables"    element={<AS><TablesPage/></AS>}/>
        <Route path="/admin/sections"  element={<AS><SectionsPage/></AS>}/>
        <Route path="/admin/settings"  element={<AS><SettingsPage/></AS>}/>
        <Route path="/admin/table/:tableId" element={<AS><DataTablePage/></AS>}/>
        <Route path="/admin/section/:sectionId" element={<AS><AdminDashboard/></AS>}/>
        {/* User */}
        <Route path="/user/dashboard"  element={<US><UserDashboard/></US>}/>
        <Route path="/user/analytics"  element={<US><UserAnalytics/></US>}/>
        <Route path="/user/profile"    element={<US><UserProfile/></US>}/>
        <Route path="/user/table/:tableId" element={<US><DataTablePage/></US>}/>
        <Route path="*" element={
          <div style={{ minHeight:'100vh', display:'flex', alignItems:'center', justifyContent:'center', background:'#F8FAFC' }}>
            <div style={{ textAlign:'center' }}>
              <div style={{ fontFamily:'"Playfair Display",serif', fontWeight:900, fontSize:100, color:'#E2E8F0', lineHeight:1 }}>404</div>
              <a href="/" style={{ padding:'9px 22px', background:'linear-gradient(135deg,#0099DA,#135EBD)', color:'white', borderRadius:8, textDecoration:'none', fontWeight:600, fontSize:13 }}>Go Home</a>
            </div>
          </div>
        }/>
      </Routes>
    </>
  )
}
