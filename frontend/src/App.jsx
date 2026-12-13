import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from './context'
import Auth from './pages/Auth'
import Dashboard from './pages/Dashboard'
import Report from './pages/Report'
import Admin from './pages/Admin'
import Detail from './pages/Detail'
function Guard({children,roles}) { const {user}=useAuth(); if(!user)return <Navigate to="/login" replace/>; if(roles&&!roles.includes(user.role))return <Navigate to={user.role==='resident'?'/':'/admin'} replace/>; return children }
export default function App(){return <Routes>
 <Route path="/login" element={<Auth mode="login"/>}/><Route path="/register" element={<Auth mode="register"/>}/>
 <Route path="/" element={<Guard roles={['resident']}><Dashboard/></Guard>}/>
 <Route path="/report" element={<Guard roles={['resident']}><Report/></Guard>}/>
 <Route path="/admin" element={<Guard roles={['admin','security']}><Admin/></Guard>}/>
 <Route path="/incidents/:id" element={<Guard><Detail/></Guard>}/>
 <Route path="*" element={<Navigate to="/" replace/>}/>
 </Routes>}
