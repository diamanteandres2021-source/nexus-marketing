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

  const companyNameMap = Object.fromEntries(companies.map((c) => [c.id, c.name]));
  const companyWhatsappMap = Object.fromEntries(companies.map((c) => [c.id, c.whatsapp]));

  const filteredAdminReports =
    reportFilterCompany === "all"
      ? reports
      : reports.filter((r) => r.company_id === reportFilterCompany);

  const publicCases = cases.length > 0 ? cases : fallbackCases;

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

  const mobileNavItems = useMemo(() => {
    if (role === "Vista Cliente") {
      const wanted = [
        "Inicio",
        "Mis publicaciones",
        "Mis proyectos",
        "Mis resultados",
        "Facturación",
      ];
      return wanted
        .map((label) => nav.find((item) => item.name === label))
        .filter((item): item is (typeof nav)[number] => Boolean(item));
    }
    return nav.slice(0, 5);
  }, [role]);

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
    : appointments;

  const renderMentesNexusPosts = (isAdminView: boolean) => {
    if (nexusPosts.length === 0) {
      return (
        <div className="case-grid">
          <article className="case-card" style={{ padding: 18 }}>
            <span className="badge">Dato curioso</span>
            <h3 style={{ marginTop: 8 }}>El gancho de los primeros 2 segundos</h3>
            <p>
              Los videos cortos que cambian de plano o encuadre al inicio retienen más
              audiencia orgánica.
            </p>
          </article>
          <article className="case-card" style={{ padding: 18 }}>
            <span className="badge">Tendencia</span>
            <h3 style={{ marginTop: 8 }}>Búsqueda social antes que buscadores</h3>
            <p>
              Cada vez más usuarios validan marcas y reseñas directamente en TikTok, Instagram y
              YouTube.
            </p>
          </article>
        </div>
      );
    }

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
      <article key={rep.id} className="case-card" style={{ padding: 20 }}>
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

        {attachments.length > 0 && (
          <div style={{ marginTop: 14 }}>
            <div style={{ fontSize: 12, fontWeight: 700, color: "#444", marginBottom: 8 }}>
              Capturas de campaña ({attachments.length})
            </div>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
                gap: 10,
              }}
            >
              {attachments.map((att, idx) => (
                <button
                  key={`${att.path}-${idx}`}
                  type="button"
                  onClick={() => setLightboxImage({ url: att.url, title: att.name || rep.title })}
                  style={{
                    padding: 0,
                    border: "1px solid #e5e7eb",
                    borderRadius: 8,
                    overflow: "hidden",
                    background: "#f9fafb",
                    cursor: "pointer",
                    position: "relative",
                  }}
                >
                  <img
                    src={att.url}
                    alt={att.name || `Captura ${idx + 1}`}
                    style={{ width: "100%", height: 110, objectFit: "cover", display: "block" }}
                  />
                  <span
                    style={{
                      position: "absolute",
                      bottom: 6,
                      right: 6,
                      background: "rgba(0,0,0,0.68)",
                      color: "#fff",
                      borderRadius: 6,
                      padding: "3px 6px",
                      fontSize: 11,
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 4,
                    }}
                  >
                    <Eye size={12} /> Ver
                  </span>
                </button>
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
      <h3>Aprobación de publicaciones</h3>
      {publications.length === 0 ? (
        <p>No hay publicaciones pendientes por revisar.</p>
      ) : (
        publications.map((pub) => {
          const ytUrl = getYouTubeEmbedUrl(pub.media_url);
          const isBroken = !!brokenMediaIds[pub.id];

          return (
            <div key={pub.id} style={{ padding: "12px 0", borderBottom: "1px solid #eee" }}>
              <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                <strong>{pub.title}</strong>
                <span style={{ fontSize: 12, fontWeight: 700 }}>{pub.status}</span>
              </div>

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
      <h3>Archivos cargados</h3>
      {documents.length === 0 ? (
        <p style={{ fontSize: 13 }}>Aún no hay PDFs subidos.</p>
      ) : (
        documents.map((doc) => (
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
          {nav
            .filter((item) => {
              if (role === "Vista Agencia" && item.name === "Pedir nuevo trabajo") return false;
              if (role !== "Vista Agencia" && item.name === "Citas") return false;
              return true;
            })
            .map(({ name, icon: Icon }) => {
              const showBadge = name === "Mentes Nexus" && unreadMentesCount > 0;
              return (
                <button
                  key={name}
                  className={page === name ? "side-link active" : "side-link"}
                  onClick={() => setPage(name)}
                  style={{ justifyContent: "space-between" }}
                >
                  <span style={{ display: "inline-flex", alignItems: "center", gap: 10 }}>
                    <Icon size={18} />
                    {name}
                  </span>
                  {showBadge && (
                    <span
                      style={{
                        background: "#ff5a1f",
                        color: "#fff",
                        borderRadius: 999,
                        fontSize: 11,
                        fontWeight: 800,
                        minWidth: 18,
                        height: 18,
                        padding: "0 5px",
                        display: "inline-flex",
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      {unreadMentesCount}
                    </span>
                  )}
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
            <span>Tu espacio digital</span>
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
              Modo Producción · Administrador activo: <strong>{session.user.email}</strong>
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
          {role === "Vista Pública" && (page === "Inicio" || page === "Portafolio") ? (
            <>
              <div className="eyebrow">
                <span></span> AGENCIA CREATIVA DIGITAL
              </div>
              <section className="hero">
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
              </section>

              <div className="proof">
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
              </div>

              <section id="portafolio" className="portfolio">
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

                <div className="case-grid">
                  {publicCases
                    .filter((c) => filter === "Todos" || c.category === filter)
                    .map((c) => (
                      <article className="case-card" key={c.id}>
                        <div className="case-image">
                          <img
                            src={c.image_url || fallbackCases[0].image_url!}
                            alt={`Proyecto ${c.name}`}
                            crossOrigin="anonymous"
                          />
                          <span>{c.category}</span>
                          <button aria-label={`Ver ${c.name}`}>
                            <ArrowUpRight size={18} />
                          </button>
                        </div>
                        <div className="case-body">
                          <div className="case-heading">
                            <h3>{c.name}</h3>
                            {c.result && <span>{c.result}</span>}
                          </div>
                          <div className="stars">★★★★★</div>
                          <p>{c.quote ? `“${c.quote}”` : ""}</p>
                          <div className="case-links">
                            {c.website_url && (
                              <a href={c.website_url} target="_blank" rel="noreferrer">
                                <Globe size={15} /> Ver sitio web <ArrowUpRight size={14} />
                              </a>
                            )}
                            {c.fanpage_url && (
                              <a href={c.fanpage_url} target="_blank" rel="noreferrer">
                                <MessageCircle size={15} /> Ver fanpage <ArrowUpRight size={14} />
                              </a>
                            )}
                          </div>
                        </div>
                      </article>
                    ))}
                </div>
              </section>
            </>
          ) : role === "Vista Agencia" ? (
            <section className="placeholder">
              <div className="eyebrow">
                <span></span> PANEL ADMINISTRADOR NEXUS
              </div>

              {page === "Inicio" && (
                <>
                  <h1>Gestión NEXUS — {page}</h1>
                  <p>
                    Administra clientes, portafolio, proyectos, publicaciones de aprobación, facturación y
                    citas.
                  </p>

                  <div className="case-grid" style={{ marginBottom: 28 }}>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Empresas / Clientes</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {companies.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Proyectos Activos</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {projects.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Citas Agendadas</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {appointments.length}
                      </div>
                    </div>
                  </div>

                  <div className="case-grid">
                    <div className="case-card" style={{ padding: 18 }}>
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
                        {companies.map((c) => (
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

                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreateProject}>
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

                    <form className="case-card" style={{ padding: 18 }} onSubmit={handleCreatePub}>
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
                      <button className="primary" type="submit" style={{ marginTop: 8 }}>
                        Publicar en parrilla <Plus size={16} />
                      </button>
                    </form>
                  </div>
                </>
              )}

              {page === "Mis publicaciones" && (
                <div className="case-card" style={{ padding: 18 }}>
                  <h3>Publicaciones creadas</h3>
                  {publications.length === 0 ? (
                    <p>No hay publicaciones registradas.</p>
                  ) : (
                    publications.map((pub) => (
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
                          <div style={{ fontSize: 12, opacity: 0.75 }}>Estado: {pub.status}</div>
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
                  <h3>Proyectos y etapas</h3>
                  {projects.length === 0 ? (
                    <p>No hay proyectos registrados.</p>
                  ) : (
                    projects.map((pr) => (
                      <div
                        key={pr.id}
                        style={{ padding: "10px 0", borderBottom: "1px solid #eee" }}
                      >
                        <strong>{pr.title}</strong>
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
                      placeholder="Pega aquí el resumen ejecutivo y hallazgos de tu Claude (edítalo para que salga 100% con voz de NEXUS)..."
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

                  <div className="case-grid">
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

              {page === "Mentes Nexus" && (
                <section>
                  <h1>Mentes Nexus</h1>
                  <p>Noticias, tendencias, datos curiosos y análisis del mundo del marketing.</p>

                  <form
                    className="case-card"
                    style={{ padding: 20, marginBottom: 22, maxWidth: 720 }}
                    onSubmit={handleCreateNexusPost}
                  >
                    <h3>Publicar nueva cápsula en Mentes Nexus</h3>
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
                      {savingPost ? "Publicando..." : "Publicar en Mentes Nexus"} <Plus size={16} />
                    </button>
                  </form>

                  {renderMentesNexusPosts(true)}
                </section>
              )}

              {page === "Facturación" && (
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
                    <h3>Estado de facturación por cliente</h3>
                    {billingItems.length === 0 ? (
                      <p style={{ fontSize: 13 }}>Aún no hay registros de facturación.</p>
                    ) : (
                      billingItems.map((item) => {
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
              )}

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
                        Ver todas las citas
                      </button>
                    )}
                  </div>

                  <div className="case-card" style={{ padding: 18, gridColumn: "span 2" }}>
                    <h3>
                      {selectedCalendarDay
                        ? `Citas del ${selectedCalendarDay}`
                        : "Citas agendadas"}
                    </h3>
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

              {page === "Inicio" && (
                <>
                  <div className="case-grid" style={{ marginBottom: 20 }}>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Proyectos Activos</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {projects.length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Publicaciones por Revisar</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {publications.filter((p) => p.status === "Pendiente").length}
                      </div>
                    </div>
                    <div className="case-card" style={{ padding: 18 }}>
                      <strong>Reportes NEXUS</strong>
                      <div style={{ fontSize: 28, fontWeight: 800, marginTop: 6 }}>
                        {reports.length}
                      </div>
                    </div>
                  </div>
                  <div className="case-grid">
                    {renderClientProjectsCard()}
                    {renderClientPublicationsCard()}
                  </div>
                </>
              )}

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

                  <div className="case-grid">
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
                          src={c.image_url || fallbackCases[0].image_url!}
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
                              <MessageCircle size={15} /> Ver fanpage <ArrowUpRight size={14} />
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}

              {page === "Documentos" && renderDocumentsListCard()}

              {page === "Mentes Nexus" && renderMentesNexusPosts(false)}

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

              {page === "Facturación" && (
                <div className="case-grid">
                  {billingItems.length === 0 ? (
                    <div className="case-card" style={{ padding: 20 }}>
                      <h3>Estado de cuenta</h3>
                      <p>No tienes cobros o mensualidades registradas por el momento.</p>
                    </div>
                  ) : (
                    billingItems.map((item) => {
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
              )}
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

      {lightboxImage && (
        <div
          className="login-overlay"
          onClick={() => setLightboxImage(null)}
          style={{ zIndex: 999 }}
        >
          <div
            className="login-card"
            onClick={(e) => e.stopPropagation()}
            style={{ maxWidth: 820, width: "92%", padding: 16 }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 10,
              }}
            >
              <strong style={{ fontSize: 14 }}>{lightboxImage.title}</strong>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                aria-label="Cerrar captura"
                style={{ background: "none", border: 0, cursor: "pointer" }}
              >
                <X size={20} />
              </button>
            </div>
            <img
              src={lightboxImage.url}
              alt={lightboxImage.title}
              style={{
                width: "100%",
                maxHeight: "75vh",
                objectFit: "contain",
                borderRadius: 8,
                display: "block",
              }}
            />
          </div>
        </div>
      )}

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
          const showBadge = name === "Mentes Nexus" && unreadMentesCount > 0;
          return (
            <button
              key={name}
              onClick={() => setPage(name)}
              className={page === name ? "on" : ""}
              style={{ position: "relative" }}
            >
              <Icon size={19} />
              <span>{name.replace("Mis ", "")}</span>
              {showBadge && (
                <span
                  style={{
                    position: "absolute",
                    top: 4,
                    right: 12,
                    width: 8,
                    height: 8,
                    borderRadius: 999,
                    background: "#ff5a1f",
                  }}
                />
              )}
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
