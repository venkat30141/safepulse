import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Activity, LogOut, Plus, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context'
export default function Layout({ children }) {
  const { user, logout } = useAuth(); const navigate = useNavigate()
  return <div className="min-h-screen">
    <header className="border-b border-white/10 bg-ink/80 backdrop-blur-xl sticky top-0 z-20">
      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 font-semibold tracking-tight"><span className="h-9 w-9 rounded-xl bg-accent text-ink grid place-items-center"><Activity size={21}/></span><span>SafePulse<span className="text-accent"> Agent</span></span></Link>
        <div className="flex items-center gap-4 text-sm"><span className="hidden sm:block text-slate-400">{user?.name} · <span className="capitalize">{user?.role}</span></span><button onClick={() => { logout(); navigate('/login') }} className="text-slate-300 hover:text-white flex gap-2 items-center"><LogOut size={16}/> Sign out</button></div>
      </div>
    </header>
    <main className="max-w-7xl mx-auto px-5 py-8">{children}</main>
    <footer className="text-center text-xs text-slate-600 py-8">SafePulse Agent · Community incident intelligence</footer>
  </div>
}
export function PageTitle({ eyebrow, title, description, action }) {
  return <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8"><div><p className="text-accent text-xs font-semibold uppercase tracking-[.2em] mb-2">{eyebrow}</p><h1 className="text-3xl md:text-4xl font-semibold tracking-tight">{title}</h1><p className="text-slate-400 mt-2">{description}</p></div>{action}</div>
}
export function PrimaryLink({ to, children }) { return <Link to={to} className="inline-flex items-center gap-2 rounded-xl bg-accent px-4 py-3 text-sm font-semibold text-ink hover:bg-emerald-300 transition">{children}</Link> }
