import { Link } from 'react-router-dom'
const priority = { Critical: 'bg-rose-400/15 text-rose-300', High: 'bg-orange-400/15 text-orange-300', Medium: 'bg-amber-300/15 text-amber-200', Low: 'bg-slate-500/20 text-slate-300' }
export default function IncidentCard({ item }) {
 return <Link to={`/incidents/${item.id}`} className="block rounded-2xl border border-white/10 bg-panel/70 p-5 hover:border-accent/50 hover:-translate-y-0.5 transition shadow-soft">
  <div className="flex items-start justify-between gap-3"><div><p className="text-xs text-slate-500">SP-{String(item.id).padStart(4,'0')} · {new Date(item.created_at).toLocaleString()}</p><h3 className="font-semibold mt-2">{item.title}</h3></div><span className={`text-xs px-2.5 py-1 rounded-full ${priority[item.priority] || priority.Medium}`}>{item.priority}</span></div>
  <p className="text-sm text-slate-400 mt-3 line-clamp-2">{item.short_summary}</p>
  <div className="mt-4 flex flex-wrap gap-2 text-xs"><span className="rounded-lg bg-white/5 px-2.5 py-1 text-slate-300">{item.category}</span><span className="rounded-lg bg-white/5 px-2.5 py-1 text-slate-300">{item.assigned_team}</span><span className="rounded-lg bg-white/5 px-2.5 py-1 text-slate-300">{item.status}</span></div>
 </Link>
}
