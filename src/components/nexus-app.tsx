"use client";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BriefcaseBusiness,
  Calendar,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Eye,
  FileText,
  Globe,
  ImagePlus,
  LayoutDashboard,
  LayoutGrid,
  MessageCircle,
  Minus,
  PanelLeft,
  Plus,
  Receipt,
  Send,
  Sparkles,
  Target,
  Trash2,
  Users,
  X,
  ZoomIn,
} from "lucide-react";
import "./nexus.css";
import "./login.css";
import "./nexus-v2.css";
import { MentesNexus, NexusProspecting } from "./nexus-operations";

function getYouTubeEmbedUrl(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([A-Za-z0-9_-]{11})/
  );
  return match ? `https://www.youtube.com/embed/${match[1]}` : null;
}

const ADMIN_EMAIL = "diamanteandres2021@gmail.com";
const DOCUMENTS_BUCKET = "documentos";
const REPORTS_BUCKET = "reportes-privados";
const LEGACY_ASSETS_BUCKET = "report-assets";
const brand =
  "https://cdn.enter.pro/visual_resources/100839181/3c78c0721f69409a923b31f71408c3ee/16fb9a6b.png";

const stages = [
  "1. Brief y Estrategia",
  "2. Diseño y Producción",
  "3. Revisión y Ajustes",
  "4. Lanzamiento y Entrega",
];

const clientPageSubtitles: Record<string, string> = {
  Inicio: "Resumen de tus proyectos activos, piezas por aprobar y reportes recientes.",
  "Mis publicaciones": "Aprueba piezas pendientes, revisa copies y deja comentarios de ajuste.",
  "Mis proyectos": "Sigue el avance por etapas, entregables y bitácora de tu equipo.",
  "Mis resultados": "Consulta métricas, análisis y capturas oficiales de tus campañas.",
  Portafolio: "Casos de éxito y referencias publicadas por NEXUS.",
  Documentos: "Contratos, briefs y archivos PDF compartidos para tu cuenta.",
  "NEXUS Insights": "Noticias, tendencias y análisis de marketing de tu agencia.",
  Facturación: "Consulta tus planes, vencimientos y enlaces de pago disponibles.",
  "Pedir nuevo trabajo": "Envía un nuevo requerimiento para iniciar en Etapa 1.",
};

const nav = [
  { name: "Inicio", icon: LayoutDashboard },
  { name: "Servicios", icon: Globe },
  { name: "Clientes", icon: Users },
  { name: "Mis publicaciones", icon: LayoutGrid },
  { name: "Mis proyectos", icon: PanelLeft },
  { name: "Mis resultados", icon: BarChart3 },
  { name: "Portafolio", icon: BriefcaseBusiness },
  { name: "Documentos", icon: FileText },
  { name: "NEXUS Insights", icon: FileText },
  { name: "Mentes Nexus", icon: Sparkles },
  { name: "Prospecting", icon: Target },
  { name: "Facturación", icon: Receipt },
  { name: "Citas", icon: Calendar },
  { name: "Pedir nuevo trabajo", icon: Plus },
];

type ReportObjective = "web_ventas" | "formulario_leads" | "whatsapp_conversaciones";

type PortfolioCase = {
  id: string;
  name: string;
  category: string;
  result: string | null;
  image_url: string | null;
  quote: string | null;
  website_url: string | null;
  fanpage_url: string | null;
  published: boolean;
};

type CompanyItem = {
  id: string;
  name: string;
  whatsapp: string | null;
  client_email: string | null;
};
type ProjectItem = {
  id: string;
  company_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  stage: number;
};
type PublicationItem = {
  id: string;
  company_id: string;
  title: string;
  media_url: string | null;
  social_network: string | null;
  publish_date: string | null;
  copy: string | null;
  status: string;
  feedback: string | null;
};
type AppointmentItem = {
  id: string;
  name: string;
  phone: string;
  scheduled_at: string;
  status?: "pendiente" | "confirmada" | string | null;
};
type BillingItem = {
  id: string;
  company_id: string;
  plan_name: string;
  amount: number;
  due_date: string;
  status: "al_dia" | "pendiente" | "vencido";
  payment_link: string | null;
};
type DocumentItem = {
  id: string;
  company_id: string | null;
  title: string;
  file_path: string;
  file_url: string;
  uploaded_by: string | null;
  created_at: string;
};

type NexusPostItem = {
  id: string;
  tag: string;
  title: string;
  body: string;
  image_url: string | null;
  image_path: string | null;
  created_at: string;
};
type ReportAttachment = {
  name: string;
  path: string;
  url: string;
  bucket?: "reportes-privados" | "report-assets";
};
type CampaignReportItem = {
  id: string;
  company_id: string;
  title: string;
  period: string | null;
  objective?: ReportObjective | null;
  reach: number | null;
  clicks: number | null;
  leads: number | null;
  sales_count?: number | null;
  revenue?: number | null;
  conversations_count?: number | null;
  cost_per_result?: number | null;
  spend: number | null;
  summary: string;
  status: "draft" | "published";
  attachments: ReportAttachment[] | null;
  created_at: string;
};

function isNexusAdmin(email?: string | null) {
  return (email ?? "").trim().toLowerCase() === ADMIN_EMAIL;
}

function normalizeWhatsAppPhone(rawPhone?: string | null) {
  const digits = (rawPhone ?? "").replace(/\D/g, "");
  if (!digits) return "";
  if (digits.length === 10 && digits.startsWith("3")) {
    return `57${digits}`;
  }
  return digits;
}

function normalizeUrl(raw?: string | null) {
  const trimmed = (raw ?? "").trim();
  if (!trimmed) return null;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function buildWhatsAppReminderUrl(
  item: BillingItem,
  companyName: string,
  companyWhatsapp?: string | null
) {
  const estadoTexto = item.status === "vencido" ? "vencido" : "próximo a vencer";
  const linkPagoTexto = item.payment_link ? `\nLink de pago: ${item.payment_link}` : "";

  const message =
    `¡Hola *${companyName}*! Te saludamos desde *NEXUS*.\n\n` +
    `Te recordamos que tu plan *"${item.plan_name}"* por valor de *$${Number(item.amount).toLocaleString()}* se encuentra *${estadoTexto}* (fecha: ${item.due_date}).\n\n` +
    `*Medios de pago disponibles:*\n` +
    `• Bre-B Nequi: @3113493386\n` +
    `• DaviPlata: @PLATA3113493386\n` +
    `• Nequi: 3113493386\n` +
    `• Ahorros Davivienda: 0570488477188913` +
    `${linkPagoTexto}\n\n` +
    `Cuando realices el pago, por favor envíanos el comprobante por este medio. Quedamos atentos, ¡un abrazo!\n` +
    `Portal: https://nexus-marketing.vercel.app`;

  const phone = normalizeWhatsAppPhone(companyWhatsapp);
  const baseUrl = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

function buildAppointmentWhatsAppUrl(ap: AppointmentItem) {
  const fechaTexto = new Date(ap.scheduled_at).toLocaleString("es-CO", {
    dateStyle: "long",
    timeStyle: "short",
  });
  const message =
    `¡Hola *${ap.name}*! Te saludamos desde *NEXUS*.\n\n` +
    `Te confirmamos que tu asesoría quedó *programada* para el *${fechaTexto}*.\n\n` +
    `Si necesitas reprogramarla, respóndenos por este medio. ¡Nos vemos pronto!`;
  const phone = normalizeWhatsAppPhone(ap.phone);
  const baseUrl = phone ? `https://wa.me/${phone}` : "https://wa.me/";
  return `${baseUrl}?text=${encodeURIComponent(message)}`;
}

function toDateKey(dateInput: Date | string) {
  const d = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatBillingStatus(status: BillingItem["status"]) {
  if (status === "al_dia") return { label: "Al día", color: "#15803d", bg: "#dcfce7" };
  if (status === "vencido") return { label: "Vencido", color: "#b91c1c", bg: "#fee2e2" };
  return { label: "Pendiente", color: "#c2410c", bg: "#ffedd5" };
}

function formatCOP(value: number) {
  return new Intl.NumberFormat("es-CO",{style:"currency",currency:"COP",maximumFractionDigits:2}).format(value);
}
function printNexusReport(id:string) {
  const node = document.getElementById("nexus-report-"+id);
  if (!node) return;
  document.body.classList.add("nx-printing");
  node.classList.add("nx-print-target");
  try { window.print(); } finally { node.classList.remove("nx-print-target"); document.body.classList.remove("nx-printing"); }
}
function objectiveLabel(obj?: ReportObjective | null) {
  if (obj === "web_ventas") return "Web / Ventas";
  if (obj === "whatsapp_conversaciones") return "WhatsApp / Conversaciones";
  return "Formulario / Clientes potenciales";
}

// Existing reports may still refer to report-assets during the controlled migration.
// Private attachments never fall back to a public URL. Temporary URLs are not persisted.
function ReportAttachmentPreview({ attachment, title, admin, onOpen }: {
  attachment: ReportAttachment;
  title: string;
  admin: boolean;
  onOpen: (image: {url: string; title: string}) => void;
}) {
  const [preview, setPreview] = useState<{url: string; privateCopy: boolean} | null>(null);
  const [loading, setLoading] = useState(true);
  const [copying, setCopying] = useState(false);
  const [message, setMessage] = useState("");
  const [refresh, setRefresh] = useState(0);
  const legacy = attachment.bucket !== REPORTS_BUCKET;

  useEffect(() => {
    let active = true;
    async function load() {
      const {data, error} = await supabase.storage.from(REPORTS_BUCKET).createSignedUrl(attachment.path, 300);
      if (!active) return;
      if (!error && data?.signedUrl) {
        setPreview({ url: data.signedUrl, privateCopy: true });
      } else if (legacy && attachment.url) {
        // Temporary backwards compatibility only for legacy records.
        setPreview({url: attachment.url, privateCopy: false});
      } else {
        setPreview(null);
      }
      setLoading(false);
    }
    setLoading(true);
    setPreview(null);
    void load();
    const interval = window.setInterval(() => { void load(); }, 240000);
    return () => { active = false; window.clearInterval(interval); };
  }, [attachment.path, attachment.url, legacy, refresh]);

  async function copyToPrivate() {
    if (!admin || !legacy || copying || !attachment.path) return;
    if (!window.confirm("¿Copiar este adjunto al almacenamiento privado? El original público se conservará hasta validar la migración.")) return;
    setCopying(true);
    setMessage("");
    try {
      const source = await supabase.storage.from(LEGACY_ASSETS_BUCKET).download(attachment.path);
      if (source.error || !source.data) throw new Error("No se pudo leer el archivo original.");
      let destination = await supabase.storage.from(REPORTS_BUCKET).download(attachment.path);
      if (destination.error || !destination.data) {
        const copy = await supabase.storage.from(LEGACY_ASSETS_BUCKET).copy(attachment.path, attachment.path, {destinationBucket: REPORTS_BUCKET});
        if (copy.error) throw new Error(copy.error.message);
        destination = await supabase.storage.from(REPORTS_BUCKET).download(attachment.path);
      }
      if (destination.error || !destination.data) throw new Error("No se pudo verificar la copia privada; el original no se ha eliminado.");
      const [a,b] = await Promise.all([source.data.arrayBuffer(),destination.data.arrayBuffer()]);
      const [hashA,hashB] = await Promise.all([crypto.subtle.digest("SHA-256",a),crypto.subtle.digest("SHA-256",b)]);
      if (!new Uint8Array(hashA).every((byte,index)=>byte===new Uint8Array(hashB)[index])) throw new Error("Las copias no coinciden. No eliminar el original.");
      setMessage("Copia privada verificada (SHA-256). Original público conservado; retirada pendiente.");
      setRefresh(n=>n+1);
    } catch (e) {
      setMessage(e instanceof Error ? e.message : "No se pudo copiar el archivo.");
    } finally {
      setCopying(false);
    }
  }

  return <figure style={{margin:0,border:"1px solid #e5e7eb",borderRadius:8,overflow:"hidden",background:"#f9fafb",minWidth:0}}>
    {loading ? <p style={{padding:10,fontSize:12}} role="status">Cargando captura…</p> :
      preview ? <div style={{position:"relative"}}>
        <img src={preview.url} alt={title} onError={()=>setPreview(null)} style={{width:"100%",height:110,objectFit:"contain",display:"block"}}/>
        <button className="nx-no-print" type="button" onClick={()=>onOpen({url:preview.url,title})} style={{position:"absolute",right:6,bottom:6,background:"#111827",color:"#fff",border:0,borderRadius:6,padding:"4px 8px",display:"inline-flex",gap:4,alignItems:"center",fontSize:12}}><ZoomIn size={14}/> Ampliar</button>
      </div> : <p style={{padding:10,fontSize:12}} role="status">No se pudo abrir esta captura. <button className="text-button" onClick={()=>setRefresh(n=>n+1)}>Reintentar</button></p>}
    {admin && <div className="nx-no-print" style={{padding:8,fontSize:12}}>
      <strong>{preview?.privateCopy ? "Acceso mediante enlace privado" : legacy ? "Adjunto anterior · migración pendiente" : "Adjunto privado"}</strong>
      {legacy && <button type="button" className="text-button" disabled={copying} onClick={copyToPrivate}>{copying ? "Verificando…" : "Copiar y verificar en privado"}</button>}
      {message && <p role="status" style={{margin:"6px 0",overflowWrap:"anywhere"}}>{message}</p>}
    </div>}
  </figure>;
}

// Full-window image viewer, shared by reports, Insights and portfolio.
function NexusImageViewer({ image, onClose }: {
  image: { url: string; title: string };
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [natural, setNatural] = useState({ width: 0, height: 0 });
  const [space, setSpace] = useState({ width: 0, height: 0 });
  const [zoom, setZoom] = useState<number | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const node = dialog.current;
    const area = viewport.current;
    if (!node || !area) return;
    node.showModal();
    const oldOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const measure = () => setSpace({ width: Math.max(1, area.clientWidth - 20), height: Math.max(1, area.clientHeight - 20) });
    const observer = new ResizeObserver(measure);
    observer.observe(area);
    measure();
    return () => {
      observer.disconnect();
      if (node.open) node.close();
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  const fit = natural.width && space.width
    ? Math.min(space.width / natural.width, space.height / natural.height)
    : 1;
  const scale = zoom ?? fit;
  const minZoom = Math.min(fit, 0.25);
  const maxZoom = Math.max(4, fit * 4);
  const ready = natural.width > 0 && space.width > 0 && !failed;
  function changeZoom(next: number | null) {
    setZoom(next === null ? null : Math.max(minZoom, Math.min(maxZoom, next)));
  }
  const control = {
    display: "inline-flex", alignItems: "center", justifyContent: "center", gap: 5,
    minHeight: 42, padding: "6px 10px", border: "1px solid #d8dde5", borderRadius: 7,
    background: "#fff", color: "#111827", fontSize: 13, fontWeight: 700, cursor: "pointer",
  } as const;

  return <dialog
    ref={dialog}
    className="nx-no-print"
    aria-labelledby="nx-image-viewer-title"
    onCancel={(event) => { event.preventDefault(); onClose(); }}
    onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}
    style={{
      width: "calc(100% - 16px)", maxWidth: "none", maxHeight: "none", height: "94dvh",
      margin: "auto", padding: 0, border: 0, borderRadius: 12, background: "#fff",
      color: "#111827", overflow: "hidden", boxShadow: "0 20px 80px #0006",
    }}
  >
    <div style={{ display: "flex", flexDirection: "column", height: "100%", minHeight: 0 }}>
      <header style={{ padding: "10px 12px", borderBottom: "1px solid #e5e7eb", display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
        <strong id="nx-image-viewer-title" style={{ flex: "1 1 180px", minWidth: 0, overflowWrap: "anywhere", fontSize: 14 }}>{image.title}</strong>
        <button type="button" onClick={onClose} aria-label="Cerrar imagen" style={{ ...control, marginLeft: "auto" }}><X size={22}/></button>
        <div role="group" aria-label="Controles de zoom" style={{ display: "flex", flex: "1 0 100%", flexWrap: "wrap", alignItems: "center", gap: 6 }}>
          <button type="button" disabled={!ready || scale <= minZoom + 0.001} onClick={() => changeZoom(scale / 1.25)} aria-label="Alejar" style={control}><Minus size={18}/></button>
          <span aria-live="polite" style={{ minWidth: 48, textAlign: "center", fontSize: 13, fontVariantNumeric: "tabular-nums" }}>{ready ? Math.round(scale * 100) + "%" : "—"}</span>
          <button type="button" disabled={!ready || scale >= maxZoom - 0.001} onClick={() => changeZoom(scale * 1.25)} aria-label="Acercar" style={control}><Plus size={18}/></button>
          <button type="button" disabled={!ready} onClick={() => changeZoom(null)} style={control}>Ajustar</button>
          <button type="button" disabled={!ready} onClick={() => changeZoom(1)} style={control}>100%</button>
          <span style={{ fontSize: 12, color: "#667085" }}>Amplía y desplaza la imagen para leer los detalles.</span>
        </div>
      </header>
      <div ref={viewport} tabIndex={0} aria-label="Área de imagen desplazable" style={{ flex: "1 1 0", minHeight: 0, minWidth: 0, overflow: "auto", overscrollBehavior: "contain", background: "#17191e", padding: 10 }}>
        {failed ? <p role="alert" style={{ color: "#fff", margin: 12 }}>No se pudo cargar la imagen. Cierra el visor y vuelve a abrirla.</p> :
          <div style={{ minWidth: "100%", minHeight: "100%", display: "flex", width: ready ? natural.width * scale : "100%", height: ready ? natural.height * scale : "100%" }}>
            <img src={image.url} alt={image.title} draggable={false}
              onLoad={(event) => setNatural({width: event.currentTarget.naturalWidth, height: event.currentTarget.naturalHeight})}
              onError={() => setFailed(true)}
              style={{ display: "block", flexShrink: 0, margin: "auto", width: ready ? natural.width * scale : "auto", height: ready ? natural.height * scale : "auto", maxWidth: ready ? "none" : "100%", maxHeight: ready ? "none" : "100%", objectFit: "contain" }}
            />
          </div>}
      </div>
    </div>
  </dialog>;
}

export default function NexusApp() {
  const [role, setRole] = useState<"Vista Pública" | "Vista Cliente" | "Vista Agencia">("Vista Pública");
  const [companyId, setCompanyId] = useState<string | null>(null);
  const [page, setPage] = useState("Inicio");
  const [filter, setFilter] = useState("Todos");
  const [chat, setChat] = useState(false);
  const [chatTab, setChatTab] = useState<"menu" | "quote" | "book">("menu");
  const [statusMsg, setStatusMsg] = useState("");
  const [selectedProject, setSelectedProject] = useState<any | null>(null);
  const [editProjectTitle, setEditProjectTitle] = useState("");
  const [editProjectDescription, setEditProjectDescription] = useState("");
  const [editProjectDueDate, setEditProjectDueDate] = useState("");
  const [editProjectClientEmail, setEditProjectClientEmail] = useState("");
  const [isSavingProject, setIsSavingProject] = useState(false);
  const [adminDrafts, setAdminDrafts] = useState<Record<string, string>>({});
  const [brokenMediaIds, setBrokenMediaIds] = useState<Record<string, boolean>>({});
  const [lightboxImage, setLightboxImage] = useState<{ url: string; title: string } | null>(null);

  // Calendar state for Citas
  const [calendarMonth, setCalendarMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedCalendarDay, setSelectedCalendarDay] = useState<string | null>(null);

  // Auth
  const [session, setSession] = useState<Session | null>(null);
  const [login, setLogin] = useState(false);
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authNotice, setAuthNotice] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Data
  const [cases, setCases] = useState<PortfolioCase[]>([]);
  const [portfolioState, setPortfolioState] = useState<"loading"|"ready"|"error">("loading");
  const [workspaceState, setWorkspaceState] = useState<"loading"|"ready"|"error">("loading");
  const dataEpoch = useRef(0);
  const [companyFilter, setCompanyFilter] = useState("all");
  const [pubFilter, setPubFilter] = useState("all");
  const [billingFilter, setBillingFilter] = useState("all");
  const [appointmentFilter, setAppointmentFilter] = useState("upcoming");
  const [docSearch, setDocSearch] = useState("");
  const [companySearch, setCompanySearch] = useState("");
  const [insightState, setInsightState] = useState<"loading"|"ready"|"error">("loading");
  const [editingCaseId, setEditingCaseId] = useState<string | null>(null);
  const [newCaseImageFile, setNewCaseImageFile] = useState<File | null>(null);
  const [savingCase, setSavingCase] = useState(false);

  const [companies, setCompanies] = useState<CompanyItem[]>([]);
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [publications, setPublications] = useState<PublicationItem[]>([]);
  const [appointments, setAppointments] = useState<AppointmentItem[]>([]);
  const [billingItems, setBillingItems] = useState<BillingItem[]>([]);
  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [reports, setReports] = useState<CampaignReportItem[]>([]);


  const [nexusPosts, setNexusPosts] = useState<NexusPostItem[]>([]);

  // Mentes Nexus form & unread alert
  const [newPostForm, setNewPostForm] = useState({
    tag: "Dato curioso",
    title: "",
    body: "",
  });
  const [newPostImage, setNewPostImage] = useState<File | null>(null);
  const [savingPost, setSavingPost] = useState(false);
  const [lastSeenMentesAt, setLastSeenMentesAt] = useState<string | null>(null);

  const mentesStorageKey = useMemo(() => {
    const id = session?.user?.id || companyId || "anon";
    return `nexus_mentes_last_seen_${id}`;
  }, [session?.user?.id, companyId]);

  useEffect(() => {
    try {
      setLastSeenMentesAt(localStorage.getItem(mentesStorageKey));
    } catch {
      setLastSeenMentesAt(null);
    }
  }, [mentesStorageKey]);

  const unreadMentesCount = useMemo(() => {
    if (role !== "Vista Cliente" || nexusPosts.length === 0) return 0;
    if (!lastSeenMentesAt) return nexusPosts.length;
    const seenTs = new Date(lastSeenMentesAt).getTime();
    return nexusPosts.filter((p) => new Date(p.created_at).getTime() > seenTs).length;
  }, [role, nexusPosts, lastSeenMentesAt]);

  useEffect(() => {
    if (page === "NEXUS Insights" && role === "Vista Cliente" && nexusPosts.length > 0) {
      const latest = nexusPosts[0].created_at;
      setLastSeenMentesAt(latest);
      try {
        localStorage.setItem(mentesStorageKey, latest);
      } catch {
        // ignore storage errors
      }
    }
  }, [page, role, nexusPosts, mentesStorageKey]);

  useEffect(() => {
    if (selectedProject) {
      setEditProjectTitle(selectedProject.title || "");
      setEditProjectDescription(selectedProject.description || "");
      setEditProjectClientEmail(selectedProject.client_email || "");
      setEditProjectDueDate(selectedProject.due_date || "");
    }
  }, [selectedProject]);

  async function handleSaveAdminComment(pubId: string) {
    const comment = (adminDrafts[pubId] ?? "").trim();
    const { error } = await supabase
      .from("publications")
      .update({ admin_comment: comment })
      .eq("id", pubId);

    if (error) {
      alert("Error al guardar el comentario: " + error.message);
      return;
    }

    setPublications((prev: any[]) =>
      prev.map((p) => (p.id === pubId ? { ...p, admin_comment: comment } : p))
    );
    alert("Comentario guardado para el cliente.");
  }

  async function handleSetProjectStage(project: ProjectItem, nextStage: number) {
    const clamped = Math.max(1, Math.min(4, nextStage));
    const { error } = await supabase
      .from("projects")
      .update({ stage: clamped })
      .eq("id", project.id);

    if (error) {
      alert("No se pudo actualizar la etapa.");
      return;
    }

    setProjects((prev) =>
      prev.map((p) => (p.id === project.id ? { ...p, stage: clamped } : p))
    );
    setSelectedProject((prev: any) =>
      prev && prev.id === project.id ? { ...prev, stage: clamped } : prev
    );
  }

  async function handleSaveProjectDetails(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject) return;
    setIsSavingProject(true);

    const payload = {
      title: editProjectTitle.trim(),
      description: editProjectDescription.trim() || null,
      due_date: editProjectDueDate || null,
      client_email: editProjectClientEmail.trim().toLowerCase() || null,
    };

    const { error } = await supabase
      .from("projects")
      .update(payload)
      .eq("id", selectedProject.id);

    setIsSavingProject(false);

    if (error) {
      alert("No se pudieron guardar los cambios del proyecto.");
      return;
    }

    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProject.id ? { ...p, ...payload } : p))
    );
    setSelectedProject((prev: any) => (prev ? { ...prev, ...payload } : null));
  }

  async function handleDeleteProject(projectId: string) {
    const ok = window.confirm(
      "¿Seguro que quieres eliminar este proyecto? Esta acción no se puede deshacer."
    );
    if (!ok) return;

    const { error } = await supabase.from("projects").delete().eq("id", projectId);

    if (error) {
      alert("No se pudo eliminar el proyecto.");
      return;
    }

    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    setSelectedProject(null);
  }

  const [newLogNote, setNewLogNote] = useState("");
  const [newTaskTitle, setNewTaskTitle] = useState("");

  async function handleAddProgressLog(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject || !newLogNote.trim()) return;

    const currentLog = Array.isArray(selectedProject.progress_log)
      ? selectedProject.progress_log
      : [];

    const entry = {
      id: Date.now().toString(),
      text: newLogNote.trim(),
      date: new Date().toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
    };

    const nextLog = [entry, ...currentLog];

    const { error } = await supabase
      .from("projects")
      .update({ progress_log: nextLog })
      .eq("id", selectedProject.id);

    if (error) {
      alert("No se pudo guardar el avance.");
      return;
    }

    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProject.id ? { ...p, progress_log: nextLog } : p))
    );
    setSelectedProject((prev: any) => (prev ? { ...prev, progress_log: nextLog } : null));
    setNewLogNote("");
  }

  async function handleAddChecklistItem(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedProject || !newTaskTitle.trim()) return;

    const currentTasks = Array.isArray(selectedProject.checklist)
      ? selectedProject.checklist
      : [];

    const task = {
      id: Date.now().toString(),
      title: newTaskTitle.trim(),
      done: false,
    };

    const nextTasks = [...currentTasks, task];

    const { error } = await supabase
      .from("projects")
      .update({ checklist: nextTasks })
      .eq("id", selectedProject.id);

    if (error) {
      alert("No se pudo agregar la tarea.");
      return;
    }

    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProject.id ? { ...p, checklist: nextTasks } : p))
    );
    setSelectedProject((prev: any) => (prev ? { ...prev, checklist: nextTasks } : null));
    setNewTaskTitle("");
  }

  async function handleToggleChecklistItem(taskId: string) {
    if (!selectedProject) return;

    const currentTasks = Array.isArray(selectedProject.checklist)
      ? selectedProject.checklist
      : [];

    const nextTasks = currentTasks.map((t: any) =>
      t.id === taskId ? { ...t, done: !t.done } : t
    );

    const { error } = await supabase
      .from("projects")
      .update({ checklist: nextTasks })
      .eq("id", selectedProject.id);

    if (error) {
      alert("No se pudo actualizar la tarea.");
      return;
    }

    setProjects((prev) =>
      prev.map((p) => (p.id === selectedProject.id ? { ...p, checklist: nextTasks } : p))
    );
    setSelectedProject((prev: any) => (prev ? { ...prev, checklist: nextTasks } : null));
  }

  // Campaign Reports (Manual Admin -> Client NEXUS branded)
  const [reportForm, setReportForm] = useState({
    company_id: "",
    title: "",
    period: "",
    objective: "formulario_leads" as ReportObjective,
    reach: "",
    clicks: "",
    leads: "",
    sales_count: "",
    revenue: "",
    conversations_count: "",
    spend: "",
    summary: "",
  });
  const [reportFiles, setReportFiles] = useState<File[]>([]);
  const [savingReport, setSavingReport] = useState(false);
  const [reportFilterCompany, setReportFilterCompany] = useState<string>("all");

  // Documents upload state
  const [docCompanyId, setDocCompanyId] = useState("");
  const [docTitle, setDocTitle] = useState("");
  const [docFile, setDocFile] = useState<File | null>(null);
  const [uploadingDoc, setUploadingDoc] = useState(false);

  // Client & Admin forms
  const [feedbackDrafts, setFeedbackDrafts] = useState<Record<string, string>>({});
  const [reqTitle, setReqTitle] = useState("");
  const [reqDesc, setReqDesc] = useState("");
  const [reqDate, setReqDate] = useState("");

  const [newCompanyName, setNewCompanyName] = useState("");
  const [newCompanyWhatsapp, setNewCompanyWhatsapp] = useState("");
  const [newCompanyEmail, setNewCompanyEmail] = useState("");
  const [newCase, setNewCase] = useState({
    name: "",
    category: "Sitios Web",
    result: "",
    image_url: "",
    quote: "",
    website_url: "",
    fanpage_url: "",
  });
  const [newProject, setNewProject] = useState({
    company_id: "",
    title: "",
    description: "",
    due_date: "",
    stage: 1,
  });
  const [newPub, setNewPub] = useState({
    company_id: "",
    title: "",
    social_network: "Instagram",
    publish_date: "",
    copy: "",
    media_url: "",
  });
  const [newBilling, setNewBilling] = useState({
    company_id: "",
    plan_name: "",
    amount: "",
    due_date: "",
    status: "pendiente" as BillingItem["status"],
    payment_link: "",
  });

  // Chat quote & booking
  const [quoteService, setQuoteService] = useState("Sitio Web Corporativo");
  const [quoteTier, setQuoteTier] = useState("Básico");
  const [apptName, setApptName] = useState("");
  const [apptPhone, setApptPhone] = useState("");
  const [apptDate, setApptDate] = useState("");

  const loadInsights = useCallback(async () => {
    setInsightState("loading");
    const { data, error } = await supabase.from("nexus_posts").select("*").order("created_at", { ascending: false });
    setNexusPosts(error ? [] : (data || []) as NexusPostItem[]);
    setInsightState(error ? "error" : "ready");
  }, []);
  useEffect(() => {
    if (session && role !== "Vista Pública") void loadInsights();
    else { setNexusPosts([]); setInsightState("loading"); }
  }, [session, role, loadInsights]);

  const loadPortfolio = useCallback(async () => {
    setPortfolioState("loading");
    const query = supabase.from("portfolio_cases").select("*");
    const { data, error } = await (role === "Vista Agencia" ? query : query.eq("published", true)).order("created_at", { ascending: false });
    if (!error) {
      setCases((data as PortfolioCase[]) || []);
      setPortfolioState("ready");
    } else { setCases([]); setPortfolioState("error"); }
  }, [role]);

  const loadWorkspaceData = useCallback(
    async (activeRole: string, activeCompanyId: string | null) => {
      const epoch = ++dataEpoch.current;
      setWorkspaceState("loading");
      if (activeRole === "Vista Agencia") {
        const [coRes, prRes, puRes, apRes, biRes, doRes, repRes] = await Promise.all([
          supabase
            .from("companies")
            .select("id, name, whatsapp, client_email")
            .order("created_at", { ascending: true }),
          supabase.from("projects").select("*").order("created_at", { ascending: false }),
          supabase.from("publications").select("*").order("created_at", { ascending: false }),
          supabase.from("appointments").select("*").order("scheduled_at", { ascending: true }),
          supabase.from("billing").select("*").order("due_date", { ascending: true }),
          supabase.from("documents").select("*").order("created_at", { ascending: false }),
          supabase
            .from("campaign_reports")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);
        if (epoch !== dataEpoch.current) return;
        setWorkspaceState([coRes,prRes,puRes,apRes,biRes,doRes,repRes].some(r=>r.error) ? "error" : "ready");
        if (coRes.data) {
          setCompanies(coRes.data);
          if (coRes.data[0]) {
            const firstId = coRes.data[0].id;
            setNewProject((prev) => ({ ...prev, company_id: prev.company_id || firstId }));
            setNewPub((prev) => ({ ...prev, company_id: prev.company_id || firstId }));
            setNewBilling((prev) => ({ ...prev, company_id: prev.company_id || firstId }));
            setReportForm((prev) => ({ ...prev, company_id: prev.company_id || firstId }));
            setDocCompanyId((prev) => prev || firstId);
          }
        }
        if (prRes.data) setProjects(prRes.data);
        if (puRes.data) setPublications(puRes.data);
        if (apRes.data) setAppointments(apRes.data);
        if (!biRes.error && biRes.data) setBillingItems(biRes.data);
        if (!doRes.error && doRes.data) setDocuments(doRes.data);
        if (!repRes.error && repRes.data) setReports(repRes.data as CampaignReportItem[]);
      } else if (activeRole === "Vista Cliente" && activeCompanyId) {
        const [coRes, prRes, puRes, biRes, doRes, repRes] = await Promise.all([
          supabase
            .from("companies")
            .select("id, name, whatsapp, client_email")
            .eq("id", activeCompanyId),
          supabase
            .from("projects")
            .select("*")
            .eq("company_id", activeCompanyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("publications")
            .select("*")
            .eq("company_id", activeCompanyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("billing")
            .select("*")
            .eq("company_id", activeCompanyId)
            .order("due_date", { ascending: true }),
          supabase
            .from("documents")
            .select("*")
            .eq("company_id", activeCompanyId)
            .order("created_at", { ascending: false }),
          supabase
            .from("campaign_reports")
            .select("*")
            .eq("company_id", activeCompanyId)
            .eq("status", "published")
            .order("created_at", { ascending: false }),
        ]);
        if (epoch !== dataEpoch.current) return;
        setWorkspaceState([coRes,prRes,puRes,biRes,doRes,repRes].some(r=>r.error) ? "error" : "ready");
        setCompanies(coRes.data || []);

        let clientProjects = prRes.data || [];
        const clientEmail = (session?.user?.email || coRes.data?.[0]?.client_email || "")
          .trim()
          .toLowerCase();

        if (clientEmail) {
          const { data: emailProjects } = await supabase
            .from("projects")
            .select("*")
            .ilike("client_email", clientEmail)
            .order("created_at", { ascending: false });

          if (epoch !== dataEpoch.current) return;
          if (emailProjects?.length) {
            const mergedMap = new Map();
            for (const p of [...clientProjects, ...emailProjects.filter(p => p.company_id === activeCompanyId || (!p.company_id && (p.client_email || "").trim().toLowerCase() === clientEmail))]) {
              mergedMap.set(p.id, p);
            }
            clientProjects = Array.from(mergedMap.values());
          }
        }

        if (epoch !== dataEpoch.current) return;
        setProjects(clientProjects);
        setPublications(puRes.data || []);
        setBillingItems(biRes.data || []);
        setDocuments(doRes.data || []);
        setReports((repRes.data || []) as CampaignReportItem[]);
      }
    },
    [session?.user?.email]
  );

  useEffect(() => {
    loadPortfolio();
  }, [loadPortfolio]);

  useEffect(() => {
    let active = true;
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      setSession(next);
      if (!next) {
        ++dataEpoch.current;
        setCompanies([]); setProjects([]); setPublications([]); setAppointments([]); setBillingItems([]); setDocuments([]); setReports([]); setNexusPosts([]);
        setSelectedProject(null); setLightboxImage(null); setCompanyFilter("all"); setPubFilter("all"); setDocSearch(""); setCompanySearch(""); setStatusMsg("");
        setRole("Vista Pública");
        setCompanyId(null);
        setAuthError("");
      }
    });
    supabase.auth.getSession().then(({ data }) => {
      if (active) setSession(data.session);
    });
    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!session) return;
    let active = true;

    async function syncMembership() {
      const currentUser = session!.user;
      const { data, error } = await supabase
        .from("memberships")
        .select("role, company_id")
        .eq("user_id", currentUser.id);

      if (!active) return;

      if (isNexusAdmin(currentUser.email)) {
        setAuthError("");
        setRole("Vista Agencia");
        setCompanyId(null);
        await loadWorkspaceData("Vista Agencia", null);
        return;
      }

      if (error || !data?.length) {
        const normalizedEmail = (currentUser.email || "").trim().toLowerCase();

        if (normalizedEmail) {
          const { data: matchedCompanies, error: companyError } = await supabase
            .from("companies")
            .select("id, client_email")
            .ilike("client_email", normalizedEmail);

          if (!active) return;

          const matchedCompany = matchedCompanies?.find(
            (c) => (c.client_email || "").trim().toLowerCase() === normalizedEmail
          );

          if (!companyError && matchedCompany?.id) {
            setAuthError("");
            setRole("Vista Cliente");
            setCompanyId(matchedCompany.id);
            await loadWorkspaceData("Vista Cliente", matchedCompany.id);
            return;
          }
        }

        setAuthError("Tu cuenta aún no tiene empresa o rol asignado en NEXUS.");
        setRole("Vista Pública");
        setCompanyId(null);
        return;
      }

      const adminRow = data.find((m) => m.role === "admin");
      if (adminRow) {
        setAuthError("");
        setRole("Vista Agencia");
        setCompanyId(null);
        await loadWorkspaceData("Vista Agencia", null);
      } else {
        const clientCompany = data[0].company_id;
        setAuthError("");
        setRole("Vista Cliente");
        setCompanyId(clientCompany);
        await loadWorkspaceData("Vista Cliente", clientCompany);
      }
    }

    syncMembership();
    return () => {
      active = false;
    };
  }, [session, loadWorkspaceData]);

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError("");
    setAuthNotice("");
    setSubmitting(true);
    const cleanEmail = email.trim().toLowerCase();

    try {
      if (authMode === "login") {
        const { error } = await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError("No se pudo iniciar sesión. Verifica tu correo y contraseña.");
          return;
        }
        setPassword("");
        setLogin(false);
      } else {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
        });
        if (error) {
          setAuthError(error.message || "No se pudo crear la cuenta.");
          return;
        }
        setPassword("");
        if (data.session) {
          setLogin(false);
        } else {
          setAuthNotice("Cuenta creada. Confirma tu correo si aplica y luego inicia sesión.");
          setAuthMode("login");
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleCreateNexusPost(e: React.FormEvent) {
    e.preventDefault();
    if (role !== "Vista Agencia") return;
    if (!newPostForm.title.trim() || !newPostForm.body.trim()) {
      setStatusMsg("Completa el título y el texto de la publicación en NEXUS Insights.");
      return;
    }

    setSavingPost(true);
    try {
      let imageUrl: string | null = null;
      let imagePath: string | null = null;

      if (newPostImage) {
        const safeName = newPostImage.name
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, "-")
          .replace(/-+/g, "-");
        const path = `mentes-nexus/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("report-assets")
          .upload(path, newPostImage, {
            contentType: newPostImage.type || "image/png",
            upsert: false,
          });

        if (uploadError) {
          setStatusMsg("Error subiendo imagen de NEXUS Insights: " + uploadError.message);
          return;
        }

        const { data: pubData } = supabase.storage.from("report-assets").getPublicUrl(path);
        imageUrl = pubData.publicUrl;
        imagePath = path;
      }

      const { error } = await supabase.from("nexus_posts").insert({
        tag: newPostForm.tag,
        title: newPostForm.title.trim(),
        body: newPostForm.body.trim(),
        image_url: imageUrl,
        image_path: imagePath,
      });

      if (error) {
        setStatusMsg("Error guardando en NEXUS Insights: " + error.message);
        return;
      }

      setNewPostForm({ tag: "Dato curioso", title: "", body: "" });
      setNewPostImage(null);
      setStatusMsg("Publicación añadida a NEXUS Insights. Los clientes verán la alerta de novedad.");
      await loadInsights();
    } finally {
      setSavingPost(false);
    }
  }

  async function handleDeleteNexusPost(post: NexusPostItem) {
    if (!window.confirm(`¿Eliminar la publicación "${post.title}" de NEXUS Insights?`)) return;

    const { error } = await supabase.from("nexus_posts").delete().eq("id", post.id);
    if (error) {
      setStatusMsg("Error al eliminar publicación: " + error.message);
      return;
    }

    if (post.image_path) await supabase.storage.from("report-assets").remove([post.image_path]);
    setNexusPosts((prev) => prev.filter((p) => p.id !== post.id));
    setStatusMsg("Publicación eliminada de NEXUS Insights.");
  }

  async function handleSaveReport(targetStatus: "draft" | "published") {
    const targetCompanyId = reportForm.company_id || companies[0]?.id;
    if (!targetCompanyId) {
      setStatusMsg("Selecciona una empresa cliente antes de guardar el reporte.");
      return;
    }
    if (!reportForm.title.trim() || !reportForm.summary.trim()) {
      setStatusMsg("Completa el título y el resumen ejecutivo de NEXUS.");
      return;
    }

    setSavingReport(true);
    try {
      const uploadedAttachments: ReportAttachment[] = [];

      for (const file of reportFiles) {
        const safeName = file.name
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, "-")
          .replace(/-+/g, "-");
        const filePath = `${targetCompanyId}/${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from(REPORTS_BUCKET)
          .upload(filePath, file, {
            contentType: file.type || "image/png",
            upsert: false,
          });

        if (uploadError) {
          setStatusMsg("Error subiendo captura: " + uploadError.message);
          return;
        }

        uploadedAttachments.push({
          name: file.name,
          path: filePath,
          url: "",
          bucket: REPORTS_BUCKET,
        });
      }

      const spendNum = reportForm.spend ? Number(reportForm.spend) : null;
      const salesNum = reportForm.sales_count ? Number(reportForm.sales_count) : null;
      const leadsNum = reportForm.leads ? Number(reportForm.leads) : null;
      const convNum = reportForm.conversations_count ? Number(reportForm.conversations_count) : null;

      const primaryCount =
        reportForm.objective === "web_ventas"
          ? salesNum
          : reportForm.objective === "whatsapp_conversaciones"
          ? convNum
          : leadsNum;

      const computedCostPerResult =
        spendNum && primaryCount && primaryCount > 0
          ? Number((spendNum / primaryCount).toFixed(2))
          : null;

      const payload = {
        company_id: targetCompanyId,
        title: reportForm.title.trim(),
        period: reportForm.period.trim() || null,
        objective: reportForm.objective,
        reach: reportForm.reach ? Number(reportForm.reach) : null,
        clicks: reportForm.clicks ? Number(reportForm.clicks) : null,
        leads: leadsNum,
        sales_count: salesNum,
        revenue: reportForm.revenue ? Number(reportForm.revenue) : null,
        conversations_count: convNum,
        cost_per_result: computedCostPerResult,
        spend: spendNum,
        summary: reportForm.summary.trim(),
        status: targetStatus,
        attachments: uploadedAttachments,
      };

      const { error } = await supabase.from("campaign_reports").insert(payload);
      if (error) {
        setStatusMsg("Error guardando reporte en Supabase: " + error.message);
        return;
      }

      setReportForm((prev) => ({
        ...prev,
        title: "",
        period: "",
        reach: "",
        clicks: "",
        leads: "",
        sales_count: "",
        revenue: "",
        conversations_count: "",
        spend: "",
        summary: "",
      }));
      setReportFiles([]);
      setStatusMsg(
        targetStatus === "published"
          ? "Reporte publicado en Mis resultados del cliente bajo la marca NEXUS."
          : "Reporte guardado como borrador."
      );
      await loadWorkspaceData(role, companyId);
    } finally {
      setSavingReport(false);
    }
  }

  async function handleToggleReportStatus(rep: CampaignReportItem) {
    const nextStatus: "draft" | "published" =
      rep.status === "published" ? "draft" : "published";
    const { error } = await supabase
      .from("campaign_reports")
      .update({ status: nextStatus })
      .eq("id", rep.id);

    if (error) {
      setStatusMsg("Error actualizando estado: " + error.message);
      return;
    }

    setStatusMsg(
      nextStatus === "published"
        ? `Reporte "${rep.title}" publicado para el cliente.`
        : `Reporte "${rep.title}" movido a borrador.`
    );
    await loadWorkspaceData(role, companyId);
  }

  async function handleDeleteReport(rep: CampaignReportItem) {
    if (!window.confirm(`¿Eliminar el reporte "${rep.title}"?`)) return;

    const { error } = await supabase.from("campaign_reports").delete().eq("id", rep.id);
    if (error) {
      setStatusMsg("Error al eliminar reporte: " + error.message);
      return;
    }

    const attachments = Array.isArray(rep.attachments) ? rep.attachments : [];
    const privatePaths = attachments.filter(a=>a.bucket===REPORTS_BUCKET).map(a=>a.path).filter(Boolean);
    const legacyPaths = attachments.filter(a=>a.bucket!==REPORTS_BUCKET).map(a=>a.path).filter(Boolean);
    let cleanupError = false;
    for (const [bucket, paths] of [[REPORTS_BUCKET,privatePaths],[LEGACY_ASSETS_BUCKET,legacyPaths]] as const) {
      if (paths.length) {
        const result = await supabase.storage.from(bucket).remove(paths);
        if (result.error) cleanupError = true;
      }
    }
    setReports((prev) => prev.filter((r) => r.id !== rep.id));
    setStatusMsg(cleanupError ? "Reporte eliminado; algunos archivos requieren limpieza manual." : "Reporte eliminado.");
  }

  async function handlePublicationDecision(pubId: string, decision: "Aprobado" | "Cambios solicitados") {
    const comment = (feedbackDrafts[pubId] ?? "").trim();
    const { error } = await supabase
      .from("publications")
      .update({
        status: decision,
        feedback: comment || (decision === "Aprobado" ? "Aprobado por el cliente." : "Solicito ajustes."),
      })
      .eq("id", pubId);

    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setStatusMsg(`Publicación marcada como "${decision}".`);
    await loadWorkspaceData(role, companyId);
  }

  async function handleClientRequest(e: React.FormEvent) {
    e.preventDefault();
    if (!companyId || !reqTitle.trim()) return;
    const { error } = await supabase.from("projects").insert({
      company_id: companyId,
      title: reqTitle.trim(),
      description: reqDesc.trim() || null,
      due_date: reqDate || null,
      stage: 1,
    });
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setReqTitle("");
    setReqDesc("");
    setReqDate("");
    setStatusMsg("Solicitud enviada. Quedó registrada en Etapa 1.");
    setPage("Mis proyectos");
    await loadWorkspaceData(role, companyId);
  }

  async function handleCreateCompany(e: React.FormEvent) {
    e.preventDefault();
    if (!newCompanyName.trim()) return;
    const cleanWhatsapp = newCompanyWhatsapp.trim() || null;
    const cleanEmail = newCompanyEmail.trim().toLowerCase() || null;
    const { error } = await supabase
      .from("companies")
      .insert({ name: newCompanyName.trim(), whatsapp: cleanWhatsapp, client_email: cleanEmail });
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setNewCompanyName("");
    setNewCompanyWhatsapp("");
    setNewCompanyEmail("");
    setStatusMsg("Empresa cliente creada.");
    await loadWorkspaceData(role, companyId);
  }

  async function handleDeleteCompany(id: string, name: string) {
    if (
      !window.confirm(
        `¿Eliminar la empresa "${name}"? Esto también podría borrar sus proyectos, publicaciones y cobros asociados.`
      )
    )
      return;
    const { error } = await supabase.from("companies").delete().eq("id", id);
    if (error) {
      setStatusMsg("Error al eliminar empresa: " + error.message);
      return;
    }
    setStatusMsg(`Empresa "${name}" eliminada.`);
    await loadWorkspaceData(role, companyId);
  }

  function handleStartEditCase(c: PortfolioCase) {
    setEditingCaseId(c.id);
    setNewCase({
      name: c.name || "",
      category: c.category || "Sitios Web",
      result: c.result || "",
      image_url: c.image_url || "",
      quote: c.quote || "",
      website_url: c.website_url || "",
      fanpage_url: c.fanpage_url || "",
    });
    setNewCaseImageFile(null);
  }

  function handleResetCaseForm() {
    setEditingCaseId(null);
    setNewCase({
      name: "",
      category: "Sitios Web",
      result: "",
      image_url: "",
      quote: "",
      website_url: "",
      fanpage_url: "",
    });
    setNewCaseImageFile(null);
  }

  async function handleCreateCase(e: React.FormEvent) {
    e.preventDefault();
    if (!newCase.name.trim()) return;

    setSavingCase(true);
    try {
      let finalImageUrl = normalizeUrl(newCase.image_url);

      if (newCaseImageFile) {
        const safeName = newCaseImageFile.name
          .toLowerCase()
          .replace(/[^a-z0-9._-]/g, "-")
          .replace(/-+/g, "-");
        const filePath = `portafolio/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("report-assets")
          .upload(filePath, newCaseImageFile, {
            contentType: newCaseImageFile.type || "image/png",
            upsert: false,
          });

        if (uploadError) {
          setStatusMsg("Error subiendo imagen del portafolio: " + uploadError.message);
          return;
        }

        const { data: pubData } = supabase.storage
          .from("report-assets")
          .getPublicUrl(filePath);
        finalImageUrl = pubData.publicUrl;
      }

      const payload = {
        name: newCase.name.trim(),
        category: newCase.category,
        result: newCase.result.trim() || null,
        image_url:
          finalImageUrl ||
          "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=900&q=80",
        quote: newCase.quote.trim() || null,
        website_url: normalizeUrl(newCase.website_url),
        fanpage_url: normalizeUrl(newCase.fanpage_url),
        published: true,
      };

      const { error } = editingCaseId
        ? await supabase.from("portfolio_cases").update(payload).eq("id", editingCaseId)
        : await supabase.from("portfolio_cases").insert(payload);

      if (error) {
        setStatusMsg("Error Supabase: " + error.message);
        return;
      }

      setStatusMsg(
        editingCaseId
          ? "Caso actualizado en el portafolio público."
          : "Caso agregado al portafolio público."
      );
      handleResetCaseForm();
      await loadPortfolio();
    } finally {
      setSavingCase(false);
    }
  }

  async function handleDeleteCase(id: string) {
    if (!window.confirm("¿Eliminar este caso del portafolio?")) return;
    const { error } = await supabase.from("portfolio_cases").delete().eq("id", id);
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    if (editingCaseId === id) handleResetCaseForm();
    setStatusMsg("Caso eliminado del portafolio.");
    await loadPortfolio();
  }

  async function handleCreateProject(e: React.FormEvent) {
    e.preventDefault();
    if (!newProject.company_id || !newProject.title.trim()) return;
    const { error } = await supabase.from("projects").insert({
      company_id: newProject.company_id,
      title: newProject.title.trim(),
      description: newProject.description.trim() || null,
      due_date: newProject.due_date || null,
      stage: Number(newProject.stage) || 1,
    });
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setNewProject((prev) => ({ ...prev, title: "", description: "", due_date: "", stage: 1 }));
    setStatusMsg("Proyecto creado.");
    await loadWorkspaceData(role, companyId);
  }

  async function handleAdvanceStage(proj: ProjectItem) {
    const nextStage = proj.stage < 4 ? proj.stage + 1 : 4;
    const { error } = await supabase.from("projects").update({ stage: nextStage }).eq("id", proj.id);
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setStatusMsg(`Proyecto "${proj.title}" actualizado a etapa ${nextStage}.`);
    await loadWorkspaceData(role, companyId);
  }

  async function handleCreatePub(e: React.FormEvent) {
    e.preventDefault();
    if (!newPub.company_id || !newPub.title.trim()) return;
    const { error } = await supabase.from("publications").insert({
      company_id: newPub.company_id,
      title: newPub.title.trim(),
      social_network: newPub.social_network,
      publish_date: newPub.publish_date || null,
      copy: newPub.copy.trim() || null,
      media_url: newPub.media_url.trim() || null,
      status: "Pendiente",
    });
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setNewPub((prev) => ({ ...prev, title: "", publish_date: "", copy: "", media_url: "" }));
    setStatusMsg("Publicación enviada a aprobación del cliente.");
    await loadWorkspaceData(role, companyId);
  }

  async function handleDeletePub(pubId: string) {
    if (!confirm("¿Seguro que quieres eliminar esta publicación?")) return;
    const { error } = await supabase.from("publications").delete().eq("id", pubId);
    if (error) {
      setStatusMsg("Error al eliminar: " + error.message);
      return;
    }
    setPublications((prev) => prev.filter((p) => p.id !== pubId));
    setStatusMsg("Publicación eliminada.");
  }

  async function handleCreateBilling(e: React.FormEvent) {
    e.preventDefault();
    const numericAmount = Number(newBilling.amount);
    if (
      !newBilling.company_id ||
      !newBilling.plan_name.trim() ||
      !numericAmount ||
      !newBilling.due_date
    )
      return;

    const { error } = await supabase.from("billing").insert({
      company_id: newBilling.company_id,
      plan_name: newBilling.plan_name.trim(),
      amount: numericAmount,
      due_date: newBilling.due_date,
      status: newBilling.status,
      payment_link: newBilling.payment_link.trim() || null,
    });

    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setNewBilling((prev) => ({
      ...prev,
      plan_name: "",
      amount: "",
      due_date: "",
      status: "pendiente",
      payment_link: "",
    }));
    setStatusMsg("Cobro registrado en Facturación.");
    await loadWorkspaceData(role, companyId);
  }

  async function handleMarkBillingPaid(id: string) {
    const { error } = await supabase.from("billing").update({ status: "al_dia" }).eq("id", id);
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setStatusMsg("Estado de facturación actualizado a Al día.");
    await loadWorkspaceData(role, companyId);
  }

  async function handleConfirmAppointment(ap: AppointmentItem) {
    const { error } = await supabase
      .from("appointments")
      .update({ status: "confirmada" })
      .eq("id", ap.id);

    if (error) {
      setStatusMsg("No se pudo confirmar la cita en Supabase: " + error.message);
      return;
    }

    setAppointments((prev) =>
      prev.map((item) => (item.id === ap.id ? { ...item, status: "confirmada" } : item))
    );
    setStatusMsg(`Cita de ${ap.name} marcada como confirmada.`);
  }

  async function handleDeleteAppointment(id: string) {
    if (!window.confirm("¿Eliminar esta cita agendada?")) return;
    const { error } = await supabase.from("appointments").delete().eq("id", id);
    if (error) {
      setStatusMsg("Error al eliminar cita: " + error.message);
      return;
    }
    setAppointments((prev) => prev.filter((a) => a.id !== id));
    setStatusMsg("Cita eliminada.");
  }

  async function handleUploadDocument(e: React.FormEvent) {
    e.preventDefault();
    if (!docFile) {
      setStatusMsg("Selecciona un archivo PDF antes de subir.");
      return;
    }
    const isPdf =
      docFile.type === "application/pdf" || docFile.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      setStatusMsg("Solo se permiten archivos PDF.");
      return;
    }

    const targetCompanyId =
      role === "Vista Agencia" ? docCompanyId || companies[0]?.id || null : companyId;

    setUploadingDoc(true);
    try {
      const safeName = docFile.name
        .toLowerCase()
        .replace(/[^a-z0-9._-]/g, "-")
        .replace(/-+/g, "-");
      const folder = targetCompanyId || "general";
      const filePath = `${folder}/${Date.now()}-${safeName}`;

      const { error: uploadError } = await supabase.storage
        .from(DOCUMENTS_BUCKET)
        .upload(filePath, docFile, {
          contentType: "application/pdf",
          upsert: false,
        });

      if (uploadError) {
        setStatusMsg("Error al subir PDF: " + uploadError.message);
        return;
      }

      const { data: pubData } = supabase.storage
        .from(DOCUMENTS_BUCKET)
        .getPublicUrl(filePath);

      const { error: dbError } = await supabase.from("documents").insert({
        company_id: targetCompanyId,
        title: docTitle.trim() || docFile.name.replace(/\.pdf$/i, ""),
        file_path: filePath,
        file_url: pubData.publicUrl,
        uploaded_by: session?.user?.email ?? null,
      });

      if (dbError) {
        setStatusMsg("PDF subido, pero falló el registro: " + dbError.message);
        return;
      }

      setDocTitle("");
      setDocFile(null);
      setStatusMsg("Documento PDF subido correctamente.");
      await loadWorkspaceData(role, companyId);
    } finally {
      setUploadingDoc(false);
    }
  }

  async function handleOpenDocument(doc: DocumentItem) {
    const { data: signed, error } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .createSignedUrl(doc.file_path, 120);

    const targetUrl = !error && signed?.signedUrl ? signed.signedUrl : doc.file_url;
    window.open(targetUrl, "_blank", "noopener,noreferrer");
  }

  async function handleDeleteDocument(doc: DocumentItem) {
    if (!window.confirm(`¿Eliminar el documento "${doc.title}"?`)) return;

    const { error: storageError } = await supabase.storage
      .from(DOCUMENTS_BUCKET)
      .remove([doc.file_path]);

    if (storageError) {
      setStatusMsg("Error al borrar archivo: " + storageError.message);
      return;
    }

    const { error: dbError } = await supabase.from("documents").delete().eq("id", doc.id);
    if (dbError) {
      setStatusMsg("Error al borrar registro: " + dbError.message);
      return;
    }

    setDocuments((prev) => prev.filter((d) => d.id !== doc.id));
    setStatusMsg("Documento eliminado.");
  }

  async function handleBookAppointment(e: React.FormEvent) {
    e.preventDefault();
    if (!apptName.trim() || !apptPhone.trim() || !apptDate) return;
    const { error } = await supabase.from("appointments").insert({
      name: apptName.trim(),
      phone: apptPhone.trim(),
      scheduled_at: new Date(apptDate).toISOString(),
      status: "pendiente",
    });
    if (error) {
      setStatusMsg("Error Supabase: " + error.message);
      return;
    }
    setApptName("");
    setApptPhone("");
    setApptDate("");
    setStatusMsg("Asesoría agendada con NEXUS.");
    setChatTab("menu");
    if (role === "Vista Agencia") {
      await loadWorkspaceData(role, companyId);
    }
  }

  const displayedPubs = publications.filter(p => (role !== "Vista Agencia" || companyFilter === "all" || p.company_id === companyFilter) && (pubFilter === "all" || p.status === pubFilter));
  const displayedProjects = projects.filter(p => role !== "Vista Agencia" || companyFilter === "all" || p.company_id === companyFilter);
  const displayedDocs = documents.filter(d => (role !== "Vista Agencia" || companyFilter === "all" || d.company_id === companyFilter) && d.title.toLowerCase().includes(docSearch.toLowerCase()));
  const displayedBills = billingItems.filter(b => (role !== "Vista Agencia" || companyFilter === "all" || b.company_id === companyFilter) && (billingFilter === "all" || b.status === billingFilter));
  const billingPicker = () => <label className="nx-filter">Estado<select value={billingFilter} onChange={e=>setBillingFilter(e.target.value)}><option value="all">Todos</option><option value="pendiente">Pendiente</option><option value="vencido">Vencido</option><option value="al_dia">Al día</option></select></label>;
  const billingSummary = () => <div className="nx-kpi-grid">{[{label:"Pendiente",status:"pendiente"},{label:"Vencido",status:"vencido"},{label:"Al día",status:"al_dia"}].map(({label,status})=><div className="nx-mini" key={status}><small>{label} · registros</small><strong>{workspaceState==="ready"?billingItems.filter(b=>b.status===status).length:"—"}</strong></div>)}</div>;
  const companyPicker = () => <label className="nx-filter">Empresa<select value={companyFilter} onChange={e=>setCompanyFilter(e.target.value)}><option value="all">Todas las empresas</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>;
  const publicationPicker = () => <label className="nx-filter">Estado<select value={pubFilter} onChange={e=>setPubFilter(e.target.value)}><option value="all">Todos</option>{["Pendiente","Aprobado","Cambios solicitados"].map(v=><option key={v}>{v}</option>)}</select></label>;
  const companyNameMap = Object.fromEntries(companies.map((c) => [c.id, c.name]));
  const companyWhatsappMap = Object.fromEntries(companies.map((c) => [c.id, c.whatsapp]));

  const filteredAdminReports =
    reportFilterCompany === "all"
      ? reports
      : reports.filter((r) => r.company_id === reportFilterCompany);

  const publicCases = cases.filter(c => c.published);

  const clientCompanyName = useMemo(() => {
    if (role !== "Vista Cliente") return null;
    const matched =
      companies.find((c) => c.id === companyId) ||
      companies.find(
        (c) =>
          (c.client_email || "").trim().toLowerCase() ===
          (session?.user?.email || "").trim().toLowerCase()
      ) ||
      companies[0];
    return matched?.name?.trim() || null;
  }, [role, companies, companyId, session?.user?.email]);

  const visibleNav = useMemo(() => nav.filter(item => {
    if (role === "Vista Pública") return ["Inicio", "Servicios", "Portafolio"].includes(item.name);
    if (role === "Vista Cliente") return !["Servicios","Clientes","Citas","Mentes Nexus","Prospecting"].includes(item.name);
    return !["Servicios","Pedir nuevo trabajo"].includes(item.name);
  }), [role]);
  useEffect(() => {
    if (!visibleNav.some(item => item.name === page)) setPage("Inicio");
  }, [visibleNav, page]);
  const mobileNavItems = visibleNav;
  const go = (name: string) => { setPage(name); setSelectedProject(null); window.scrollTo({top:0,behavior:"instant"}); };

  // Calendar calculations
  const appointmentsByDay = useMemo(() => {
    const map: Record<string, AppointmentItem[]> = {};
    for (const ap of appointments) {
      const key = toDateKey(ap.scheduled_at);
      if (!map[key]) map[key] = [];
      map[key].push(ap);
    }
    return map;
  }, [appointments]);

  const calendarGridDays = useMemo(() => {
    const year = calendarMonth.getFullYear();
    const month = calendarMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const startWeekday = (firstDay.getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<Date | null> = [];
    for (let i = 0; i < startWeekday; i++) cells.push(null);
    for (let d = 1; d <= daysInMonth; d++) cells.push(new Date(year, month, d));
    return cells;
  }, [calendarMonth]);

  const visibleAppointments = selectedCalendarDay
    ? appointmentsByDay[selectedCalendarDay] || []
    : appointments.filter(ap => appointmentFilter === "all" || (appointmentFilter === "upcoming" ? new Date(ap.scheduled_at) >= new Date() : new Date(ap.scheduled_at) < new Date()));

  const renderMentesNexusPosts = (isAdminView: boolean) => {
    if (insightState === "loading") return <p role="status">Cargando noticias de NEXUS…</p>;
    if (insightState === "error") return <div className="case-card nx-workspace-empty"><h3>No pudimos consultar las noticias.</h3><p>Revisa los permisos de lectura o vuelve a intentarlo.</p><button className="primary" onClick={loadInsights}>Actualizar</button></div>;
    if (nexusPosts.length === 0) return <div className="case-card nx-workspace-empty"><h3>Próximamente, nuevas noticias</h3><p>Las publicaciones de NEXUS aparecerán aquí cuando estén disponibles.</p></div>;
    return (
      <div className="case-grid">
        {nexusPosts.map((post) => (
          <article key={post.id} className="case-card" style={{ padding: 18 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                gap: 8,
              }}
            >
              <span className="badge">{post.tag}</span>
              <span style={{ fontSize: 11, color: "#666" }}>
                {new Date(post.created_at).toLocaleDateString("es-CO")}
              </span>
            </div>
            {post.image_url && (
              <button
                type="button"
                onClick={() => setLightboxImage({ url: post.image_url!, title: post.title })}
                style={{
                  width: "100%",
                  padding: 0,
                  marginTop: 10,
                  border: "1px solid #e5e7eb",
                  borderRadius: 8,
                  overflow: "hidden",
                  background: "#f9fafb",
                  cursor: "pointer",
                }}
              >
                <img
                  src={post.image_url}
                  alt={post.title}
                  style={{ width: "100%", height: 180, objectFit: "cover", display: "block" }}
                />
              </button>
            )}
            <h3 style={{ marginTop: 10 }}>{post.title}</h3>
            <p style={{ whiteSpace: "pre-line", fontSize: 13, lineHeight: 1.5 }}>{post.body}</p>
            {isAdminView && (
              <div style={{ marginTop: 10 }}>
                <button
                  type="button"
                  onClick={() => handleDeleteNexusPost(post)}
                  style={{
                    background: "#fef2f2",
                    color: "#b91c1c",
                    border: "1px solid #fecaca",
                    borderRadius: 8,
                    padding: "6px 12px",
                    fontSize: 12,
                    cursor: "pointer",
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 6,
                  }}
                >
                  <Trash2 size={14} /> Eliminar publicación
                </button>
              </div>
            )}
          </article>
        ))}
      </div>
    );
  };

  const renderReportCard = (rep: CampaignReportItem, isAdminView: boolean) => {
    const attachments = Array.isArray(rep.attachments) ? rep.attachments : [];
    const clientLabel = companyNameMap[rep.company_id] || "Cliente NEXUS";
    const obj: ReportObjective = rep.objective || "formulario_leads";

    const primaryMetric =
      obj === "web_ventas"
        ? {
            label: "Ventas",
            value: rep.sales_count != null ? Number(rep.sales_count).toLocaleString() : "—",
          }
        : obj === "whatsapp_conversaciones"
        ? {
            label: "Conversaciones",
            value:
              rep.conversations_count != null
                ? Number(rep.conversations_count).toLocaleString()
                : "—",
          }
        : {
            label: "Clientes potenciales",
            value: rep.leads != null ? Number(rep.leads).toLocaleString() : "—",
          };

    const roas =
      obj === "web_ventas" && rep.revenue && rep.spend && Number(rep.spend) > 0
        ? `${(Number(rep.revenue) / Number(rep.spend)).toFixed(2)}x`
        : null;

    const costPerResult =
      rep.cost_per_result != null
        ? `$${Number(rep.cost_per_result).toLocaleString()}`
        : null;

    return (
      <article id={"nexus-report-"+rep.id} key={rep.id} className="case-card nx-report" style={{ padding: 20 }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            gap: 12,
            flexWrap: "wrap",
          }}
        >
          <div>
            <div style={{ fontSize: 11, fontWeight: 700, color: "#ff5a1f", letterSpacing: 0.4 }}>
              REPORTE OFICIAL · NEXUS AGENCY · {objectiveLabel(obj).toUpperCase()}
            </div>
            <h3 style={{ marginTop: 4 }}>{rep.title}</h3>
            <div style={{ fontSize: 12, color: "#666" }}>
              {isAdminView ? `${clientLabel} · ` : ""}
              {rep.period || new Date(rep.created_at).toLocaleDateString("es-CO")}
            </div>
          </div>
          <button className="text-button nx-no-print" onClick={()=>printNexusReport(rep.id)}>Imprimir / Guardar PDF <FileText size={16}/></button>
          {isAdminView && (
            <span
              style={{
                fontSize: 12,
                fontWeight: 700,
                padding: "4px 10px",
                borderRadius: 999,
                background: rep.status === "published" ? "#dcfce7" : "#fef3c7",
                color: rep.status === "published" ? "#15803d" : "#92400e",
              }}
            >
              {rep.status === "published" ? "Publicado" : "Borrador"}
            </span>
          )}
        </div>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(125px, 1fr))",
            gap: 10,
            margin: "14px 0",
          }}
        >
          <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 11, color: "#666" }}>Alcance</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              {rep.reach != null ? Number(rep.reach).toLocaleString() : "—"}
            </div>
          </div>
          <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 11, color: "#666" }}>Clics</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              {rep.clicks != null ? Number(rep.clicks).toLocaleString() : "—"}
            </div>
          </div>
          <div style={{ background: "#fff7ed", border: "1px solid #fdba74", borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 11, color: "#c2410c", fontWeight: 700 }}>{primaryMetric.label}</div>
            <div style={{ fontSize: 18, fontWeight: 800, color: "#9a3412" }}>{primaryMetric.value}</div>
          </div>
          <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 8, padding: 10 }}>
            <div style={{ fontSize: 11, color: "#666" }}>Inversión</div>
            <div style={{ fontSize: 18, fontWeight: 800 }}>
              {rep.spend != null ? `$${Number(rep.spend).toLocaleString()}` : "—"}
            </div>
          </div>
          {obj === "web_ventas" && (
            <div style={{ background: "#f0fdf4", border: "1px solid #bbf7d0", borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 11, color: "#15803d" }}>Ingresos / ROAS</div>
              <div style={{ fontSize: 16, fontWeight: 800, color: "#166534" }}>
                {rep.revenue != null ? `$${Number(rep.revenue).toLocaleString()}` : "—"}
                {roas ? ` · ${roas}` : ""}
              </div>
            </div>
          )}
          {costPerResult && (
            <div style={{ background: "#f8fafc", border: "1px solid #e5e7eb", borderRadius: 8, padding: 10 }}>
              <div style={{ fontSize: 11, color: "#666" }}>Costo / resultado</div>
              <div style={{ fontSize: 16, fontWeight: 800 }}>{costPerResult}</div>
            </div>
          )}
        </div>

        <div
          style={{
            background: "#fff7ed",
            border: "1px solid #fed7aa",
            borderRadius: 10,
            padding: 14,
            whiteSpace: "pre-line",
            fontSize: 13,
            lineHeight: 1.55,
            color: "#1f2937",
          }}
        >
          <strong style={{ display: "block", marginBottom: 6, color: "#c2410c" }}>
            Análisis y recomendaciones — Equipo NEXUS
          </strong>
          {rep.summary}
        </div>

        {rep.clicks != null && Number(rep.clicks)>0 && rep.spend != null && <div className="nx-report-extra"><strong>Costo por clic</strong><span>{formatCOP(Number(rep.spend)/Number(rep.clicks))}</span></div>}
        {attachments.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#444", marginBottom: 8 }}>
              Capturas de campaña ({attachments.length})
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 260px), 1fr))",
                gap: 10,
              }}
            >
              {attachments.map((att, idx) => (
                <ReportAttachmentPreview key={`${session?.user.id}-${rep.id}-${att.path}-${idx}`} attachment={att} title={att.name || rep.title} admin={isAdminView} onOpen={setLightboxImage}/>
              ))}
            </div>
          </div>
        )}

        {isAdminView && (
          <div style={{ display: "flex", gap: 10, marginTop: 14, flexWrap: "wrap", alignItems: "center" }}>
            <button
              type="button"
              className={rep.status === "published" ? "text-button" : "primary"}
              onClick={() => handleToggleReportStatus(rep)}
            >
              {rep.status === "published" ? (
                "Mover a borrador"
              ) : (
                <>
                  Publicar para cliente <Send size={14} />
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => handleDeleteReport(rep)}
              style={{
                background: "#fef2f2",
                color: "#b91c1c",
                border: "1px solid #fecaca",
                borderRadius: 8,
                padding: "6px 12px",
                fontSize: 12,
                cursor: "pointer",
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
              }}
            >
              <Trash2 size={14} /> Eliminar
            </button>
          </div>
        )}
      </article>
    );
  };

  const renderClientPublicationsCard = () => (
    <div className="case-card" style={{ padding: 18 }}>
      <h3>Aprobación de publicaciones</h3>{publicationPicker()}
      {displayedPubs.length === 0 ? (
        <p>No hay publicaciones pendientes por revisar.</p>
      ) : (
        displayedPubs.map((pub) => {
          const ytUrl = getYouTubeEmbedUrl(pub.media_url);
          const isBroken = !!brokenMediaIds[pub.id];

          return (
            <div key={pub.id} style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong>{pub.title}</strong>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{pub.status}</span>
              </div>

              <p className="nx-meta">{pub.social_network || "Red sin definir"} · {pub.publish_date || "Fecha por definir"}</p>
              {(pub as any).admin_comment && (
                <div
                  style={{
                    marginTop: 8,
                    padding: "8px 10px",
                    borderRadius: 6,
                    background: "#eff6ff",
                    border: "1px solid #bfdbfe",
                    fontSize: 12,
                    color: "#1e40af",
                  }}
                >
                  <strong>Nota de la agencia:</strong> {(pub as any).admin_comment}
                </div>
              )}

              {pub.copy && <p style={{ fontSize: 13 }}>{pub.copy}</p>}
              {pub.feedback && (
                <div
                  style={{
                    margin: "8px 0",
                    padding: "8px 10px",
                    borderRadius: 6,
                    background: "#fff7ed",
                    border: "1px solid #fdba74",
                    fontSize: 13,
                    color: "#9a3412",
                  }}
                >
                  <strong>Observación del cliente:</strong> {pub.feedback}
                </div>
              )}
              {pub.media_url && (
                <div
                  style={{
                    margin: "10px 0",
                    borderRadius: 8,
                    overflow: "hidden",
                    border: "1px solid #eee",
                    background: "#f8fafc",
                  }}
                >
                  {ytUrl ? (
                    <iframe
                      src={ytUrl}
                      title={pub.title || "Video de publicación"}
                      style={{
                        width: "100%",
                        aspectRatio: "16 / 9",
                        border: 0,
                        display: "block",
                      }}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : isBroken ? (
                    <div style={{ padding: 12, fontSize: 12, color: "#666" }}>
                      Vista previa no disponible.{" "}
                      <a href={pub.media_url} target="_blank" rel="noreferrer">
                        Abrir enlace
                      </a>
                    </div>
                  ) : (
                    <img
                      src={pub.media_url}
                      alt={pub.title || "Imagen de publicación"}
                      onError={() =>
                        setBrokenMediaIds((prev) => ({ ...prev, [pub.id]: true }))
                      }
                      style={{
                        width: "100%",
                        maxHeight: 380,
                        objectFit: "contain",
                        display: "block",
                      }}
                    />
                  )}
                </div>
              )}
              <input
                placeholder="Comentario o ajuste (opcional)"
                value={feedbackDrafts[pub.id] ?? pub.feedback ?? ""}
                onChange={(e) =>
                  setFeedbackDrafts({ ...feedbackDrafts, [pub.id]: e.target.value })
                }
                style={{
                  width: "100%",
                  padding: 8,
                  margin: "8px 0",
                  borderRadius: 6,
                  border: "1px solid #ddd",
                }}
              />
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  type="button"
                  className="primary"
                  onClick={() => handlePublicationDecision(pub.id, "Aprobado")}
                >
                  Aprobar <CheckCircle2 size={15} />
                </button>
                <button
                  type="button"
                  className="text-button"
                  onClick={() => handlePublicationDecision(pub.id, "Cambios solicitados")}
                >
                  Solicitar cambios
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );

  const renderClientProjectsCard = () => (
    <div className="case-card" style={{ padding: 18 }}>
      <h3>Mis proyectos</h3>
      {projects.length === 0 ? (
        <p>No tienes proyectos registrados aún.</p>
      ) : (
        projects.map((pr: any) => {
          const currentStage = pr.stage || 1;
          const tasks = Array.isArray(pr.checklist) ? pr.checklist : [];
          const logs = Array.isArray(pr.progress_log) ? pr.progress_log : [];

          return (
            <div key={pr.id} style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <strong>{pr.title}</strong>
                <span style={{ fontSize: 11, color: "#666" }}>
                  {pr.due_date ? `Entrega: ${pr.due_date}` : ""}
                </span>
              </div>

              <div
                style={{
                  fontSize: 12,
                  color: "#f26522",
                  fontWeight: 700,
                  marginTop: 2,
                }}
              >
                {stages[currentStage - 1]}
              </div>

              <div style={{ display: "flex", gap: 4, marginTop: 6 }}>
                {[1, 2, 3, 4].map((step) => (
                  <div
                    key={step}
                    style={{
                      flex: 1,
                      height: 6,
                      borderRadius: 999,
                      background: step <= currentStage ? "#ff5a1f" : "#e5e7eb",
                    }}
                  />
                ))}
              </div>

              {pr.description && (
                <p style={{ fontSize: 12, color: "#444", marginTop: 8, marginBottom: 4 }}>
                  {pr.description}
                </p>
              )}

              {tasks.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#555", marginBottom: 4 }}>
                    Entregables:
                  </div>
                  <div style={{ display: "grid", gap: 4 }}>
                    {tasks.map((t: any) => (
                      <div
                        key={t.id}
                        style={{
                          fontSize: 12,
                          display: "flex",
                          alignItems: "center",
                          gap: 6,
                          color: t.done ? "#888" : "#222",
                          textDecoration: t.done ? "line-through" : "none",
                        }}
                      >
                        <span>{t.done ? "✅" : "⬜"}</span>
                        <span>{t.title}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {logs.length > 0 && (
                <div style={{ marginTop: 8 }}>
                  <div style={{ fontSize: 11, fontWeight: 700, color: "#555", marginBottom: 4 }}>
                    Últimos avances:
                  </div>
                  <div style={{ display: "grid", gap: 4 }}>
                    {logs.map((entry: any) => (
                      <div
                        key={entry.id}
                        style={{
                          background: "#f9fafb",
                          borderRadius: 6,
                          padding: "6px 8px",
                          fontSize: 11,
                        }}
                      >
                        <div style={{ color: "#777", fontSize: 10 }}>{entry.date}</div>
                        <div>{entry.text}</div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })
      )}
    </div>
  );

  const renderDocumentsListCard = () => (
    <div className="case-card" style={{ padding: 18 }}>
      <h3>Archivos cargados</h3><div className="nx-workspace-actions">{role==="Vista Agencia" && companyPicker()}<input className="nx-input" aria-label="Buscar documento" placeholder="Buscar documento" value={docSearch} onChange={e=>setDocSearch(e.target.value)}/></div>
      {displayedDocs.length === 0 ? (
        <p style={{ fontSize: 13 }}>Aún no hay PDFs subidos.</p>
      ) : (
        displayedDocs.map((doc) => (
          <div
            key={doc.id}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              flexWrap: "wrap",
              gap: 10,
              padding: "10px 0",
              borderBottom: "1px solid #eee",
            }}
          >
            <div>
              <strong>{doc.title}</strong>
              <div style={{ fontSize: 12, color: "#666" }}>
                {doc.company_id ? companyNameMap[doc.company_id] || "Cliente" : "General"} ·{" "}
                {new Date(doc.created_at).toLocaleDateString("es-CO")}
              </div>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              <button
                type="button"
                className="text-button"
                onClick={() => handleOpenDocument(doc)}
              >
                Abrir PDF <ArrowUpRight size={14} />
              </button>
              {role === "Vista Agencia" && (
                <button
                  type="button"
                  onClick={() => handleDeleteDocument(doc)}
                  aria-label={`Eliminar ${doc.title}`}
                  style={{ background: "none", border: 0, color: "#b91c1c", cursor: "pointer" }}
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          </div>
        ))
      )}
    </div>
  );

  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <img
            src={brand}
            alt="NEXUS: Impulsamos ideas, conectamos el éxito"
            crossOrigin="anonymous"
          />
        </div>
        <nav>
          {visibleNav
            .map(({ name, icon: Icon }) => {
              return (
                <button
                  key={name}
                  className={page === name ? "side-link active" : "side-link"}
                  onClick={() => go(name)}
                  style={{ justifyContent: "space-between" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <Icon size={18} />
                    {name}
                  </span>
                  {name === "NEXUS Insights" && unreadMentesCount > 0 && <span className="nx-workspace-count">{unreadMentesCount}</span>}
                </button>
              );
            })}
        </nav>
        <div className="side-bottom">
          <div className="side-help">
            <Sparkles size={20} />
            <strong>
              Grandes ideas,
              <br />
              mejores resultados.
            </strong>
            <span>Hagamos crecer tu marca juntos.</span>
          </div>
          <p>© 2026 NEXUS Agency</p>
        </div>
      </aside>

      <div className="shell">
        <header className="topbar">
          <div className="crumb">
            <span>{role === "Vista Agencia" ? "Gestión de agencia" : role === "Vista Cliente" ? "Portal de cliente" : "NEXUS Agency"}</span>
            <span>/</span>
            <strong>{page}</strong>
          </div>
          <div className="top-actions">
            {session ? (
              <button
                className="role-select"
                onClick={async () => {
                  await supabase.auth.signOut();
                  setPage("Inicio");
                }}
              >
                Cerrar sesión ({role === "Vista Agencia" ? "Admin NEXUS" : "Cliente"})
              </button>
            ) : (
              <button
                className="role-select"
                onClick={() => {
                  setAuthError("");
                  setAuthNotice("");
                  setLogin(true);
                }}
              >
                <Users size={16} /> Acceso Clientes / Agencia
              </button>
            )}
            <span className="avatar">N</span>
          </div>
        </header>

        <div className="notice">
          {statusMsg ? (
            <strong>{statusMsg}</strong>
          ) : session && authError ? (
            authError
          ) : session && role === "Vista Agencia" ? (
            <>
              Administrador activo: <strong>{session.user.email}</strong>
            </>
          ) : session && role === "Vista Cliente" ? (
            <>
              Portal de Cliente activo{clientCompanyName ? ` · ${clientCompanyName}` : ""} ·{" "}
              <strong>{session.user.email}</strong>
            </>
          ) : (
            <>
              NEXUS Agency · Haz clic en <strong>Acceso Clientes / Agencia</strong> para iniciar sesión o
              crear cuenta.
            </>
          )}
        </div>

        <main className="content">
          {role !== "Vista Pública" && workspaceState === "loading" && <div className="nx-load" role="status">Cargando datos de tu espacio…</div>}
          {role !== "Vista Pública" && workspaceState === "error" && <div className="nx-load" role="alert">Algunos datos no pudieron cargarse. <button className="text-button" onClick={()=>loadWorkspaceData(role,companyId)}>Reintentar</button></div>}
          {role === "Vista Pública" && ["Inicio","Servicios","Portafolio"].includes(page) ? (
            <>
              <div className="eyebrow">
                <span></span> AGENCIA CREATIVA DIGITAL
              </div>
              {page === "Inicio" && <section className="hero">
                <div className="hero-copy">
                  <div className="hero-kicker">ESTRATEGIA + CREATIVIDAD + RESULTADOS</div>
                  <h1>
                    Impulsamos ideas,
                    <br />
                    <em>conectamos</em> el éxito<span>.</span>
                  </h1>
                  <p>
                    Tu visión merece llegar más lejos. Creamos experiencias digitales que conectan marcas
                    con personas y convierten ideas en resultados.
                  </p>
                  <div className="hero-actions">
                    <button
                      className="primary"
                      onClick={() => {
                        setChat(true);
                        setChatTab("book");
                      }}
                    >
                      Reservar una asesoría gratis <ArrowUpRight size={17} />
                    </button>
                    <button
                      className="text-button"
                      onClick={() =>
                        document.getElementById("portafolio")?.scrollIntoView({ behavior: "smooth" })
                      }
                    >
                      Explorar proyectos <ArrowDown size={16} />
                    </button>
                  </div>
                  <div className="hero-trust">
                    <div className="trust-icons">
                      <span>N</span>
                      <span>✳</span>
                      <span>↗</span>
                    </div>
                    <div>
                      <b>Ideas que se convierten en impacto.</b>
                      <small>Estrategia hecha para tu marca.</small>
                    </div>
                  </div>
                </div>
                <div className="hero-visual">
                  <div className="orbit orbit-one"></div>
                  <div className="orbit orbit-two"></div>
                  <div className="shape shape-a"></div>
                  <div className="shape shape-b"></div>
                  <div className="shape shape-c"></div>
                  <div className="visual-caption">
                    <Sparkles size={16} /> CREATIVIDAD QUE CONECTA
                  </div>
                  <div className="visual-card">
                    <span>ESTRATEGIA DIGITAL</span>
                    <strong>
                      El siguiente
                      <br />
                      nivel empieza
                      <br />
                      <i>aquí.</i>
                    </strong>
                    <ArrowUpRight size={25} />
                  </div>
                  <span className="visual-index">01 / 03</span>
                </div>
              </section>}

              {page !== "Portafolio" && <div className="proof">
                <div>
                  <span>01 / ESTRATEGIA</span>
                  <b>Ideas con propósito</b>
                </div>
                <div>
                  <span>02 / CREATIVIDAD</span>
                  <b>Diseño que conecta</b>
                </div>
                <div>
                  <span>03 / CRECIMIENTO</span>
                  <b>Resultados que importan</b>
                </div>
                <div className="proof-arrow">
                  <ArrowUpRight />
                </div>
              </div>}
              {page !== "Portafolio" && <section className="nx-services">
                <div className="section-top"><div><h2>Servicios para crecer con <em>NEXUS</em></h2><p>Estrategia, creatividad y tecnología enfocadas en tus objetivos.</p></div></div>
                <div className="nx-service-grid">
                  {[
                    {name:"Publicidad digital",desc:"Campañas Meta Ads enfocadas en conversaciones, clientes potenciales y ventas.",icon:Target,service:"Campaña a WhatsApp (sin automatización)"},
                    {name:"Sitios web y landing pages",desc:"Experiencias digitales que convierten visitas en oportunidades.",icon:Globe,service:"Sitio Web Corporativo"},
                    {name:"Redes y creativos",desc:"Contenidos de marca, piezas gráficas y campañas coordinadas.",icon:LayoutGrid,service:"Gestión Mensual de Redes + Fanpages"},
                    {name:"Automatización comercial",desc:"Flujos de atención y calificación de contactos por WhatsApp.",icon:MessageCircle,service:"Campaña a WhatsApp (con automatización / bot)"}
                  ].map(({name,desc,icon:Icon,service})=><article key={name} className="case-card nx-service"><Icon size={25}/><h3>{name}</h3><p>{desc}</p><button className="text-button" onClick={()=>{setQuoteService(service);setChatTab("quote");setChat(true);}}>Solicitar propuesta <ArrowRight size={15}/></button></article>)}
                </div>
              </section>}
              {page !== "Servicios" && <section id="portafolio" className="portfolio">
                <div className="section-top">
                  <div>
                    <div className="eyebrow">
                      <span></span> NUESTRO TRABAJO
                    </div>
                    <h2>
                      Ideas reales. <em>Impacto real.</em>
                    </h2>
                    <p>Un vistazo a lo que podemos crear juntos.</p>
                  </div>
                  <span className="section-number">01 — PORTAFOLIO</span>
                </div>

                <div className="filters">
                  {["Todos", "Sitios Web", "Fanpages", "Redes"].map((f) => (
                    <button
                      onClick={() => setFilter(f)}
                      className={filter === f ? "selected" : ""}
                      key={f}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                {portfolioState === "loading" && <p role="status">Cargando casos reales…</p>}
                {portfolioState === "error" && <p role="alert">No se pudo cargar el portafolio. <button className="text-button" onClick={loadPortfolio}>Reintentar</button></p>}
                {portfolioState === "ready" && !publicCases.length && <p>Próximamente publicaremos nuevos casos.</p>}
                {portfolioState === "ready" && publicCases.length > 0 && filter !== "Todos" && !publicCases.some(c=>c.category===filter) && <p>Por ahora no hay casos en esta categoría.</p>}
                <div className="case-grid">
                  {publicCases
                    .filter((c) => filter === "Todos" || c.category === filter)
                    .map((c) => (
                      <article className="case-card" key={c.id}>
                        <div className="case-image">
                          <img
                            src={c.image_url || "/icons/icon-512x512.png"}
                            alt={`Proyecto ${c.name}`}
                            crossOrigin="anonymous"
                          />
                          <span>{c.category}</span>
                          <button aria-label={`Ver ${c.name}`} onClick={()=>setLightboxImage({url:c.image_url || "/icons/icon-512x512.png",title:c.name})}>
                            <ArrowUpRight size={18} />
                          </button>
                        </div>
                        <div className="case-body">
                          <div className="case-heading">
                            <h3>{c.name}</h3>
                            {c.result && <span>{c.result}</span>}
                          </div>
                          
                          <p>{c.quote ? `“${c.quote}”` : ""}</p>
                          <div className="case-links">
                            {c.website_url && (
                              <a href={c.website_url} target="_blank" rel="noreferrer">
                                <Globe size={15} /> Ver sitio web <ArrowUpRight size={14} />
                              </a>
                            )}
                            {c.fanpage_url && (
                              <a href={c.fanpage_url} target="_blank" rel="noreferrer">
                                <MessageCircle size={15} /> Ver red social <ArrowUpRight size={14} />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                </div>
              </section>}
            </>
          ) : role === "Vista Agencia" ? (
            <section className="placeholder">
              <div className="eyebrow">
                <span></span> PANEL ADMINISTRADOR NEXUS
              </div>

              {page === "Inicio" && <>
                <div className="nx-welcome"><div><h1>Centro de operaciones NEXUS</h1><p>Supervisa los clientes, entregables y actividades de la agencia.</p></div><button className="primary" onClick={()=>go("Clientes")}>Gestionar clientes <ArrowRight size={16}/></button></div>
                <div className="nx-kpi-grid">
                  {[{label:"Clientes",value:companies.length,icon:Users,page:"Clientes"},{label:"Proyectos registrados",value:projects.length,icon:BriefcaseBusiness,page:"Mis proyectos"},{label:"Piezas por revisar",value:publications.filter(p=>p.status==="Pendiente"||p.status==="Cambios solicitados").length,icon:LayoutGrid,page:"Mis publicaciones"},{label:"Reportes publicados",value:reports.filter(r=>r.status==="published").length,icon:BarChart3,page:"Mis resultados"}].map(({label,value,icon:Icon,page})=><button className="nx-kpi case-card" key={label} onClick={()=>go(page)}><Icon size={21}/><strong>{workspaceState!=="ready"?"—":value}</strong><span>{label}</span></button>)}
                </div>
                <div className="nx-two">
                  <section className="case-card nx-workspace-panel"><h3>Agenda y cobros</h3><p>{workspaceState==="ready"?appointments.filter(a=>new Date(a.scheduled_at)>=new Date()).length:"—"} citas próximas</p><button className="text-button" onClick={()=>go("Citas")}>Abrir agenda <ArrowRight size={15}/></button><hr/><p>{workspaceState==="ready"?billingItems.filter(b=>b.status!=="al_dia").length:"—"} cobros pendientes o vencidos</p><button className="text-button" onClick={()=>go("Facturación")}>Ver facturación <ArrowRight size={15}/></button></section>
                  <section className="case-card nx-workspace-panel"><h3>Operación comercial</h3><p>Investiga oportunidades y prepara solicitudes a los especialistas.</p><div className="nx-workspace-actions"><button className="primary" onClick={()=>go("Prospecting")}>Prospecting <Target size={16}/></button><button className="text-button" onClick={()=>go("Mentes Nexus")}>Mentes NEXUS <Sparkles size={16}/></button></div></section>
                </div>
                <section className="case-card nx-workspace-panel"><h3>Acciones rápidas</h3><div className="nx-workspace-actions">{["Clientes","Mis proyectos","Mis publicaciones","Mis resultados","Documentos","NEXUS Insights"].map(n=><button key={n} className="nx-quick" onClick={()=>go(n)}>{n}<ArrowRight size={15}/></button>)}</div></section>
              </>}
              {page === "Clientes" && <><h1>Clientes</h1><p>Gestiona tus empresas registradas y su acceso al portal.</p>                    <div className="case-card" style={{ padding: 18 }}>
                      <form onSubmit={handleCreateCompany}>
                        <h3>Nueva empresa cliente</h3>
                        <input
                          placeholder="Nombre de la marca o empresa"
                          value={newCompanyName}
                          onChange={(e) => setNewCompanyName(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "10px 0",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <input
                          placeholder="WhatsApp cliente (ej. 3001234567 o 573001234567)"
                          value={newCompanyWhatsapp}
                          onChange={(e) => setNewCompanyWhatsapp(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "4px 0 10px",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <input
                          type="email"
                          placeholder="Correo del cliente (ej. cliente@correo.com)"
                          value={newCompanyEmail}
                          onChange={(e) => setNewCompanyEmail(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 10,
                            margin: "4px 0 10px",
                            borderRadius: 6,
                            border: "1px solid #ddd",
                          }}
                        />
                        <button className="primary" type="submit">
                          Crear empresa <Plus size={16} />
                        </button>
                      </form>

                      <div style={{ marginTop: 14, display: "grid", gap: 8 }}>
                        <input className="nx-input" aria-label="Buscar cliente" placeholder="Buscar empresa o correo" value={companySearch} onChange={e=>setCompanySearch(e.target.value)}/>
                        {companies.filter(c=>[c.name,c.client_email].join(" ").toLowerCase().includes(companySearch.toLowerCase())).map((c) => (
                          <div
                            key={c.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "8px 10px",
                              borderRadius: 6,
                              border: "1px solid #eee",
                              gap: 8,
                            }}
                          >
                            <div style={{ fontSize: 13 }}>
                              <strong>{c.name}</strong>
                              {c.client_email && (
                                <div style={{ color: "#666", fontSize: 12 }}>{c.client_email}</div>
                              )}
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteCompany(c.id, c.name)}
                              style={{
                                background: "#fee2e2",
                                color: "#b91c1c",
                                border: "none",
                                borderRadius: 6,
                                padding: "5px 10px",
                                fontSize: 12,
                                cursor: "pointer",
                              }}
                            >
                              Eliminar
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

</>}
              {page === "Mis proyectos" && <><h1>Proyectos</h1><div className="nx-creation">                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateProject}>
                      <h3>Nuevo proyecto (4 etapas)</h3>
                      <select
                        value={newProject.company_id}
                        onChange={(e) =>
                          setNewProject({ ...newProject, company_id: e.target.value })
                        }
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "8px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      >
                        {companies.map((co) => (
                          <option key={co.id} value={co.id}>
                            {co.name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Título del proyecto"
                        value={newProject.title}
                        onChange={(e) => setNewProject({ ...newProject, title: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <textarea className="nx-input" placeholder="Descripción del proyecto" value={newProject.description} onChange={e=>setNewProject({...newProject,description:e.target.value})}/>
                      <label>Fecha objetivo</label>
                      <input
                        type="date"
                        value={newProject.due_date}
                        onChange={(e) => setNewProject({ ...newProject, due_date: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <button className="primary" type="submit" style={{ marginTop: 8 }}>
                        Guardar proyecto <Plus size={16} />
                      </button>
                    </form>

</div></>}
              {page === "Mis publicaciones" && <><h1>Parrilla de contenidos</h1><div className="nx-creation">                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreatePub}>
                      <h3>Publicación para aprobar</h3>
                      <select
                        value={newPub.company_id}
                        onChange={(e) => setNewPub({ ...newPub, company_id: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "8px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      >
                        {companies.map((co) => (
                          <option key={co.id} value={co.id}>
                            {co.name}
                          </option>
                        ))}
                      </select>
                      <input
                        placeholder="Título de la pieza"
                        value={newPub.title}
                        onChange={(e) => setNewPub({ ...newPub, title: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <textarea
                        placeholder="Copy o descripción"
                        value={newPub.copy}
                        onChange={(e) => setNewPub({ ...newPub, copy: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <input
                        placeholder="URL de YouTube (No listado) o imagen"
                        value={newPub.media_url}
                        onChange={(e) => setNewPub({ ...newPub, media_url: e.target.value })}
                        style={{
                          width: "100%",
                          padding: 10,
                          margin: "6px 0",
                          borderRadius: 6,
                          border: "1px solid #ddd",
                        }}
                      />
                      <label>Red social<select className="nx-input" value={newPub.social_network} onChange={e=>setNewPub({...newPub,social_network:e.target.value})}>{["Instagram","Facebook","TikTok","YouTube","LinkedIn","Otro"].map(n=><option key={n}>{n}</option>)}</select></label>
                      <label>Fecha prevista<input className="nx-input" type="date" value={newPub.publish_date} onChange={e=>setNewPub({...newPub,publish_date:e.target.value})}/></label>
                      <button className="primary" type="submit" style={{ marginTop: 8 }}>
                        Publicar en parrilla <Plus size={16} />
                      </button>
                    </form></div></>}
              {page === "Mis publicaciones" && (
                <div className="case-card" style={{ padding: 18 }}>
                  <h3>Publicaciones creadas</h3><div className="nx-workspace-actions">{companyPicker()}{publicationPicker()}</div>
                  {displayedPubs.length === 0 ? (
                    <p>No hay publicaciones registradas.</p>
                  ) : (
                    displayedPubs.map((pub) => (
                      <div
                        key={pub.id}
                        style={{
                          padding: "10px 0",
                          borderBottom: "1px solid #eee",
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                          gap: 12,
                        }}
                      >
                        <div>
                          <strong>{pub.title}</strong>
                          <div style={{ fontSize: 12, opacity: 0.75 }}>{companyNameMap[pub.company_id] || "Cliente"} · {pub.social_network || "Red sin definir"} · {pub.publish_date || "Sin fecha"} · {pub.status}</div>
                          {((pub as any).client_comment ||
                            (pub as any).feedback ||
                            (pub as any).notes ||
                            (pub as any).review_note) && (
                            <div
                              style={{
                                marginTop: 6,
                                padding: "6px 10px",
                                borderRadius: 6,
                                background: "#fff7ed",
                                border: "1px solid #fed7aa",
                                fontSize: 12,
                                color: "#9a3412",
                              }}
                            >
                              <strong>Comentario del cliente:</strong>{" "}
                              {(pub as any).client_comment ||
                                (pub as any).feedback ||
                                (pub as any).notes ||
                                (pub as any).review_note}
                            </div>
                          )}
                          <div
                            style={{
                              marginTop: 8,
                              display: "flex",
                              gap: 6,
                              alignItems: "center",
                            }}
                          >
                            <input
                              type="text"
                              placeholder="Escribe una nota para el cliente..."
                              value={adminDrafts[pub.id] ?? (pub as any).admin_comment ?? ""}
                              onChange={(e) =>
                                setAdminDrafts((prev) => ({ ...prev, [pub.id]: e.target.value }))
                              }
                              style={{
                                flex: 1,
                                minWidth: 220,
                                fontSize: 12,
                                padding: "5px 8px",
                                borderRadius: 6,
                                border: "1px solid #d1d5db",
                              }}
                            />
                            <button
                              type="button"
                              onClick={() => handleSaveAdminComment(pub.id)}
                              style={{
                                fontSize: 11,
                                padding: "5px 10px",
                                borderRadius: 6,
                                border: "1px solid #fdba74",
                                background: "#fff7ed",
                                color: "#c2410c",
                                cursor: "pointer",
                              }}
                            >
                              Guardar nota
                            </button>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleDeletePub(pub.id)}
                          style={{
                            fontSize: 11,
                            padding: "4px 8px",
                            borderRadius: 6,
                            border: "1px solid #fecaca",
                            background: "#fef2f2",
                            color: "#b91c1c",
                            cursor: "pointer",
                          }}
                        >
                          Eliminar
                        </button>
                      </div>
                    ))
                  )}
                </div>
              )}

              {page === "Mis proyectos" && (
                <div className="case-card" style={{ padding: 18 }}>
                  <h3>Proyectos y etapas</h3>{companyPicker()}
                  {displayedProjects.length === 0 ? (
                    <p>No hay proyectos registrados.</p>
                  ) : (
                    displayedProjects.map((pr) => (
                      <div
                        key={pr.id}
                        style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}
                      >
                        <strong>{pr.title}</strong><p className="nx-meta">{companyNameMap[pr.company_id] || "Cliente"} · Fecha objetivo: {pr.due_date || "Sin definir"}</p>
                        <div style={{ fontSize: 12, color: "#666" }}>
                          {stages[(pr.stage || 1) - 1]}
                        </div>
                        <div style={{ display: "flex", gap: 12, alignItems: "center", marginTop: 6 }}>
                          <button
                            type="button"
                            className="text-button"
                            onClick={() => setSelectedProject(pr)}
                          >
                            Abrir proyecto
                          </button>
                          {pr.stage < 4 && (
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => handleAdvanceStage(pr)}
                            >
                              Avanzar etapa <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))
                  )}

                  {selectedProject && (
                    <div className="case-card" style={{ padding: 18, marginTop: 18 }}>
                      <div
                        style={{
                          display: "flex",
                          justifyContent: "space-between",
                          alignItems: "center",
                        }}
                      >
                        <h3>{selectedProject.title}</h3>
                        <button
                          type="button"
                          className="text-button"
                          onClick={() => setSelectedProject(null)}
                        >
                          Cerrar
                        </button>
                      </div>

                      <div style={{ marginTop: 12 }}>
                        <div style={{ fontSize: 13, color: "#666", marginBottom: 8 }}>
                          Etapa actual:{" "}
                          <strong>{stages[(selectedProject.stage || 1) - 1]}</strong>
                        </div>
                        <div style={{ display: "flex", gap: 6 }}>
                          {[1, 2, 3, 4].map((step) => {
                            const current = selectedProject.stage || 1;
                            const active = step <= current;
                            return (
                              <button
                                key={step}
                                type="button"
                                onClick={() => handleSetProjectStage(selectedProject, step)}
                                style={{
                                  flex: 1,
                                  height: 10,
                                  borderRadius: 999,
                                  border: "none",
                                  cursor: "pointer",
                                  background: active ? "#ff5a1f" : "#e5e7eb",
                                }}
                                title={stages[step - 1]}
                              />
                            );
                          })}
                        </div>
                        <div style={{ display: "flex", gap: 8, marginTop: 12, flexWrap: "wrap" }}>
                          {(selectedProject.stage || 1) > 1 && (
                            <button
                              type="button"
                              className="text-button"
                              onClick={() =>
                                handleSetProjectStage(
                                  selectedProject,
                                  (selectedProject.stage || 1) - 1
                                )
                              }
                            >
                              Retroceder etapa
                            </button>
                          )}
                          {(selectedProject.stage || 1) < 4 && (
                            <button
                              type="button"
                              className="primary"
                              onClick={() =>
                                handleSetProjectStage(
                                  selectedProject,
                                  (selectedProject.stage || 1) + 1
                                )
                              }
                            >
                              Avanzar etapa <ArrowRight size={14} />
                            </button>
                          )}
                        </div>
                      </div>

                      <form
                        onSubmit={handleSaveProjectDetails}
                        style={{ marginTop: 16, display: "grid", gap: 10 }}
                      >
                        <input
                          type="text"
                          value={editProjectTitle}
                          onChange={(e) => setEditProjectTitle(e.target.value)}
                          placeholder="Título del proyecto"
                          required
                        />
                        <textarea
                          value={editProjectDescription}
                          onChange={(e) => setEditProjectDescription(e.target.value)}
                          placeholder="Descripción o resumen del proyecto"
                          rows={3}
                        />
                        <input
                          type="date"
                          value={editProjectDueDate}
                          onChange={(e) => setEditProjectDueDate(e.target.value)}
                        />
                        <input
                          type="email"
                          placeholder="Correo del cliente (ej. cliente@correo.com)"
                          value={editProjectClientEmail}
                          onChange={(e) => setEditProjectClientEmail(e.target.value)}
                        />
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            gap: 8,
                          }}
                        >
                          <button type="submit" className="primary" disabled={isSavingProject}>
                            {isSavingProject ? "Guardando..." : "Guardar cambios"}
                          </button>
                          <button
                            type="button"
                            className="text-button"
                            style={{ color: "#dc2626" }}
                            onClick={() => handleDeleteProject(selectedProject.id)}
                          >
                            Eliminar proyecto
                          </button>
                        </div>
                      </form>

                      <div style={{ marginTop: 20, borderTop: "1px solid #eee", paddingTop: 14 }}>
                        <h4 style={{ marginBottom: 8 }}>Entregables / Checklist</h4>
                        <form
                          onSubmit={handleAddChecklistItem}
                          style={{ display: "flex", gap: 6, marginBottom: 10 }}
                        >
                          <input
                            type="text"
                            value={newTaskTitle}
                            onChange={(e) => setNewTaskTitle(e.target.value)}
                            placeholder="Nueva tarea (ej. Aprobar artes)"
                            style={{ flex: 1 }}
                          />
                          <button type="submit" className="text-button">
                            Agregar
                          </button>
                        </form>
                        {(selectedProject.checklist || []).length === 0 ? (
                          <p style={{ fontSize: 12, color: "#666" }}>
                            Aún no hay entregables agregados.
                          </p>
                        ) : (
                          <div style={{ display: "grid", gap: 6 }}>
                            {(selectedProject.checklist || []).map((task: any) => (
                              <label
                                key={task.id}
                                style={{
                                  display: "flex",
                                  alignItems: "center",
                                  gap: 8,
                                  fontSize: 13,
                                  cursor: "pointer",
                                  textDecoration: task.done ? "line-through" : "none",
                                  color: task.done ? "#888" : "inherit",
                                }}
                              >
                                <input
                                  type="checkbox"
                                  checked={!!task.done}
                                  onChange={() => handleToggleChecklistItem(task.id)}
                                />
                                {task.title}
                              </label>
                            ))}
                          </div>
                        )}
                      </div>

                      <div style={{ marginTop: 20, borderTop: "1px solid #eee", paddingTop: 14 }}>
                        <h4 style={{ marginBottom: 8 }}>
                          Bitácora de avances (visible para el cliente)
                        </h4>
                        <form
                          onSubmit={handleAddProgressLog}
                          style={{ display: "flex", gap: 6, marginBottom: 10 }}
                        >
                          <input
                            type="text"
                            value={newLogNote}
                            onChange={(e) => setNewLogNote(e.target.value)}
                            placeholder="Escribe un avance..."
                            style={{ flex: 1 }}
                          />
                          <button type="submit" className="primary">
                            Publicar
                          </button>
                        </form>
                        {(selectedProject.progress_log || []).length === 0 ? (
                          <p style={{ fontSize: 12, color: "#666" }}>Sin novedades todavía.</p>
                        ) : (
                          <div style={{ display: "grid", gap: 8 }}>
                            {(selectedProject.progress_log || []).map((entry: any) => (
                              <div
                                key={entry.id}
                                style={{
                                  background: "#f9fafb",
                                  borderRadius: 8,
                                  padding: "8px 10px",
                                  fontSize: 12,
                                }}
                              >
                                <div style={{ color: "#666", fontSize: 11 }}>{entry.date}</div>
                                <div>{entry.text}</div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {page === "Mis resultados" && (
                <>
                  <h1>Reportes NEXUS para Clientes</h1>
                  <p>
                    Pega aquí el análisis generado en tu Claude, adjunta capturas de Business Ads y
                    publícalo con identidad 100% NEXUS.
                  </p>

                  <div className="case-grid" style={{ marginBottom: 20 }}>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Reportes Publicados</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {reports.filter((r) => r.status === "published").length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Borradores</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {reports.filter((r) => r.status === "draft").length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Publicaciones Aprobadas</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {publications.filter((p) => p.status === "Aprobado").length}
                      </div>
                    </div>
                  </div>

                  <div className="case-card" style={{ padding: 20, marginBottom: 24 }}>
                    <h3>Crear reporte oficial NEXUS</h3>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                        gap: 10,
                        marginTop: 10,
                      }}
                    >
                      <select
                        value={reportForm.company_id}
                        onChange={(e) =>
                          setReportForm({ ...reportForm, company_id: e.target.value })
                        }
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      >
                        {companies.map((co) => (
                          <option key={co.id} value={co.id}>
                            {co.name}
                          </option>
                        ))}
                      </select>
                      <select
                        value={reportForm.objective}
                        onChange={(e) =>
                          setReportForm({
                            ...reportForm,
                            objective: e.target.value as ReportObjective,
                          })
                        }
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      >
                        <option value="formulario_leads">Objetivo: Formulario (Clientes potenciales)</option>
                        <option value="web_ventas">Objetivo: Web (Ventas e ingresos)</option>
                        <option value="whatsapp_conversaciones">Objetivo: WhatsApp (Conversaciones)</option>
                      </select>
                      <input
                        placeholder="Título (ej. Rendimiento Meta Ads — Diciembre)"
                        value={reportForm.title}
                        onChange={(e) => setReportForm({ ...reportForm, title: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                      <input
                        placeholder="Periodo (ej. 1 al 19 Dic 2026)"
                        value={reportForm.period}
                        onChange={(e) => setReportForm({ ...reportForm, period: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
                        gap: 10,
                        marginTop: 10,
                      }}
                    >
                      <input
                        type="number"
                        min={0}
                        autoComplete="off"
                        placeholder="Alcance"
                        value={reportForm.reach}
                        onChange={(e) => setReportForm({ ...reportForm, reach: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                      <input
                        type="number"
                        min={0}
                        autoComplete="off"
                        placeholder="Clics"
                        value={reportForm.clicks}
                        onChange={(e) => setReportForm({ ...reportForm, clicks: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                      {reportForm.objective === "web_ventas" && (
                        <>
                          <input
                            type="number"
                            min={0}
                            autoComplete="off"
                            placeholder="Ventas"
                            value={reportForm.sales_count}
                            onChange={(e) =>
                              setReportForm({ ...reportForm, sales_count: e.target.value })
                            }
                            style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                          />
                          <input
                            type="number"
                            min={0}
                            autoComplete="off"
                            placeholder="Ingresos ($)"
                            value={reportForm.revenue}
                            onChange={(e) => setReportForm({ ...reportForm, revenue: e.target.value })}
                            style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                          />
                        </>
                      )}
                      {reportForm.objective === "formulario_leads" && (
                        <input
                          type="number"
                          min={0}
                          autoComplete="off"
                          placeholder="Clientes potenciales (Leads)"
                          value={reportForm.leads}
                          onChange={(e) => setReportForm({ ...reportForm, leads: e.target.value })}
                          style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                        />
                      )}
                      {reportForm.objective === "whatsapp_conversaciones" && (
                        <input
                          type="number"
                          min={0}
                          autoComplete="off"
                          placeholder="Conversaciones iniciadas"
                          value={reportForm.conversations_count}
                          onChange={(e) =>
                            setReportForm({ ...reportForm, conversations_count: e.target.value })
                          }
                          style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                        />
                      )}
                      <input
                        type="number"
                        min={0}
                        autoComplete="off"
                        placeholder="Inversión ($)"
                        value={reportForm.spend}
                        onChange={(e) => setReportForm({ ...reportForm, spend: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                    </div>

                    <textarea
                      rows={5}
                      placeholder="Resumen ejecutivo, hallazgos, recomendaciones y próximos pasos (NEXUS Performance o análisis propio)."
                      value={reportForm.summary}
                      onChange={(e) => setReportForm({ ...reportForm, summary: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 12,
                        marginTop: 10,
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />

                    <div style={{ marginTop: 12 }}>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#333",
                        }}
                      >
                        <ImagePlus size={16} /> Capturas de Business Ads / Gráficas (opcional)
                      </label>
                      <input
                        key={reportFiles.map((f) => f.name).join(",") || "empty-caps"}
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={(e) => setReportFiles(Array.from(e.target.files || []))}
                        style={{ display: "block", marginTop: 6 }}
                      />
                      {reportFiles.length > 0 && (
                        <div style={{ fontSize: 12, color: "#666", marginTop: 4 }}>
                          Seleccionadas: {reportFiles.map((f) => f.name).join(", ")}
                        </div>
                      )}
                    </div>

                    <div
                      style={{
                        display: "flex",
                        gap: 10,
                        marginTop: 14,
                        flexWrap: "wrap",
                        alignItems: "center",
                      }}
                    >
                      <button
                        type="button"
                        className="text-button"
                        disabled={savingReport}
                        onClick={() => handleSaveReport("draft")}
                        style={{
                          border: "1px solid #d1d5db",
                          borderRadius: 8,
                          padding: "8px 14px",
                        }}
                      >
                        {savingReport ? "Guardando..." : "Guardar borrador"}
                      </button>
                      <button
                        type="button"
                        className="primary"
                        disabled={savingReport}
                        onClick={() => handleSaveReport("published")}
                      >
                        {savingReport ? "Publicando..." : "Publicar para el cliente"}{" "}
                        <Send size={15} />
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 12,
                      flexWrap: "wrap",
                      marginBottom: 14,
                    }}
                  >
                    <h3 style={{ margin: 0 }}>Historial de reportes</h3>
                    <select
                      value={reportFilterCompany}
                      onChange={(e) => setReportFilterCompany(e.target.value)}
                      style={{ padding: 8, borderRadius: 6, border: "1px solid #ddd" }}
                    >
                      <option value="all">Todas las empresas</option>
                      {companies.map((co) => (
                        <option key={co.id} value={co.id}>
                          {co.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="nx-report-list">
                    {filteredAdminReports.length === 0 ? (
                      <div className="case-card" style={{ padding: 18 }}>
                        <p>No hay reportes creados para este filtro.</p>
                      </div>
                    ) : (
                      filteredAdminReports.map((rep) => renderReportCard(rep, true))
                    )}
                  </div>
                </>
              )}

              {page === "Portafolio" && (
                <div className="case-grid">
                  <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateCase}>
                    <h3>
                      {editingCaseId ? "Editar caso del portafolio" : "Agregar caso al portafolio"}
                    </h3>
                    <input
                      required
                      placeholder="Nombre del cliente/caso"
                      value={newCase.name}
                      onChange={(e) => setNewCase({ ...newCase, name: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <select
                      value={newCase.category}
                      onChange={(e) => setNewCase({ ...newCase, category: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      <option value="Sitios Web">Sitios Web</option>
                      <option value="Fanpages">Fanpages</option>
                      <option value="Redes">Redes</option>
                    </select>
                    <input
                      placeholder="Resultado (ej. +140% ventas)"
                      value={newCase.result}
                      onChange={(e) => setNewCase({ ...newCase, result: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      placeholder="Testimonio"
                      value={newCase.quote}
                      onChange={(e) => setNewCase({ ...newCase, quote: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      placeholder="URL sitio web del cliente (ej. keikicomercializadora.com)"
                      value={newCase.website_url}
                      onChange={(e) => setNewCase({ ...newCase, website_url: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      placeholder="URL redes / fanpage (ej. facebook.com/...)"
                      value={newCase.fanpage_url}
                      onChange={(e) => setNewCase({ ...newCase, fanpage_url: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      placeholder="URL de imagen (opcional si subes archivo)"
                      value={newCase.image_url}
                      onChange={(e) => setNewCase({ ...newCase, image_url: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <div style={{ margin: "8px 0" }}>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 6,
                          fontSize: 12,
                          fontWeight: 600,
                          color: "#333",
                        }}
                      >
                        <ImagePlus size={15} /> Subir imagen del proyecto (opcional)
                      </label>
                      <input
                        key={newCaseImageFile ? newCaseImageFile.name : "empty-case-img"}
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewCaseImageFile(e.target.files?.[0] ?? null)}
                        style={{ display: "block", marginTop: 4 }}
                      />
                    </div>
                    <div style={{ display: "flex", gap: 8, marginTop: 8, alignItems: "center" }}>
                      <button className="primary" type="submit" disabled={savingCase}>
                        {savingCase
                          ? "Guardando..."
                          : editingCaseId
                          ? "Guardar cambios"
                          : "Agregar al portafolio"}{" "}
                        <Plus size={16} />
                      </button>
                      {editingCaseId && (
                        <button
                          type="button"
                          className="text-button"
                          onClick={handleResetCaseForm}
                        >
                          Cancelar
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>Portafolio actual</h3>
                    {cases.length === 0 ? (
                      <p style={{ fontSize: 13, color: "#666" }}>
                        Aún no hay casos reales guardados en Supabase. Agrega el primero en el formulario.
                      </p>
                    ) : (
                      cases.map((c) => (
                        <div
                          key={c.id}
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "10px 0",
                            borderBottom: "1px solid #eee",
                            gap: 10,
                          }}
                        >
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            {c.image_url && (
                              <img
                                src={c.image_url}
                                alt={c.name}
                                style={{
                                  width: 44,
                                  height: 44,
                                  objectFit: "cover",
                                  borderRadius: 6,
                                }}
                              />
                            )}
                            <div>
                              <strong>{c.name}</strong> ({c.category}){" "}
                              {c.result ? `· ${c.result}` : ""}
                              {(c.website_url || c.fanpage_url) && (
                                <div style={{ fontSize: 11, color: "#666" }}>
                                  {c.website_url ? `Web: ${c.website_url}` : ""}
                                  {c.website_url && c.fanpage_url ? " · " : ""}
                                  {c.fanpage_url ? `Redes: ${c.fanpage_url}` : ""}
                                </div>
                              )}
                            </div>
                          </div>
                          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                            <button
                              type="button"
                              className="text-button"
                              onClick={() => handleStartEditCase(c)}
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeleteCase(c.id)}
                              aria-label={`Eliminar ${c.name}`}
                              style={{
                                background: "none",
                                border: "0",
                                color: "#d95114",
                                cursor: "pointer",
                              }}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {page === "Documentos" && (
                <section>
                  <h1>Documentos</h1>
                  <p>Repositorio compartido de contratos, cotizaciones aprobadas y briefs en PDF.</p>
                  <form
                    className="case-card"
                    style={{ padding: 18, marginBottom: 20, maxWidth: 620 }}
                    onSubmit={handleUploadDocument}
                  >
                    <h3>Subir documento PDF</h3>
                    <select
                      value={docCompanyId}
                      onChange={(e) => setDocCompanyId(e.target.value)}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "8px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      {companies.map((co) => (
                        <option key={co.id} value={co.id}>
                          {co.name}
                        </option>
                      ))}
                    </select>
                    <input
                      placeholder="Título (ej. Contrato 2026 o Brief inicial)"
                      value={docTitle}
                      onChange={(e) => setDocTitle(e.target.value)}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      key={docFile ? docFile.name : "empty-pdf"}
                      type="file"
                      accept="application/pdf,.pdf"
                      onChange={(e) => setDocFile(e.target.files?.[0] ?? null)}
                      style={{ width: "100%", margin: "8px 0" }}
                    />
                    <button className="primary" type="submit" disabled={uploadingDoc}>
                      {uploadingDoc ? "Subiendo PDF..." : "Subir PDF"} <Plus size={16} />
                    </button>
                  </form>
                  {renderDocumentsListCard()}
                </section>
              )}

              {page === "NEXUS Insights" && (
                <section>
                  <h1>NEXUS Insights</h1>
                  <p>Noticias, tendencias, datos curiosos y análisis del mundo del marketing.</p>

                  <form
                    className="case-card"
                    style={{ padding: 20, marginBottom: 22, maxWidth: 720 }}
                    onSubmit={handleCreateNexusPost}
                  >
                    <h3>Publicar nueva cápsula en NEXUS Insights</h3>
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
                        gap: 10,
                        marginTop: 10,
                      }}
                    >
                      <select
                        value={newPostForm.tag}
                        onChange={(e) => setNewPostForm({ ...newPostForm, tag: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      >
                        <option value="Dato curioso">Dato curioso</option>
                        <option value="Tendencia">Tendencia</option>
                        <option value="Noticia">Noticia</option>
                        <option value="Análisis">Análisis</option>
                      </select>
                      <input
                        placeholder="Título de la publicación"
                        value={newPostForm.title}
                        onChange={(e) => setNewPostForm({ ...newPostForm, title: e.target.value })}
                        style={{ padding: 10, borderRadius: 6, border: "1px solid #ddd" }}
                      />
                    </div>
                    <textarea
                      rows={4}
                      placeholder="Escribe el texto, idea o resumen para tus clientes..."
                      value={newPostForm.body}
                      onChange={(e) => setNewPostForm({ ...newPostForm, body: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        marginTop: 10,
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <div style={{ marginTop: 10 }}>
                      <label
                        style={{
                          display: "inline-flex",
                          alignItems: "center",
                          gap: 8,
                          fontSize: 13,
                          fontWeight: 600,
                          color: "#333",
                        }}
                      >
                        <ImagePlus size={16} /> Imagen (opcional)
                      </label>
                      <input
                        key={newPostImage ? newPostImage.name : "empty-mentes-img"}
                        type="file"
                        accept="image/*"
                        onChange={(e) => setNewPostImage(e.target.files?.[0] ?? null)}
                        style={{ display: "block", marginTop: 6 }}
                      />
                    </div>
                    <button
                      type="submit"
                      className="primary"
                      disabled={savingPost}
                      style={{ marginTop: 12 }}
                    >
                      {savingPost ? "Publicando..." : "Publicar en NEXUS Insights"} <Plus size={16} />
                    </button>
                  </form>

                  {renderMentesNexusPosts(true)}
                </section>
              )}

              {session && page === "Mentes Nexus" && <MentesNexus key={session.user.id} companies={companies} userId={session.user.id} />}
              {session && page === "Prospecting" && <NexusProspecting key={session.user.id} userId={session.user.id} />}

              {page === "Facturación" && <>
                {billingSummary()}
                <div className="case-grid">
                  <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateBilling}>
                    <h3>Registrar cobro / plan</h3>
                    <select
                      value={newBilling.company_id}
                      onChange={(e) => setNewBilling({ ...newBilling, company_id: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      {companies.map((co) => (
                        <option key={co.id} value={co.id}>
                          {co.name}
                        </option>
                      ))}
                    </select>
                    <input
                      required
                      placeholder="Plan (ej. Plan Crecimiento Mensual)"
                      value={newBilling.plan_name}
                      onChange={(e) => setNewBilling({ ...newBilling, plan_name: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      required
                      type="number"
                      placeholder="Valor (ej. 1500000)"
                      value={newBilling.amount}
                      onChange={(e) => setNewBilling({ ...newBilling, amount: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <input
                      required
                      type="date"
                      value={newBilling.due_date}
                      onChange={(e) => setNewBilling({ ...newBilling, due_date: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <select
                      value={newBilling.status}
                      onChange={(e) =>
                        setNewBilling({
                          ...newBilling,
                          status: e.target.value as BillingItem["status"],
                        })
                      }
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    >
                      <option value="pendiente">Pendiente</option>
                      <option value="al_dia">Al día</option>
                      <option value="vencido">Vencido</option>
                    </select>
                    <input
                      placeholder="Link de pago (opcional)"
                      value={newBilling.payment_link}
                      onChange={(e) => setNewBilling({ ...newBilling, payment_link: e.target.value })}
                      style={{
                        width: "100%",
                        padding: 10,
                        margin: "6px 0",
                        borderRadius: 6,
                        border: "1px solid #ddd",
                      }}
                    />
                    <button className="primary" type="submit" style={{ marginTop: 8 }}>
                      Guardar cobro <Plus size={16} />
                    </button>
                  </form>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>Estado de facturación por cliente</h3><div className="nx-workspace-actions">{companyPicker()}{billingPicker()}</div>
                    {displayedBills.length === 0 ? (
                      <p style={{ fontSize: 13 }}>Aún no hay registros de facturación.</p>
                    ) : (
                      displayedBills.map((item) => {
                        const badge = formatBillingStatus(item.status);
                        return (
                          <div
                            key={item.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 12,
                              padding: "12px 0",
                              borderBottom: "1px solid #eee",
                            }}
                          >
                            <div>
                              <strong>{companyNameMap[item.company_id] || "Cliente"}</strong> ·{" "}
                              {item.plan_name}
                              <div style={{ fontSize: 12, color: "#666", marginTop: 2 }}>
                                Valor:{" "}
                                <strong>${Number(item.amount).toLocaleString()}</strong> · Vence:{" "}
                                {item.due_date}
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                              <span
                                style={{
                                  fontSize: 12,
                                  fontWeight: 700,
                                  color: badge.color,
                                  background: badge.bg,
                                  padding: "4px 10px",
                                  borderRadius: 999,
                                }}
                              >
                                {badge.label}
                              </span>
                              {item.status !== "al_dia" && (
                                <>
                                  <a
                                    href={buildWhatsAppReminderUrl(
                                      item,
                                      companyNameMap[item.company_id] || "Cliente",
                                      companyWhatsappMap[item.company_id]
                                    )}
                                    target="_blank"
                                    rel="noreferrer"
                                    className="primary"
                                    style={{
                                      display: "inline-flex",
                                      textDecoration: "none",
                                      padding: "6px 12px",
                                      fontSize: 12,
                                    }}
                                  >
                                    WhatsApp <MessageCircle size={14} />
                                  </a>
                                  <button
                                    type="button"
                                    className="text-button"
                                    onClick={() => handleMarkBillingPaid(item.id)}
                                  >
                                    Marcar pagado
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              </>}

              {page === "Citas" && (
                <div className="case-grid">
                  <div className="case-card" style={{ padding: 18 }}>
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        marginBottom: 12,
                      }}
                    >
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          setCalendarMonth(
                            (prev) => new Date(prev.getFullYear(), prev.getMonth() - 1, 1)
                          )
                        }
                        aria-label="Mes anterior"
                      >
                        <ChevronLeft size={18} />
                      </button>
                      <strong style={{ textTransform: "capitalize" }}>
                        {calendarMonth.toLocaleDateString("es-CO", {
                          month: "long",
                          year: "numeric",
                        })}
                      </strong>
                      <button
                        type="button"
                        className="text-button"
                        onClick={() =>
                          setCalendarMonth(
                            (prev) => new Date(prev.getFullYear(), prev.getMonth() + 1, 1)
                          )
                        }
                        aria-label="Mes siguiente"
                      >
                        <ChevronRight size={18} />
                      </button>
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, 1fr)",
                        gap: 6,
                        textAlign: "center",
                        fontSize: 11,
                        fontWeight: 700,
                        color: "#6b7280",
                        marginBottom: 6,
                      }}
                    >
                      {["L", "M", "M", "J", "V", "S", "D"].map((d, i) => (
                        <div key={i}>{d}</div>
                      ))}
                    </div>

                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "repeat(7, 1fr)",
                        gap: 6,
                      }}
                    >
                      {calendarGridDays.map((day, idx) => {
                        if (!day) return <div key={`empty-${idx}`} />;
                        const key = toDateKey(day);
                        const dayAppts = appointmentsByDay[key] || [];
                        const hasAppt = dayAppts.length > 0;
                        const isSelected = selectedCalendarDay === key;
                        return (
                          <button
                            key={key}
                            type="button"
                            onClick={() => setSelectedCalendarDay(isSelected ? null : key)}
                            style={{
                              height: 40,
                              borderRadius: 8,
                              border: isSelected
                                ? "2px solid #ff5a1f"
                                : hasAppt
                                ? "1px solid #fdba74"
                                : "1px solid #e5e7eb",
                              background: isSelected
                                ? "#fff7ed"
                                : hasAppt
                                ? "#ffedd5"
                                : "#fff",
                              color: hasAppt ? "#9a3412" : "#1f2937",
                              fontWeight: hasAppt || isSelected ? 800 : 500,
                              cursor: "pointer",
                              position: "relative",
                            }}
                          >
                            {day.getDate()}
                            {hasAppt && (
                              <span
                                style={{
                                  position: "absolute",
                                  bottom: 3,
                                  left: "50%",
                                  transform: "translateX(-50%)",
                                  width: 5,
                                  height: 5,
                                  borderRadius: 999,
                                  background: "#ff5a1f",
                                }}
                              />
                            )}
                          </button>
                        );
                      })}
                    </div>

                    {selectedCalendarDay && (
                      <button
                        type="button"
                        className="text-button"
                        style={{ marginTop: 12, fontSize: 12 }}
                        onClick={() => setSelectedCalendarDay(null)}
                      >
                        Quitar filtro de fecha
                      </button>
                    )}
                  </div>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>
                      {selectedCalendarDay
                        ? `Citas del ${selectedCalendarDay}`
                        : "Citas agendadas"}
                    </h3>
                    {!selectedCalendarDay && <label className="nx-filter">Periodo<select value={appointmentFilter} onChange={e=>setAppointmentFilter(e.target.value)}><option value="upcoming">Próximas</option><option value="past">Anteriores</option><option value="all">Todas</option></select></label>}
                    {visibleAppointments.length === 0 ? (
                      <p style={{ fontSize: 13 }}>Aún no hay citas agendadas para esta selección.</p>
                    ) : (
                      visibleAppointments.map((ap) => {
                        const isConfirmed = ap.status === "confirmada";
                        return (
                          <div
                            key={ap.id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              flexWrap: "wrap",
                              gap: 12,
                              padding: "12px 0",
                              borderBottom: "1px solid #eee",
                              fontSize: 13,
                            }}
                          >
                            <div>
                              <strong>{ap.name}</strong> · {ap.phone}
                              <div style={{ fontSize: 12, color: "#666" }}>
                                {new Date(ap.scheduled_at).toLocaleString("es-CO")}
                              </div>
                            </div>
                            <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                              <span
                                style={{
                                  fontSize: 11,
                                  fontWeight: 700,
                                  padding: "4px 10px",
                                  borderRadius: 999,
                                  background: isConfirmed ? "#dcfce7" : "#fef3c7",
                                  color: isConfirmed ? "#15803d" : "#92400e",
                                }}
                              >
                                {isConfirmed ? "Confirmada" : "Pendiente"}
                              </span>
                              {!isConfirmed && (
                                <button
                                  type="button"
                                  className="primary"
                                  style={{ padding: "6px 10px", fontSize: 12 }}
                                  onClick={() => handleConfirmAppointment(ap)}
                                >
                                  Confirmar <CheckCircle2 size={14} />
                                </button>
                              )}
                              <a
                                href={buildAppointmentWhatsAppUrl(ap)}
                                target="_blank"
                                rel="noreferrer"
                                className="text-button"
                                style={{
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                  textDecoration: "none",
                                  border: "1px solid #d1d5db",
                                  borderRadius: 8,
                                  padding: "6px 10px",
                                  fontSize: 12,
                                }}
                              >
                                Avisar WhatsApp <MessageCircle size={14} />
                              </a>
                              <button
                                type="button"
                                onClick={() => handleDeleteAppointment(ap.id)}
                                aria-label={`Eliminar cita de ${ap.name}`}
                                style={{
                                  background: "#fef2f2",
                                  color: "#b91c1c",
                                  border: "1px solid #fecaca",
                                  borderRadius: 8,
                                  padding: "6px 10px",
                                  fontSize: 12,
                                  cursor: "pointer",
                                  display: "inline-flex",
                                  alignItems: "center",
                                  gap: 4,
                                }}
                              >
                                <Trash2 size={14} /> Eliminar
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}
            </section>
          ) : role === "Vista Cliente" ? (
            <section className="placeholder">
              <div className="eyebrow">
                <span></span> PORTAL DE CLIENTE NEXUS
              </div>
              <h1>
                {page === "Inicio"
                  ? clientCompanyName
                    ? `Hola ${clientCompanyName}, bienvenido a tu espacio de trabajo.`
                    : "Hola, bienvenido a tu espacio de trabajo."
                  : page}
              </h1>
              <p>
                {clientPageSubtitles[page] ??
                  "Gestiona tu cuenta y avances con NEXUS."}
              </p>

              {page === "Inicio" && <>
                <div className="nx-welcome"><div><h2>Tu marca, siempre al día</h2><p>Revisa entregables, conversa con tu agencia y consulta el último balance.</p></div><button className="primary" onClick={()=>go("Pedir nuevo trabajo")}>Solicitar trabajo <Plus size={16}/></button></div>
                <div className="nx-kpi-grid">
                  {[{label:"Proyectos",value:projects.length,icon:BriefcaseBusiness,page:"Mis proyectos"},{label:"Por aprobar",value:publications.filter(p=>p.status==="Pendiente").length,icon:LayoutGrid,page:"Mis publicaciones"},{label:"Reportes",value:reports.length,icon:BarChart3,page:"Mis resultados"},{label:"Documentos",value:documents.length,icon:FileText,page:"Documentos"}].map(({label,value,icon:Icon,page})=><button className="nx-kpi case-card" key={label} onClick={()=>go(page)}><Icon size={21}/><strong>{workspaceState!=="ready"?"—":value}</strong><span>{label}</span></button>)}
                </div>
                {reports[0] ? <section className="case-card nx-workspace-panel"><div className="nx-row"><div><h3>Último reporte</h3><p>{reports[0].title} · {reports[0].period || "Periodo no especificado"}</p></div><button className="text-button" onClick={()=>go("Mis resultados")}>Ver reporte <ArrowRight size={15}/></button></div>
                  <div className="nx-kpi-grid">{[{label:"Alcance",value:reports[0].reach},{label:"Clics",value:reports[0].clicks},{label:"Inversión",value:reports[0].spend,mon:true},{label:"Costo por resultado",value:reports[0].cost_per_result,mon:true}].map(({label,value,mon})=><div key={label} className="nx-mini"><small>{label}</small><strong>{value==null?"—":mon?formatCOP(value):Number(value).toLocaleString("es-CO")}</strong></div>)}</div></section> : <section className="case-card nx-workspace-empty"><h3>Tu próximo reporte aparecerá aquí</h3><p>Cuando el equipo publique tus resultados tendrás acceso a las métricas.</p></section>}
                <div className="nx-two"><section className="case-card nx-workspace-panel"><h3>Seguimiento de proyectos</h3><p>{projects.length?projects[0].title:"Aún no tienes proyectos registrados."}</p><button className="text-button" onClick={()=>go(projects.length?"Mis proyectos":"Pedir nuevo trabajo")}>{projects.length?"Ver proyectos":"Solicitar nuevo trabajo"} <ArrowRight size={15}/></button></section><section className="case-card nx-workspace-panel"><h3>Publicaciones</h3><p>{publications.filter(p=>p.status==="Pendiente").length} piezas pendientes de revisión.</p><button className="text-button" onClick={()=>go("Mis publicaciones")}>Revisar publicaciones <ArrowRight size={15}/></button></section></div>
                <section className="case-card nx-workspace-panel"><h3>Accesos rápidos</h3><div className="nx-workspace-actions">{["Documentos","Facturación","NEXUS Insights","Pedir nuevo trabajo"].map(n=><button key={n} className="nx-quick" onClick={()=>go(n)}>{n}<ArrowRight size={15}/></button>)}</div></section>
              </>}

              {page === "Mis publicaciones" && renderClientPublicationsCard()}

              {page === "Mis proyectos" && renderClientProjectsCard()}

              {page === "Mis resultados" && (
                <>
                  <div className="case-grid" style={{ marginBottom: 20 }}>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Reportes Publicados</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {reports.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Publicaciones aprobadas</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {publications.filter((p) => p.status === "Aprobado").length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Proyectos en curso</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {projects.filter((p) => (p.stage || 1) < 4).length}
                      </div>
                    </div>
                  </div>

                  <div className="nx-report-list">
                    {reports.length === 0 ? (
                      <div className="case-card" style={{ padding: 20 }}>
                        <h3>Informes oficiales NEXUS</h3>
                        <p>
                          Aún no hay reportes publicados para tu cuenta. Cuando el equipo NEXUS
                          publique tu próximo balance, aparecerá aquí.
                        </p>
                      </div>
                    ) : (
                      reports.map((rep) => renderReportCard(rep, false))
                    )}
                  </div>
                </>
              )}

              {page === "Portafolio" && (
                <div className="case-grid">
                  {publicCases.map((c) => (
                    <article className="case-card" key={c.id}>
                      <div className="case-image">
                        <img
                          src={c.image_url || "/icons/icon-512x512.png"}
                          alt={`Proyecto ${c.name}`}
                          crossOrigin="anonymous"
                        />
                        <span>{c.category}</span>
                      </div>
                      <div className="case-body">
                        <div className="case-heading">
                          <h3>{c.name}</h3>
                          {c.result && <span>{c.result}</span>}
                        </div>
                        <p>{c.quote ? `“${c.quote}”` : ""}</p>
                        <div className="case-links">
                          {c.website_url && (
                            <a href={c.website_url} target="_blank" rel="noreferrer">
                              <Globe size={15} /> Ver sitio web <ArrowUpRight size={14} />
                            </a>
                          )}
                          {c.fanpage_url && (
                            <a href={c.fanpage_url} target="_blank" rel="noreferrer">
                              <MessageCircle size={15} /> Ver red social <ArrowUpRight size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {page === "Documentos" && renderDocumentsListCard()}
              {page === "NEXUS Insights" && renderMentesNexusPosts(false)}


              {page === "Pedir nuevo trabajo" && (
                <form
                  className="case-card"
                  style={{ padding: 20, maxWidth: 540 }}
                  onSubmit={handleClientRequest}
                >
                  <h3>Solicitar nuevo trabajo</h3>
                  <input
                    required
                    placeholder="Ej. Landing page de campaña"
                    value={reqTitle}
                    onChange={(e) => setReqTitle(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 10,
                      margin: "8px 0",
                      borderRadius: 6,
                      border: "1px solid #ddd",
                    }}
                  />
                  <textarea
                    placeholder="Objetivos, referencias o detalles"
                    value={reqDesc}
                    onChange={(e) => setReqDesc(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 10,
                      margin: "8px 0",
                      borderRadius: 6,
                      border: "1px solid #ddd",
                    }}
                  />
                  <label>Fecha deseada</label>
                  <input
                    type="date"
                    value={reqDate}
                    onChange={(e) => setReqDate(e.target.value)}
                    style={{
                      width: "100%",
                      padding: 10,
                      margin: "8px 0",
                      borderRadius: 6,
                      border: "1px solid #ddd",
                    }}
                  />
                  <button className="primary" type="submit" style={{ marginTop: 10 }}>
                    Enviar solicitud <ArrowRight size={16} />
                  </button>
                </form>
              )}

              {page === "Facturación" && <>
                {billingSummary()}<div className="nx-workspace-actions">{billingPicker()}</div>
                <div className="case-grid">
                  {displayedBills.length === 0 ? (
                    <div className="case-card" style={{ padding: 20 }}>
                      <h3>Estado de cuenta</h3>
                      <p>No tienes cobros o mensualidades registradas por el momento.</p>
                    </div>
                  ) : (
                    displayedBills.map((item) => {
                      const badge = formatBillingStatus(item.status);
                      return (
                        <div key={item.id} className="case-card" style={{ padding: 20 }}>
                          <div
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              gap: 8,
                            }}
                          >
                            <h3>{item.plan_name}</h3>
                            <span
                              style={{
                                fontSize: 12,
                                fontWeight: 700,
                                color: badge.color,
                                background: badge.bg,
                                padding: "4px 10px",
                                borderRadius: 999,
                              }}
                            >
                              {badge.label}
                            </span>
                          </div>
                          <div style={{ fontSize: 22, fontWeight: 800, margin: "10px 0" }}>
                            ${Number(item.amount).toLocaleString()}
                          </div>
                          <p style={{ fontSize: 13, marginBottom: 14 }}>
                            Próximo vencimiento: {item.due_date}
                          </p>
                          {item.payment_link && item.status !== "al_dia" && (
                            <a
                              href={item.payment_link}
                              target="_blank"
                              rel="noreferrer"
                              className="primary"
                              style={{ display: "inline-flex", textDecoration: "none" }}
                            >
                              Pagar ahora <ArrowUpRight size={16} />
                            </a>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              </>}
            </section>
          ) : (
            <section className="placeholder">
              <div className="eyebrow">
                <span></span> ESPACIO NEXUS
              </div>
              <h1>{page}</h1>
              <p>
                Inicia sesión desde “Acceso Clientes / Agencia” para ver tus datos reales o administrar
                la agencia.
              </p>
              <button className="primary" onClick={() => setPage("Portafolio")}>
                Ir al portafolio <ArrowRight size={17} />
              </button>
            </section>
          )}
        </main>

        <footer className="footer">
          <span>
            NEXUS <b>✳</b> <small>Impulsamos ideas, conectamos el éxito.</small>
          </span>
          <span>Hecho para conectar ideas con personas.</span>
        </footer>
      </div>

      {lightboxImage && <NexusImageViewer key={lightboxImage.url} image={lightboxImage} onClose={() => setLightboxImage(null)}/>} 

      {login && (
        <div className="login-overlay">
          <form className="login-card" onSubmit={handleAuthSubmit}>
            <button
              type="button"
              className="login-close"
              onClick={() => setLogin(false)}
              aria-label="Cerrar"
            >
              <X size={20} />
            </button>

            <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
              <button
                type="button"
                className={authMode === "login" ? "primary" : "text-button"}
                onClick={() => {
                  setAuthMode("login");
                  setAuthError("");
                  setAuthNotice("");
                }}
              >
                Iniciar sesión
              </button>
              <button
                type="button"
                className={authMode === "register" ? "primary" : "text-button"}
                onClick={() => {
                  setAuthMode("register");
                  setAuthError("");
                  setAuthNotice("");
                }}
              >
                Crear cuenta
              </button>
            </div>

            <h2>
              {authMode === "login" ? "Acceso Clientes / Agencia" : "Crear cuenta en NEXUS"}
            </h2>
            <p>
              {authMode === "login"
                ? "Inicia sesión con tu cuenta de NEXUS."
                : "Registra tu correo y contraseña para acceder al portal."}
            </p>

            <label>
              Correo electrónico
              <input
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </label>

            <label>
              Contraseña
              <input
                type="password"
                autoComplete={authMode === "login" ? "current-password" : "new-password"}
                minLength={6}
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </label>

            {authNotice && <p>{authNotice}</p>}
            {authError && <p role="alert">{authError}</p>}

            <button className="primary" type="submit" disabled={submitting}>
              {submitting
                ? "Procesando..."
                : authMode === "login"
                ? "Iniciar sesión"
                : "Crear cuenta"}{" "}
              <ArrowRight size={16} />
            </button>
          </form>
        </div>
      )}

      <nav className="mobile-nav">
        {mobileNavItems.map(({ name, icon: Icon }) => {
          return (
            <button
              key={name}
              onClick={() => go(name)}
              className={page === name ? "on" : ""}
              style={{ position: "relative" }}
            >
              <Icon size={19} />
              <span>{name.replace("Mis ", "")}</span>{name === "NEXUS Insights" && unreadMentesCount > 0 && <span className="nx-workspace-count">{unreadMentesCount}</span>}
            </button>
          );
        })}
      </nav>

      <button
        className="chat-fab"
        aria-label="Abrir asistente"
        onClick={() => setChat(!chat)}
      >
        {chat ? <X /> : <MessageCircle />}
      </button>

      {chat && (
        <div className="chat-panel">
          <div className="chat-head">
            <div>
              <Sparkles size={18} />
              <strong>Asistente NEXUS AI</strong>
            </div>
            <button onClick={() => setChat(false)} aria-label="Cerrar">
              <X size={18} />
            </button>
          </div>
          <div className="chat-body">
            {chatTab === "menu" && (
              <>
                <span className="chat-label">TU ALIADO DIGITAL</span>
                <h3>¡Hola! ¿En qué podemos ayudarte?</h3>
                <p>Cuéntanos qué necesitas o agenda una asesoría gratuita.</p>
                <button type="button" onClick={() => setChatTab("quote")}>
                  Cotizar un servicio para mi negocio <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => setChatTab("book")}>
                  Agendar una asesoría gratuita <ArrowRight size={15} />
                </button>
              </>
            )}

            {chatTab === "quote" && (
              <>
                <span className="chat-label">COTIZADOR NEXUS</span>
                <h3>Estimación rápida</h3>
                <select
                  value={quoteService}
                  onChange={(e) => setQuoteService(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 8,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: "1px solid #ddd",
                  }}
                >
                  <option>Sitio Web Corporativo</option>
                  <option>Gestión Mensual de Redes + Fanpages</option>
                  <option>Campaña Integral + Landing</option>
                  <option>Campaña a WhatsApp (sin automatización)</option>
                  <option>Campaña a WhatsApp (con automatización / bot)</option>
                </select>
                <select
                  value={quoteTier}
                  onChange={(e) => setQuoteTier(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 8,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: "1px solid #ddd",
                  }}
                >
                  <option>Básico</option>
                  <option>Crecimiento</option>
                  <option>Escala</option>
                </select>
                <p style={{ fontSize: 13, lineHeight: 1.45 }}>
                  Preparamos una propuesta a medida para{" "}
                  <strong>{quoteService}</strong> (nivel <strong>{quoteTier}</strong>) según los
                  objetivos de tu negocio.
                </p>
                <button type="button" onClick={() => setChatTab("book")}>
                  Reservar asesoría para cotizar a detalle <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => setChatTab("menu")}>
                  Volver al menú
                </button>
              </>
            )}

            {chatTab === "book" && (
              <form onSubmit={handleBookAppointment}>
                <span className="chat-label">AGENDAR ASESORÍA</span>
                <h3>Reserva tu espacio</h3>
                <input
                  required
                  placeholder="Tu nombre"
                  value={apptName}
                  onChange={(e) => setApptName(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 8,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: "1px solid #ddd",
                  }}
                />
                <input
                  required
                  placeholder="Teléfono o WhatsApp"
                  value={apptPhone}
                  onChange={(e) => setApptPhone(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 8,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: "1px solid #ddd",
                  }}
                />
                <input
                  required
                  type="datetime-local"
                  value={apptDate}
                  onChange={(e) => setApptDate(e.target.value)}
                  style={{
                    width: "100%",
                    padding: 8,
                    marginBottom: 8,
                    borderRadius: 6,
                    border: "1px solid #ddd",
                  }}
                />
                <button type="submit">
                  Confirmar cita <ArrowRight size={15} />
                </button>
                <button type="button" onClick={() => setChatTab("menu")}>
                  Volver al menú
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
