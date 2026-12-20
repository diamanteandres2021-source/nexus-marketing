"use client";
import { useState, useEffect, useCallback, useMemo } from "react";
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
  PanelLeft,
  Plus,
  Receipt,
  Send,
  Sparkles,
  Trash2,
  Users,
  X,
} from "lucide-react";
import "./nexus.css";
import "./login.css";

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
const brand =
  "https://cdn.enter.pro/visual_resources/100839181/3c78c0721f69409a923b31f71408c3ee/16fb9a6b.png";

const fallbackCases = [
  {
    id: "demo-1",
    name: "Casa Marea",
    category: "Sitios Web",
    result: "+120% en visitas",
    image_url:
      "https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80",
    quote:
      "NEXUS entendió nuestra esencia y la convirtió en una experiencia digital increíble.",
    website_url: "https://example.com",
    fanpage_url: "https://example.com",
    published: true,
  },
  {
    id: "demo-2",
    name: "Verde Vivo",
    category: "Redes",
    result: "+85% de interacción",
    image_url:
      "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?auto=format&fit=crop&w=900&q=80",
    quote: "Ahora nuestra marca conecta de verdad con las personas correctas.",
    website_url: "https://example.com",
    fanpage_url: "https://example.com",
    published: true,
  },
  {
    id: "demo-3",
    name: "Studio Norte",
    category: "Fanpages",
    result: "+64% en alcance",
    image_url:
      "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=900&q=80",
    quote: "Un equipo cercano, creativo y siempre enfocado en resultados.",
    website_url: "https://example.com",
    fanpage_url: "https://example.com",
    published: true,
  },
];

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
  "Mentes Nexus": "Noticias, tendencias y cápsulas de marketing publicadas por la agencia.",
  Facturación: "Consulta tus planes, vencimientos y enlaces de pago disponibles.",
  "Pedir nuevo trabajo": "Envía un nuevo requerimiento para iniciar en Etapa 1.",
};

const nav = [
  { name: "Inicio", icon: LayoutDashboard },
  { name: "Mis publicaciones", icon: LayoutGrid },
  { name: "Mis proyectos", icon: PanelLeft },
  { name: "Mis resultados", icon: BarChart3 },
  { name: "Portafolio", icon: BriefcaseBusiness },
  { name: "Documentos", icon: FileText },
  { name: "Mentes Nexus", icon: Sparkles },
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

function objectiveLabel(obj?: ReportObjective | null) {
  if (obj === "web_ventas") return "Web / Ventas";
  if (obj === "whatsapp_conversaciones") return "WhatsApp / Conversaciones";
  return "Formulario / Clientes potenciales";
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
    if (page === "Mentes Nexus" && role === "Vista Cliente" && nexusPosts.length > 0) {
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

  const loadPortfolio = useCallback(async () => {
    const { data, error } = await supabase
      .from("portfolio_cases")
      .select("*")
      .order("created_at", { ascending: false });
    if (!error) {
      setCases((data as PortfolioCase[]) || []);
    }
  }, []);

  const loadWorkspaceData = useCallback(
    async (activeRole: string, activeCompanyId: string | null) => {
      if (activeRole === "Vista Agencia") {
        const [coRes, prRes, puRes, apRes, biRes, doRes, repRes, mpRes] = await Promise.all([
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
          supabase
            .from("nexus_posts")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);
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
        if (!mpRes.error && mpRes.data) setNexusPosts(mpRes.data as NexusPostItem[]);
      } else if (activeRole === "Vista Cliente" && activeCompanyId) {
        const [coRes, prRes, puRes, biRes, doRes, repRes, mpRes] = await Promise.all([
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
          supabase
            .from("nexus_posts")
            .select("*")
            .order("created_at", { ascending: false }),
        ]);
        if (coRes.data) setCompanies(coRes.data);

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

          if (emailProjects?.length) {
            const mergedMap = new Map();
            for (const p of [...clientProjects, ...emailProjects]) {
              mergedMap.set(p.id, p);
            }
            clientProjects = Array.from(mergedMap.values());
          }
        }

        setProjects(clientProjects);
        if (puRes.data) setPublications(puRes.data);
        if (!biRes.error && biRes.data) setBillingItems(biRes.data);
        if (!doRes.error && doRes.data) setDocuments(doRes.data);
        if (!repRes.error && repRes.data) setReports(repRes.data as CampaignReportItem[]);
        if (!mpRes.error && mpRes.data) setNexusPosts(mpRes.data as NexusPostItem[]);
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
    if (!newPostForm.title.trim() || !newPostForm.body.trim()) {
      setStatusMsg("Completa el título y el texto de la publicación en Mentes Nexus.");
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
          setStatusMsg("Error subiendo imagen de Mentes Nexus: " + uploadError.message);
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
        setStatusMsg("Error guardando en Mentes Nexus: " + error.message);
        return;
      }

      setNewPostForm({ tag: "Dato curioso", title: "", body: "" });
      setNewPostImage(null);
      setStatusMsg("Publicación añadida a Mentes Nexus. Los clientes verán la alerta de novedad.");
      await loadWorkspaceData(role, companyId);
    } finally {
      setSavingPost(false);
    }
  }

  async function handleDeleteNexusPost(post: NexusPostItem) {
    if (!window.confirm(`¿Eliminar la publicación "${post.title}" de Mentes Nexus?`)) return;

    if (post.image_path) {
      await supabase.storage.from("report-assets").remove([post.image_path]);
    }

    const { error } = await supabase.from("nexus_posts").delete().eq("id", post.id);
    if (error) {
      setStatusMsg("Error al eliminar publicación: " + error.message);
      return;
    }

    setNexusPosts((prev) => prev.filter((p) => p.id !== post.id));
    setStatusMsg("Publicación eliminada de Mentes Nexus.");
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
        const filePath = `${targetCompanyId}/${Date.now()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
          .from("report-assets")
          .upload(filePath, file, {
            contentType: file.type || "image/png",
            upsert: false,
          });

        if (uploadError) {
          setStatusMsg("Error subiendo captura: " + uploadError.message);
          return;
        }

        const { data: pubData } = supabase.storage
          .from("report-assets")
          .getPublicUrl(filePath);

        uploadedAttachments.push({
          name: file.name,
          path: filePath,
          url: pubData.publicUrl,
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

    const paths = (rep.attachments || []).map((a) => a.path).filter(Boolean);
    if (paths.length > 0) {
      await supabase.storage.from("report-assets").remove(paths);
    }

    const { error } = await supabase.from("campaign_reports").delete().eq("id", rep.id);
    if (error) {
      setStatusMsg("Error al eliminar reporte: " + error.message);
      return;
    }

    setReports((prev) => prev.filter((r) => r.id !== rep.id));
    setStatusMsg("Reporte eliminado.");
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
