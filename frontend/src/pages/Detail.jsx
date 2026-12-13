import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import api from '../services/api'
import { useAuth } from '../context'
import Layout, { PageTitle } from '../components/Layout'
export default function Detail(){
 const {id}=useParams(),{user}=useAuth(),[item,setItem]=useState(null),[error,setError]=useState('')
 useEffect(()=>{api.get(`/incidents/${id}`).then(r=>setItem(r.data)).catch(e=>setError(e.response?.data?.detail||'Incident unavailable'))},[id])
 return <Layout><Link to={user?.role==='resident'?'/':'/admin'} className="text-sm text-slate-400 hover:text-white">← Back to dashboard</Link>{error&&<p className="text-rose-300 mt-6">{error}</p>}{!item&&!error&&<p className="mt-8 text-slate-400">Loading incident...</p>}
 {item&&<><PageTitle eyebrow={`Incident SP-${String(item.id).padStart(4,'0')}`} title={item.title} description={`Reported ${new Date(item.created_at).toLocaleString()} · ${item.status}`}/>
 <div className="grid lg:grid-cols-[1.5fr_1fr] gap-5"><section className="rounded-2xl border border-white/10 bg-panel/70 p-6"><h2 className="font-semibold">Resident description</h2><p className="text-slate-300 whitespace-pre-wrap mt-3 leading-7">{item.description}</p>{item.image_path&&<img src={`${import.meta.env.VITE_API_URL||'http://localhost:8000'}${item.image_path}`} alt="Incident attachment" className="mt-5 max-h-96 rounded-xl"/>}</section>
 <aside className="space-y-4"><div className="rounded-2xl border border-accent/20 bg-accent/[.06] p-6"><p className="text-accent text-xs uppercase tracking-widest font-semibold">AI triage</p><h3 className="font-semibold mt-3">{item.category}</h3><p className="text-slate-300 text-sm mt-2">{item.short_summary}</p><div className="grid grid-cols-2 gap-3 mt-5 text-sm"><div><p className="text-slate-500">Priority</p><p className="font-semibold mt-1">{item.priority}</p></div><div><p className="text-slate-500">Confidence</p><p className="font-semibold mt-1">{Math.round(item.agent_confidence*100)}%</p></div></div><div className="mt-4"><p className="text-slate-500 text-sm">Assigned team</p><p className="font-semibold mt-1">{item.assigned_team}</p></div></div>
 <div className="rounded-2xl border border-white/10 bg-panel/70 p-6"><h3 className="font-semibold">Acknowledgment to resident</h3><p className="text-sm text-slate-300 leading-6 mt-3">{item.agent_reply}</p></div>
 <div className="rounded-2xl border border-white/10 bg-panel/70 p-6 text-sm"><p className="text-slate-500">Reported by</p><p className="mt-1">{item.reporter_name||'You'}</p><p className="text-slate-400">{item.reporter_email}</p><p className="text-slate-500 mt-4">Last updated</p><p className="mt-1">{new Date(item.updated_at).toLocaleString()}</p></div></aside></div></>}
 </Layout>
}
