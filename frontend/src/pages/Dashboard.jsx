import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, ClipboardList, Clock3, CheckCircle2 } from 'lucide-react'
import api from '../services/api'
import Layout, { PageTitle, PrimaryLink } from '../components/Layout'
import IncidentCard from '../components/IncidentCard'
export default function Dashboard() {
 const [items,setItems] = useState([]), [error,setError] = useState(''), [loading,setLoading] = useState(true)
 useEffect(()=>{ api.get('/incidents').then(r=>setItems(r.data)).catch(e=>setError(e.response?.data?.detail||'Could not load incidents')).finally(()=>setLoading(false)) },[])
 return <Layout><PageTitle eyebrow="Resident workspace" title="Your incidents" description="Report a concern and follow its progress." action={<PrimaryLink to="/report"><Plus size={17}/> Report incident</PrimaryLink>}/>
 <div className="grid sm:grid-cols-3 gap-4 mb-8">{[['Total reports',items.length,ClipboardList],['In progress',items.filter(x=>x.status==='In Progress').length,Clock3],['Resolved',items.filter(x=>x.status==='Resolved').length,CheckCircle2]].map(([label,value,Icon])=><div key={label} className="rounded-2xl border border-white/10 bg-panel/70 p-5"><div className="flex justify-between text-slate-400 text-sm"><span>{label}</span><Icon size={18}/></div><p className="text-3xl font-semibold mt-3">{value}</p></div>)}</div>
 {error&&<p className="text-rose-300 mb-4">{error}</p>}{loading?<p className="text-slate-400">Loading your reports...</p>:items.length?<div className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{items.map(x=><IncidentCard key={x.id} item={x}/>)}</div>:<div className="rounded-2xl border border-dashed border-white/15 p-12 text-center"><ClipboardList className="mx-auto text-slate-500" size={32}/><h3 className="font-semibold mt-4">No reports yet</h3><p className="text-slate-400 text-sm mt-2">Your submitted incidents will appear here.</p><Link to="/report" className="inline-block mt-5 text-accent text-sm">Create your first report →</Link></div>}
 </Layout>
}
