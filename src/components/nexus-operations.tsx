"use client";

import { useEffect, useState, useCallback, type FormEvent } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, BrainCircuit, Palette, PenTool, Search, Bot, Code2, BriefcaseBusiness, Workflow, ExternalLink, Copy, Save, Plus, Target, Pencil, Archive, RefreshCw } from "lucide-react";
import "./nexus-operations.css";

const agents = [
  { id: "performance", name: "Performance", role: "Meta Ads y rentabilidad", task: "Auditar una campaña: objetivo, datos, economía unitaria, diagnóstico y plan de acción.", icon: BarChart3 },
  { id: "strategy", name: "Strategy", role: "Estrategia y posicionamiento", task: "Definir estrategia, audiencia, propuesta de valor, niveles de conciencia y oferta.", icon: BrainCircuit },
  { id: "creative", name: "Creative", role: "Dirección creativa", task: "Diseñar conceptos publicitarios, formatos y guiones para producción.", icon: Palette },
  { id: "copy", name: "Copy", role: "Copywriting y ofertas", task: "Redactar variantes, hooks, CTA y mensajes para WhatsApp.", icon: PenTool },
  { id: "intelligence", name: "Intelligence", role: "Investigación de mercados", task: "Investigar mercado, competidores y oportunidades con fuentes verificables.", icon: Search },
  { id: "automation", name: "Automation", role: "Flujos y WhatsApp", task: "Diseñar flujos comerciales, reglas de bots y automatización.", icon: Bot },
  { id: "dev", name: "Dev", role: "Integraciones y sistemas", task: "Definir solución técnica, seguridad, implementación y pruebas.", icon: Code2 },
  { id: "business", name: "Business", role: "Dirección comercial", task: "Evaluar oportunidades, servicios, propuestas y crecimiento comercial.", icon: BriefcaseBusiness },
  { id: "coordinator", name: "Coordinator", role: "Coordinación y calidad", task: "Coordinar entregas, dependencias, riesgos y criterios de aceptación.", icon: Workflow },
] as const;

function validUrl(value: string, project = false) {
  try {
    const u = new URL(value);
    if (u.username || u.password) return false;
    return project ? u.protocol === "https:" && u.hostname === "chatgpt.com" && /^\/(g|projects|c)\//.test(u.pathname) : ["https:", "http:"].includes(u.protocol);
  } catch { return false; }
}
type Company = { id: string; name: string };
type AgentLinks = Record<string, string>;

function useAdmin(userId: string) {
  const [access, setAccess] = useState<"loading"|"allowed"|"denied">("loading");
  useEffect(() => {
    let active = true;
    setAccess("loading");
    supabase.rpc("is_nexus_admin").then(({data, error}) => {
      if (active) setAccess(!error && data === true ? "allowed" : "denied");
    });
    return () => { active = false; };
  }, [userId]);
  return access;
}

export function MentesNexus({companies, userId}: {companies: Company[]; userId: string}) {
  const access = useAdmin(userId);
  const [links, setLinks] = useState<AgentLinks>({});
  const [loading, setLoading] = useState(true);
  const [active, setActive] = useState<string>("performance");
  const [url, setUrl] = useState("");
  const [company, setCompany] = useState("");
  const [brief, setBrief] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const agent = agents.find(a=>a.id===active)!;
  useEffect(()=>{
    if(access !== "allowed") return;
    let alive = true;
    setLoadError(false);
    setLoading(true);
    supabase.from("nexus_agent_links").select("agent_key,project_url").then(({data,error})=>{
      if (!alive) return;
      if(error) { setMessage("No se pudieron cargar los enlaces. Comprueba la instalación de la base de datos."); setLoadError(true); }
      else setLinks(Object.fromEntries((data||[]).map(r=>[r.agent_key,r.project_url])));
      setLoading(false);
    });
    return ()=>{alive=false;};
  },[access]);
  useEffect(()=>{setUrl(links[active] || "");},[active,links]);
  const prompt = "Actúa como NEXUS "+agent.name+".\nCliente: "+(companies.find(c=>c.id===company)?.name || "NEXUS Agency / trabajo interno")+".\nTarea: "+agent.task+"\n"+(brief.trim() ? "Contexto adicional: "+brief.trim()+"\n" : "")+"Aplica tu manual operativo. Identifica datos faltantes, supuestos y próximos pasos. No ejecutes cambios externos sin aprobación.";
  async function save(e: FormEvent) {
    e.preventDefault();
    const clean=url.trim();
    if (!validUrl(clean,true)) {setMessage("Introduce un enlace de proyecto o chat de https://chatgpt.com.");return;}
    setSaving(true);setMessage("");
    try {
      const {error}=await supabase.from("nexus_agent_links").upsert({agent_key:active,project_url:clean},{onConflict:"agent_key"});
      if(error) setMessage("No fue posible guardar el enlace.");
      else {setLinks(old=>({...old,[active]:clean}));setMessage("Enlace guardado.");}
    } finally {setSaving(false);}
  }
  async function disconnect() {
    setSaving(true);setMessage("");
    try {
      const {error}=await supabase.from("nexus_agent_links").delete().eq("agent_key",active);
      if(error) setMessage("No fue posible quitar el enlace.");
      else {setLinks(old=>{const next={...old};delete next[active];return next;});setMessage("Enlace retirado.");}
    } finally {setSaving(false);}
  }
  if(access !== "allowed") return <p role="status">{access==="loading"?"Comprobando permisos…":"Acceso reservado a administradores NEXUS."}</p>;
  return <section className="nx-operations">
    <div className="nx-ops-header"><div><h1>Mentes NEXUS</h1><p>Centro de especialistas de la agencia</p></div><span className="nx-pill">{Object.values(links).filter(v=>validUrl(v,true)).length} de 9 vinculados</span></div>
    <div className="nx-callout">Primera fase: prepara el brief aquí y abre el proyecto correspondiente en ChatGPT. La conversación aún no ocurre dentro de NEXUS.</div>
    <div className="nx-agent-grid">{agents.map(a=>{const Icon=a.icon;return <button key={a.id} className={"nx-agent "+(active===a.id?"nx-selected":"")} onClick={()=>{setActive(a.id);setMessage("");}}><div className="nx-agent-icon"><Icon size={22}/></div><div><strong>NEXUS {a.name}</strong><small>{a.role}</small></div><span className={"nx-dot "+(validUrl(links[a.id]||"",true)?"nx-linked":"")} aria-label={links[a.id]?"Vinculado":"Sin vincular"}/></button>;})}</div>
    <div className="nx-detail-grid">
      <div className="nx-panel">
        <h2>NEXUS {agent.name}</h2><p>{agent.task}</p>
        <form onSubmit={save} className="nx-form">
          <label>Enlace del proyecto de ChatGPT<input type="url" placeholder="https://chatgpt.com/g/..." value={url} onChange={e=>setUrl(e.target.value)} required disabled={loading||loadError||saving}/></label>
          <div className="nx-actions"><button className="primary" disabled={loading||loadError||saving} type="submit"><Save size={15}/> Guardar enlace</button>{validUrl(links[active]||"",true)&&<><a className="nx-secondary" href={links[active]} target="_blank" rel="noopener noreferrer">Abrir especialista <ExternalLink size={15}/></a><button type="button" className="nx-secondary" disabled={saving} onClick={disconnect}>Quitar enlace</button></>}</div>
        </form>
        {message&&<p className="nx-feedback" role="status">{message}</p>}
      </div>
      <div className="nx-panel">
        <h2>Preparar solicitud</h2>
        <div className="nx-form"><label>Cliente<select value={company} onChange={e=>setCompany(e.target.value)}><option value="">NEXUS Agency / interno</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>Contexto de trabajo<textarea rows={4} value={brief} onChange={e=>setBrief(e.target.value)} placeholder="Objetivo, situación actual y datos disponibles"/></label>
        <label>Brief para el especialista<textarea rows={6} readOnly value={prompt}/></label>
        <button className="primary" onClick={async()=>{try{await navigator.clipboard.writeText(prompt);setMessage("Brief copiado. Pégalo en el proyecto de ChatGPT.");}catch{setMessage("Selecciona y copia manualmente el brief.");}}}><Copy size={15}/> Copiar brief</button></div>
      </div>
    </div>
  </section>;
}

const statuses = ["Nuevo","En evaluación","Por contactar","Contactado","Propuesta","Ganado","Descartado","Archivado"] as const;
type Status = typeof statuses[number];
const priorities=["Alta","Media","Baja"] as const;
type Lead = { id:string; name:string; sector:string; locality:string; source_url:string; opportunity:string; service:string; contact:string; status:Status; priority:typeof priorities[number]; notes:string; created_at:string };
type Draft=Omit<Lead,"id"|"created_at">;
const blank: Draft={name:"",sector:"",locality:"Bogotá",source_url:"",opportunity:"",service:"",contact:"",status:"Nuevo",priority:"Media",notes:""};
function normalizeDraft(raw: unknown): Draft {
  if(!raw || typeof raw!=="object" || Array.isArray(raw)) throw new Error("Cada prospecto debe ser un objeto.");
  const r=raw as Record<string,unknown>;
  const fields: (keyof Pick<Draft,"name"|"sector"|"locality"|"source_url"|"opportunity"|"service"|"contact"|"notes">)[]=["name","sector","locality","source_url","opportunity","service","contact","notes"];
  const d={...blank};
  for(const key of fields) {
    if(r[key]!==undefined && typeof r[key]!=="string") throw new Error("Campo inválido: "+key);
    if(typeof r[key]==="string") d[key]=(r[key] as string).trim();
  }
  if(!d.name||!d.locality||!d.opportunity||!d.service||!validUrl(d.source_url)) throw new Error("Se requieren nombre, ubicación, fuente HTTP(S), oportunidad y servicio.");
  if(r.status!==undefined && !statuses.includes(r.status as Status)) throw new Error("Estado inválido.");
  if(r.priority!==undefined && !priorities.includes(r.priority as Draft["priority"])) throw new Error("Prioridad inválida.");
  if(r.status!==undefined) d.status=r.status as Status;
  if(r.priority!==undefined) d.priority=r.priority as Draft["priority"];
  return d;
}

export function NexusProspecting({userId}:{userId:string}) {
  const access=useAdmin(userId);
  const [rows,setRows]=useState<Lead[]>([]);
  const [draft,setDraft]=useState<Draft>({...blank});
  const [editing,setEditing]=useState<string|null>(null);
  const [showForm,setShowForm]=useState(false);
  const [importing,setImporting]=useState(false);
  const [json,setJson]=useState("");
  const [search,setSearch]=useState("");
  const [filter,setFilter]=useState("Activos");
  const [loading,setLoading]=useState(true);
  const [saving,setSaving]=useState(false);
  const [message,setMessage]=useState("");
  const load=useCallback(async()=>{
    setLoading(true);
    const {data,error}=await supabase.from("nexus_prospects").select("*").order("created_at",{ascending:false}).limit(1000);
    if(error) {setRows([]);setMessage("No se pudo cargar el catálogo. Comprueba la instalación y los permisos.");}
    else setRows((data||[]) as Lead[]);
    setLoading(false);
  },[]);
  useEffect(()=>{if(access==="allowed") void load();},[access,load]);
  const visible=rows.filter(r=>(filter==="Todos" || (filter==="Activos"? r.status!=="Archivado":r.status===filter))&&[r.name,r.locality,r.sector,r.service].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  function field<K extends keyof Draft>(key:K,value:Draft[K]) {setDraft(d=>({...d,[key]:value}));}
  function start(row?:Lead){setDraft(row?{name:row.name,sector:row.sector,locality:row.locality,source_url:row.source_url,opportunity:row.opportunity,service:row.service,contact:row.contact,status:row.status,priority:row.priority,notes:row.notes}:{...blank});setEditing(row?.id||null);setShowForm(true);setImporting(false);setMessage("");}
  async function save(e:FormEvent){e.preventDefault();setMessage("");setSaving(true);
    try{
      const clean=normalizeDraft(draft);
      const q=editing?supabase.from("nexus_prospects").update(clean).eq("id",editing):supabase.from("nexus_prospects").insert(clean);
      const {error,data}=await q.select("id");
      if(error||!data?.length) throw new Error(error?.code==="23505"?"Ya existe un prospecto con ese nombre y ubicación.":"No se pudo guardar el registro.");
      setShowForm(false);setMessage("Prospecto guardado.");await load();
    }catch(e){setMessage(e instanceof Error?e.message:"Error al guardar.");}finally{setSaving(false);}
  }
  async function archive(row:Lead){if(!window.confirm("¿Archivar "+row.name+"? Podrás recuperarlo desde el filtro Archivado."))return;setSaving(true);
    try{const {error,data}=await supabase.from("nexus_prospects").update({status:"Archivado"}).eq("id",row.id).select("id");if(error||!data?.length)throw new Error();setMessage("Prospecto archivado.");await load();}catch{setMessage("No se pudo archivar.");}finally{setSaving(false);}
  }
  async function importList(e:FormEvent){e.preventDefault();setSaving(true);setMessage("");
    try{
      const raw=JSON.parse(json);if(!Array.isArray(raw)||raw.length<1||raw.length>100)throw new Error("Pega un arreglo JSON de 1 a 100 prospectos.");
      const clean=raw.map(normalizeDraft);
      const {data,error}=await supabase.from("nexus_prospects").upsert(clean,{onConflict:"dedup_key",ignoreDuplicates:true}).select("id");
      if(error)throw new Error("No se pudo importar. Revisa la instalación y los datos.");
      setMessage("Importados: "+(data?.length||0)+". Duplicados omitidos: "+(clean.length-(data?.length||0))+".");setImporting(false);setJson("");await load();
    }catch(e){setMessage(e instanceof Error?e.message:"Error de importación.");}finally{setSaving(false);}
  }
  if(access!=="allowed")return <p role="status">{access==="loading"?"Comprobando permisos…":"Acceso reservado a administradores NEXUS."}</p>;
  return <section className="nx-operations"><div className="nx-ops-header"><div><h1>NEXUS Prospecting</h1><p>Seguimiento de oportunidades comerciales en Bogotá y Medellín.</p></div><button className="primary" onClick={()=>start()}><Plus size={17}/> Nuevo prospecto</button></div>
    <div className="nx-callout">Importación manual de resultados de NEXUS Prospecting. Las búsquedas programadas continúan en ChatGPT; no se sincronizan automáticamente ni se envían mensajes.</div>
    <div className="nx-kpis">{[["Prospectos activos",rows.filter(r=>r.status!=="Archivado").length],["Nuevos",rows.filter(r=>r.status==="Nuevo").length],["Prioridad alta",rows.filter(r=>r.priority==="Alta"&&r.status!=="Archivado").length],["Ganados",rows.filter(r=>r.status==="Ganado").length]].map(([label,value])=><div key={label} className="nx-panel"><span>{label}</span><strong>{loading?"…":value}</strong></div>)}</div>
    <div className="nx-toolbar"><label className="nx-search"><Search size={16}/><input aria-label="Buscar prospectos" placeholder="Buscar por empresa, sector, zona…" value={search} onChange={e=>setSearch(e.target.value)}/></label><select aria-label="Filtrar estado" value={filter} onChange={e=>setFilter(e.target.value)}>{["Activos","Todos",...statuses].map(s=><option key={s}>{s}</option>)}</select><button className="nx-secondary" onClick={()=>{setImporting(v=>!v);setShowForm(false);setMessage("");}}>Importar lista JSON</button><button className="nx-secondary" disabled={loading} onClick={load}><RefreshCw size={15}/> Actualizar</button></div>
    {message&&<p role="status" className="nx-feedback">{message}</p>}
    {importing&&<form className="nx-panel nx-form" onSubmit={importList}><h2>Importar prospectos</h2><p>Solicita a Prospecting un arreglo JSON con los campos name, sector, locality, source_url, opportunity, service, contact, priority y notes. No pegues datos personales privados.</p><label>Lista JSON<textarea required rows={8} value={json} placeholder='[{"name":"Empresa","locality":"Bogotá","source_url":"https://...","opportunity":"...","service":"..."}]' onChange={e=>setJson(e.target.value)}/></label><div className="nx-actions"><button className="primary" disabled={saving}>Importar</button><button className="nx-secondary" type="button" onClick={()=>setImporting(false)}>Cancelar</button></div></form>}
    {showForm&&<form className="nx-panel nx-form" onSubmit={save}><h2>{editing?"Editar prospecto":"Registrar prospecto"}</h2><div className="nx-form-grid">{(["name","sector","locality","source_url","contact","service"] as const).map((k,i)=><label key={k}>{["Empresa","Sector","Ubicación","Fuente verificable (URL)","Contacto empresarial público","Servicio recomendado"][i]}<input required={["name","locality","source_url","service"].includes(k)} type={k==="source_url"?"url":"text"} value={draft[k]} onChange={e=>field(k,e.target.value)}/></label>)}<label>Estado<select value={draft.status} onChange={e=>field("status",e.target.value as Status)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></label><label>Prioridad<select value={draft.priority} onChange={e=>field("priority",e.target.value as Draft["priority"])}>{priorities.map(s=><option key={s}>{s}</option>)}</select></label></div><label>Hipótesis de oportunidad<textarea required rows={3} value={draft.opportunity} onChange={e=>field("opportunity",e.target.value)}/></label><label>Notas de seguimiento<textarea rows={2} value={draft.notes} onChange={e=>field("notes",e.target.value)}/></label><div className="nx-actions"><button className="primary" disabled={saving}>Guardar prospecto</button><button type="button" className="nx-secondary" onClick={()=>setShowForm(false)}>Cancelar</button></div></form>}
    <p className="nx-count">{loading?"Cargando…":visible.length+" registros visibles · hasta 1.000 más recientes"}</p>
    {!loading&&visible.length===0?<div className="nx-panel nx-empty"><Target size={28}/><h3>No hay prospectos para mostrar</h3><p>Registra un negocio o importa los resultados de tu búsqueda programada.</p></div>:<div className="nx-leads">{visible.map(r=><article className="nx-panel nx-lead" key={r.id}><div className="nx-lead-head"><div><h3>{r.name}</h3><p>{[r.sector,r.locality].filter(Boolean).join(" · ")}</p></div><span className={"nx-pill "+(r.priority==="Alta"?"nx-high":"")}>{r.priority} · {r.status}</span></div><p>{r.opportunity}</p><dl><dt>Servicio</dt><dd>{r.service}</dd><dt>Contacto</dt><dd>{r.contact||"Sin contacto público documentado"}</dd>{r.notes&&<><dt>Notas</dt><dd>{r.notes}</dd></>}</dl><div className="nx-actions">{validUrl(r.source_url)&&<a href={r.source_url} target="_blank" rel="noopener noreferrer" className="nx-secondary">Ver fuente <ExternalLink size={14}/></a>}<button className="nx-secondary" onClick={()=>start(r)}><Pencil size={14}/> Editar</button>{r.status!=="Archivado"&&<button disabled={saving} className="nx-secondary" onClick={()=>archive(r)}><Archive size={14}/> Archivar</button>}</div></article>)}</div>}
  </section>;
}
