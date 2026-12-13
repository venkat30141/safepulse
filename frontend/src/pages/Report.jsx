import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowLeft, ImagePlus, X } from 'lucide-react'
import api from '../services/api'
import Layout, { PageTitle } from '../components/Layout'
export default function Report() {
 const [title,setTitle]=useState(''),[description,setDescription]=useState(''),[photo,setPhoto]=useState(null),[preview,setPreview]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false), navigate=useNavigate()
 useEffect(()=>()=>{if(preview)URL.revokeObjectURL(preview)},[preview])
 function choose(e){const f=e.target.files?.[0];if(!f)return;if(!['image/jpeg','image/png','image/webp'].includes(f.type)){setError('Choose a JPG, PNG or WEBP image.');return}if(f.size>5*1024*1024){setError('Image must be 5 MB or smaller.');return}setError('');setPhoto(f);setPreview(URL.createObjectURL(f))}
 async function submit(e){e.preventDefault();setBusy(true);setError('');const data=new FormData();data.append('title',title);data.append('description',description);if(photo)data.append('photo',photo);try{const r=await api.post('/incidents',data);navigate(`/incidents/${r.data.id}`)}catch(err){setError(err.response?.data?.detail||'Could not submit your report.')}finally{setBusy(false)}}
 return <Layout><button onClick={()=>navigate(-1)} className="text-slate-400 hover:text-white text-sm flex gap-2 items-center mb-6"><ArrowLeft size={16}/> Back</button><PageTitle eyebrow="New report" title="Report an incident" description="Describe what happened. SafePulse Agent will triage and route it."/>
 <form onSubmit={submit} className="max-w-3xl rounded-2xl border border-white/10 bg-panel/70 p-6 md:p-8 space-y-6">
 <label className="block"><span className="text-sm text-slate-300">Incident title</span><input required minLength="4" maxLength="180" value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Water leaking in Block B corridor" className="field mt-2"/></label>
 <label className="block"><span className="text-sm text-slate-300">Description</span><textarea required minLength="10" maxLength="5000" rows="6" value={description} onChange={e=>setDescription(e.target.value)} placeholder="Share the location, what happened, and any relevant details..." className="field mt-2 resize-y"/></label>
 <div><span className="text-sm text-slate-300 block mb-2">Photo <span className="text-slate-500">(optional, max 5 MB)</span></span>{preview?<div className="relative inline-block"><img src={preview} className="max-h-64 rounded-xl border border-white/10" alt="Upload preview"/><button type="button" onClick={()=>{setPhoto(null);setPreview('')}} className="absolute -top-2 -right-2 rounded-full bg-rose-500 p-1"><X size={15}/></button></div>:<label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border border-dashed border-white/20 p-8 text-slate-400 hover:border-accent/50"><ImagePlus/> Add an incident photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={choose} className="hidden"/></label>}</div>
 {error&&<p className="text-sm text-rose-300">{error}</p>}<button disabled={busy} className="rounded-xl bg-accent text-ink px-6 py-3 font-semibold disabled:opacity-60">{busy?'Analyzing and submitting...':'Submit incident'}</button>
 <p className="text-xs text-slate-500">AI triage supports routing; urgent emergencies should be reported directly to onsite security or emergency services.</p>
 </form></Layout>
}
