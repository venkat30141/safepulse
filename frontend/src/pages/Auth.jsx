import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Activity, ArrowRight } from 'lucide-react'
import { useAuth } from '../context'
export default function Auth({ mode }) {
 const isRegister = mode === 'register', [form,setForm] = useState({name:'',email:'',phone:'',password:''}), [error,setError] = useState(''), [busy,setBusy] = useState(false)
 const { login, register } = useAuth(), navigate = useNavigate()
 const change = e => setForm({...form,[e.target.name]:e.target.value})
 async function submit(e) { e.preventDefault(); setError(''); setBusy(true); try { const u = isRegister ? await register(form) : await login(form.email,form.password); navigate(u.role === 'resident' ? '/' : '/admin') } catch(err) { setError(err.response?.data?.detail || 'Unable to continue. Please try again.') } finally { setBusy(false) } }
 return <div className="min-h-screen grid lg:grid-cols-2">
  <section className="hidden lg:flex flex-col justify-between p-14 bg-gradient-to-br from-teal-950 via-slate-950 to-ink border-r border-white/10"><div className="flex items-center gap-3 font-semibold"><span className="h-10 w-10 rounded-xl bg-accent text-ink grid place-items-center"><Activity/></span>SafePulse Agent</div><div className="max-w-lg"><p className="text-accent uppercase tracking-[.25em] text-xs mb-4">Safer communities, smarter response</p><h1 className="text-5xl font-semibold leading-tight">Every report deserves the right response.</h1><p className="text-slate-400 mt-6 text-lg leading-8">A single place to report, prioritize and route community incidents with AI-assisted triage.</p></div><p className="text-slate-600 text-sm">Community operations, made clearer.</p></section>
  <section className="flex items-center justify-center p-6"><form onSubmit={submit} className="w-full max-w-md"><div className="lg:hidden flex items-center gap-3 font-semibold mb-12"><Activity className="text-accent"/>SafePulse Agent</div><p className="text-accent uppercase tracking-[.2em] text-xs font-semibold">{isRegister?'Create your account':'Welcome back'}</p><h2 className="text-3xl font-semibold mt-3">{isRegister?'Join your community':'Sign in'}</h2><p className="text-slate-400 mt-2 mb-8">{isRegister?'Register as a resident to report and track issues.':'Access your incident workspace.'}</p>
  {isRegister && <><Field label="Full name"><input required name="name" value={form.name} onChange={change} className="field" placeholder="Your name"/></Field><Field label="Phone (optional)"><input name="phone" value={form.phone} onChange={change} className="field" placeholder="+91"/></Field></>}
  <Field label="Email"><input required type="email" name="email" value={form.email} onChange={change} className="field" placeholder="you@example.com"/></Field><Field label="Password"><input required minLength="8" type="password" name="password" value={form.password} onChange={change} className="field" placeholder="At least 8 characters"/></Field>
  {error && <p className="text-rose-300 text-sm bg-rose-400/10 p-3 rounded-lg mb-4">{error}</p>}<button disabled={busy} className="w-full bg-accent text-ink rounded-xl py-3 font-semibold flex items-center justify-center gap-2 disabled:opacity-60">{busy?'Please wait...':isRegister?'Create account':'Sign in'} <ArrowRight size={17}/></button>
  <p className="text-sm text-slate-400 mt-6 text-center">{isRegister?'Already registered?':'New to SafePulse?'} <Link className="text-accent hover:underline" to={isRegister?'/login':'/register'}>{isRegister?'Sign in':'Create an account'}</Link></p>
  </form></section>
 </div>
}
function Field({label,children}) { return <label className="block mb-4"><span className="block text-sm text-slate-300 mb-2">{label}</span>{children}</label> }
