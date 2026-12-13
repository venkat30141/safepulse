import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../services/api'
import Layout, { PageTitle } from '../components/Layout'
export default function Admin(){
 const [items,setItems]=useState([]),[status,setStatus]=useState('All'),[priority,setPriority]=useState('All'),[error,setError]=useState(''),[busy,setBusy]=useState(null)
 async function load(){try{const r=await api.get('/incidents');setItems(r.data)}catch(e){setError(e.response?.data?.detail||'Could not load incidents')}}
 useEffect(()=>{load()},[])
 const filtered=useMemo(()=>items.filter(x=>(status==='All'||x.status===status)&&(priority==='All'||x.priority===priority)),[items,status,priority])
 async function update(id,value){setBusy(id);try{const r=await api.patch(`/incidents/${id}/status`,{status:value});setItems(old=>old.map(x=>x.id===id?r.data:x))}catch(e){setError(e.response?.data?.detail||'Status update failed')}finally{setBusy(null)}}
 return <Layout><PageTitle eyebrow="Operations console" title="Incident dashboard" description="Review community reports, priorities and routing decisions."/>
 <div className="flex flex-wrap gap-3 mb-5"><select value={status} onChange={e=>setStatus(e.target.value)} className="field w-auto"><option>All</option><option>Open</option><option>In Progress</option><option>Resolved</option></select><select value={priority} onChange={e=>setPriority(e.target.value)} className="field w-auto"><option>All</option><option>Critical</option><option>High</option><option>Medium</option><option>Low</option></select><button onClick={load} className="rounded-xl border border-white/15 px-4 text-sm">Refresh</button></div>
 {error&&<p className="text-rose-300 mb-3">{error}</p>}
 <div className="overflow-x-auto rounded-2xl border border-white/10 bg-panel/70"><table className="w-full text-left text-sm min-w-[850px]"><thead className="text-slate-400 bg-white/[.03]"><tr>{['Incident','Resident','Category / Team','Priority','Status','Update'].map(x=><th key={x} className="p-4 font-medium">{x}</th>)}</tr></thead><tbody>{filtered.map(x=><tr key={x.id} className="border-t border-white/5"><td className="p-4"><Link className="font-semibold hover:text-accent" to={`/incidents/${x.id}`}>{x.title}</Link><p className="text-xs text-slate-500 mt-1">SP-{String(x.id).padStart(4,'0')} · {new Date(x.created_at).toLocaleDateString()}</p></td><td className="p-4">{x.reporter_name||'Resident'}<p className="text-xs text-slate-500">{x.reporter_email}</p></td><td className="p-4">{x.category}<p className="text-xs text-slate-500">{x.assigned_team}</p></td><td className="p-4">{x.priority}</td><td className="p-4">{x.status}</td><td className="p-4"><select disabled={busy===x.id} value={x.status} onChange={e=>update(x.id,e.target.value)} className="field py-2"><option>Open</option><option>In Progress</option><option>Resolved</option></select></td></tr>)}</tbody></table>{!filtered.length&&<p className="p-8 text-center text-slate-400">No incidents match these filters.</p>}</div>
 </Layout>
}
