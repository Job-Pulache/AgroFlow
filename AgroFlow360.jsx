import React, { useState, useMemo, createContext, useContext } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line,
} from "recharts";
import {
  LayoutDashboard, Droplets, Truck, ShieldCheck, PackageCheck, Send,
  BarChart3, FileText, Users, Settings, Search, Bell, ChevronDown,
  ChevronRight, Sun, Moon, CheckCircle2, AlertCircle, Clock, Paperclip,
  ChevronLeft, Filter, Download, Server, RefreshCw,
  ArrowLeft, Image as ImageIcon,
} from "lucide-react";

/* ============================================================
   THEME
============================================================ */
const THEMES = {
  light: {
    bg: "#f4f6f8", panel: "#ffffff", panelAlt: "#fbfcfd",
    sidebarBg: "#0c1c30", sidebarText: "#8fa2b7", sidebarTextActive: "#ffffff",
    sidebarActiveBg: "#15304f", sidebarLine: "#1c2f47", sidebarBrandLine: "#1c2f47",
    border: "#dde3e9", borderSoft: "#ecf0f3", text: "#182430", textSoft: "#5c6b7a",
    textFaint: "#8b98a5", navy: "#0c1c30", accent: "#1d5498", accentSoft: "#eaf1fa",
    green: "#1c7a4d", greenBg: "#e8f5ee", red: "#b23327", redBg: "#fbeae8",
    amber: "#a3691a", amberBg: "#faf1e2", headerBg: "#ffffff",
    shadow: "0 1px 2px rgba(12,28,48,0.06)",
  },
  dark: {
    bg: "#0a121e", panel: "#101a29", panelAlt: "#0d1622",
    sidebarBg: "#060d16", sidebarText: "#6c8198", sidebarTextActive: "#ffffff",
    sidebarActiveBg: "#152640", sidebarLine: "#182636", sidebarBrandLine: "#182636",
    border: "#213047", borderSoft: "#182234", text: "#e6edf5", textSoft: "#93a4b8",
    textFaint: "#5f7085", navy: "#e6edf5", accent: "#5b9be0", accentSoft: "#132437",
    green: "#4fcb92", greenBg: "#0f2a20", red: "#e57668", redBg: "#331714",
    amber: "#e0a752", amberBg: "#332409", headerBg: "#0d1826",
    shadow: "0 1px 2px rgba(0,0,0,0.35)",
  },
};
const ThemeCtx = createContext(null);
const useTheme = () => useContext(ThemeCtx);

/* ============================================================
   SIMULATED DATA
============================================================ */
const FUNDOS = ["Fundo San José", "Fundo Las Palmas", "Fundo El Mirador", "Fundo Santa Rosa"];
const SUPERVISORES = ["Luis Rojas", "Carlos Medina", "Ana Torres", "Jorge Salinas"];
const OPERARIOS = ["José Pérez", "Marco Silva", "Elena Vidal", "Rubén Castro", "Patricia Ruiz"];
const TURNOS = ["Mañana", "Tarde", "Noche"];
const ESTADOS = ["Validado", "Pendiente", "Observado"];

const productividadFundo = [
  { name: "San José", value: 94 },
  { name: "Las Palmas", value: 89 },
  { name: "El Mirador", value: 97 },
  { name: "Santa Rosa", value: 91 },
];
const registrosTurno = [
  { name: "Mañana", value: 1240 },
  { name: "Tarde", value: 980 },
  { name: "Noche", value: 236 },
];
const operacionesSupervisor = [
  { name: "L. Rojas", value: 412 },
  { name: "C. Medina", value: 380 },
  { name: "A. Torres", value: 365 },
  { name: "J. Salinas", value: 298 },
];
const evolucionSemanal = [
  { name: "Lun", value: 320 }, { name: "Mar", value: 340 }, { name: "Mié", value: 310 },
  { name: "Jue", value: 360 }, { name: "Vie", value: 400 }, { name: "Sáb", value: 280 },
  { name: "Dom", value: 190 },
];

function genRegistros() {
  const rows = [];
  const base = new Date(2026, 6, 1);
  for (let i = 0; i < 42; i++) {
    const d = new Date(base.getTime() + i * 5 * 3600 * 1000);
    const estado = ESTADOS[i % 7 === 0 ? 2 : i % 4 === 0 ? 1 : 0];
    rows.push({
      id: `REG-2026-${(1000 + i).toString().padStart(6, "0")}`,
      fecha: d.toISOString().slice(0, 10),
      campana: "Campaña 2026",
      supervisor: SUPERVISORES[i % SUPERVISORES.length],
      operario: OPERARIOS[i % OPERARIOS.length],
      fundo: FUNDOS[i % FUNDOS.length],
      lote: `${String.fromCharCode(65 + (i % 5))}-${10 + (i % 9)}`,
      turno: TURNOS[i % TURNOS.length],
      cantidad: 180 + ((i * 17) % 140),
      observadas: i % 4 === 0 ? 3 + (i % 5) : 0,
      estado,
    });
  }
  return rows;
}
const REGISTROS = genRegistros();

const USUARIOS = [
  { nombre: "Rosa Delgado", rol: "Administrador", email: "r.delgado@agroflow.pe", estado: "Activo", acceso: "Hoy, 08:14" },
  { nombre: "Luis Rojas", rol: "Supervisor", email: "l.rojas@agroflow.pe", estado: "Activo", acceso: "Hoy, 06:02" },
  { nombre: "Carlos Medina", rol: "Supervisor", email: "c.medina@agroflow.pe", estado: "Activo", acceso: "Hoy, 06:11" },
  { nombre: "Ana Torres", rol: "Supervisor", email: "a.torres@agroflow.pe", estado: "Activo", acceso: "Ayer, 17:40" },
  { nombre: "Milagros Chunga", rol: "Asistente", email: "m.chunga@agroflow.pe", estado: "Activo", acceso: "Hoy, 07:22" },
  { nombre: "Fernando Ipanaqué", rol: "Gerencia", email: "f.ipanaque@agroflow.pe", estado: "Activo", acceso: "Hoy, 09:00" },
  { nombre: "José Purizaga", rol: "Supervisor", email: "j.purizaga@agroflow.pe", estado: "Inactivo", acceso: "12 Jun 2026" },
];

/* ============================================================
   NAVIGATION MODEL
============================================================ */
const NAV = [
  { section: null, items: [{ key: "dashboard", label: "Dashboard", icon: LayoutDashboard }] },
  {
    section: "Operaciones",
    items: [
      { key: "lavado", label: "Lavado de Jabas", icon: Droplets },
      { key: "recepcion", label: "Recepción de Fruta", icon: Truck, soon: true },
      { key: "calidad", label: "Calidad", icon: ShieldCheck, soon: true },
      { key: "packing", label: "Packing", icon: PackageCheck, soon: true },
      { key: "despacho", label: "Despacho", icon: Send, soon: true },
    ],
  },
  {
    section: null,
    items: [
      { key: "bi", label: "Business Intelligence", icon: BarChart3 },
      { key: "reportes", label: "Reportes", icon: FileText },
      { key: "usuarios", label: "Usuarios", icon: Users },
      { key: "config", label: "Configuración", icon: Settings },
    ],
  },
];
const LABELS = {};
NAV.forEach((g) => g.items.forEach((i) => (LABELS[i.key] = i.label)));
LABELS["lavado-registro"] = "Nuevo Registro";
LABELS["lavado-consulta"] = "Consulta de Registros";
LABELS["lavado-detalle"] = "Detalle de Registro";

/* ============================================================
   SMALL PRIMITIVES
============================================================ */
function StatusPill({ estado }) {
  const t = useTheme();
  const map = {
    Validado: { c: t.green, bg: t.greenBg, Icon: CheckCircle2 },
    Pendiente: { c: t.amber, bg: t.amberBg, Icon: Clock },
    Observado: { c: t.red, bg: t.redBg, Icon: AlertCircle },
  };
  const m = map[estado] || map.Pendiente;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 5,
      fontFamily: "'JetBrains Mono', monospace", fontSize: 10.5,
      color: m.c, background: m.bg, border: `1px solid ${m.c}33`,
      padding: "2px 8px", borderRadius: 3,
    }}>
      <m.Icon size={11} strokeWidth={2.3} />{estado}
    </span>
  );
}

function Field({ label, children }) {
  const t = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
      <label style={{ fontSize: 11, fontFamily: "'IBM Plex Sans Condensed', sans-serif", fontWeight: 600, letterSpacing: 0.3, textTransform: "uppercase", color: t.textFaint }}>{label}</label>
      {children}
    </div>
  );
}
function inputStyle(t) {
  return {
    width: "100%", padding: "8px 10px", fontSize: 13, borderRadius: 4,
    border: `1px solid ${t.border}`, background: t.panelAlt, color: t.text,
    outline: "none", fontFamily: "inherit",
  };
}

function KpiStat({ label, value, unit, tone }) {
  const t = useTheme();
  const color = tone === "green" ? t.green : tone === "amber" ? t.amber : t.navy;
  return (
    <div style={{ flex: 1, minWidth: 150, padding: "16px 18px", background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5 }}>
      <div style={{ fontSize: 10.5, fontWeight: 600, letterSpacing: 0.4, textTransform: "uppercase", color: t.textFaint, marginBottom: 8 }}>{label}</div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 5 }}>
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 25, fontWeight: 600, color }}>{value}</span>
        {unit && <span style={{ fontSize: 11.5, color: t.textSoft }}>{unit}</span>}
      </div>
    </div>
  );
}

function ChartPanel({ title, subtitle, children, height = 220 }) {
  const t = useTheme();
  return (
    <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: "16px 18px", flex: 1, minWidth: 320 }}>
      <div style={{ fontSize: 12.5, fontWeight: 600, color: t.text, marginBottom: 2 }}>{title}</div>
      {subtitle && <div style={{ fontSize: 11, color: t.textFaint, marginBottom: 10 }}>{subtitle}</div>}
      <div style={{ height }}>{children}</div>
    </div>
  );
}

function Btn({ children, variant = "primary", onClick, icon: Icon, size = "md" }) {
  const t = useTheme();
  const styles = {
    primary: { background: t.navy === t.text ? t.accent : t.accent, color: "#fff", border: `1px solid ${t.accent}` },
    ghost: { background: "transparent", color: t.textSoft, border: `1px solid ${t.border}` },
    danger: { background: "transparent", color: t.red, border: `1px solid ${t.red}55` },
  };
  const pad = size === "sm" ? "6px 11px" : "8px 15px";
  return (
    <button onClick={onClick} style={{
      ...styles[variant], padding: pad, borderRadius: 4, fontSize: 12.5, fontWeight: 500,
      cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 7,
      fontFamily: "inherit", transition: "opacity .12s",
    }}
      onMouseEnter={(e) => (e.currentTarget.style.opacity = 0.85)}
      onMouseLeave={(e) => (e.currentTarget.style.opacity = 1)}
    >
      {Icon && <Icon size={14} strokeWidth={2} />}{children}
    </button>
  );
}

/* ============================================================
   SIDEBAR
============================================================ */
function Sidebar({ active, setActive, collapsed }) {
  const t = useTheme();
  const [opsOpen, setOpsOpen] = useState(true);
  const isLavadoFamily = active.startsWith("lavado");

  return (
    <aside style={{
      width: collapsed ? 64 : 244, background: t.sidebarBg, display: "flex", flexDirection: "column",
      flexShrink: 0, transition: "width .15s ease", overflow: "hidden",
    }}>
      <div style={{ padding: collapsed ? "18px 0" : "18px 18px 15px 18px", borderBottom: `1px solid ${t.sidebarBrandLine}`, display: "flex", justifyContent: collapsed ? "center" : "flex-start" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <div style={{
            width: 26, height: 26, borderRadius: 6, background: "linear-gradient(160deg,#1d5498,#123457)",
            display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
            fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#fff", fontWeight: 700,
          }}>AF</div>
          {!collapsed && (
            <div>
              <div style={{ color: "#fff", fontSize: 13.5, fontWeight: 600, letterSpacing: 0.2 }}>AgroFlow 360</div>
              <div style={{ color: "#5f7995", fontSize: 9.5, fontFamily: "'JetBrains Mono', monospace", letterSpacing: 0.4 }}>ENTERPRISE OPERATIONS</div>
            </div>
          )}
        </div>
      </div>

      <nav style={{ flex: 1, overflowY: "auto", padding: "12px 10px" }}>
        {NAV.map((group, gi) => (
          <div key={gi} style={{ marginBottom: 4 }}>
            {group.section && !collapsed && (
              <div
                onClick={() => setOpsOpen((v) => !v)}
                style={{
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  padding: "12px 10px 6px 10px", cursor: "pointer",
                  fontSize: 10, fontWeight: 600, letterSpacing: 1, textTransform: "uppercase",
                  color: "#42597a",
                }}
              >
                {group.section}
                {opsOpen ? <ChevronDown size={12} /> : <ChevronRight size={12} />}
              </div>
            )}
            {(!group.section || opsOpen || collapsed) && group.items.map((item) => {
              const isActive = item.key === "lavado" ? isLavadoFamily : active === item.key;
              return (
                <div
                  key={item.key}
                  onClick={() => !item.soon && setActive(item.key === "lavado" ? "lavado-consulta" : item.key)}
                  title={collapsed ? item.label : undefined}
                  style={{
                    display: "flex", alignItems: "center", gap: 10,
                    padding: collapsed ? "9px 0" : "8px 10px",
                    justifyContent: collapsed ? "center" : "flex-start",
                    marginLeft: group.section && !collapsed ? 4 : 0,
                    borderRadius: 4, marginBottom: 1,
                    cursor: item.soon ? "default" : "pointer",
                    color: isActive ? t.sidebarTextActive : t.sidebarText,
                    background: isActive ? t.sidebarActiveBg : "transparent",
                    borderLeft: isActive ? "2px solid #4a90d9" : "2px solid transparent",
                    opacity: item.soon ? 0.55 : 1,
                    fontSize: 12.6,
                  }}
                >
                  <item.icon size={15} strokeWidth={1.9} style={{ flexShrink: 0 }} />
                  {!collapsed && <span style={{ flex: 1 }}>{item.label}</span>}
                  {!collapsed && item.soon && (
                    <span style={{ fontSize: 8.5, fontFamily: "'JetBrains Mono', monospace", background: "#152436", padding: "1px 5px", borderRadius: 2, color: "#6c86a3", border: "1px solid #223349" }}>SOON</span>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      {!collapsed && (
        <div style={{ padding: "12px 18px", borderTop: `1px solid ${t.sidebarBrandLine}`, fontFamily: "'JetBrains Mono', monospace", fontSize: 9.5 }}>
          <div style={{ color: "#5f7995" }}>v1.0.4 · Módulo Lavado de Jabas</div>
        </div>
      )}
    </aside>
  );
}

/* ============================================================
   HEADER
============================================================ */
function Header({ active, dark, setDark, collapsed, setCollapsed }) {
  const t = useTheme();
  const crumbTrail = () => {
    if (active.startsWith("lavado")) {
      const sub = { "lavado-consulta": "Consulta", "lavado-registro": "Nuevo Registro", "lavado-detalle": "Detalle" }[active] || "Consulta";
      return ["Operaciones", "Lavado de Jabas", sub];
    }
    if (active === "dashboard") return ["Dashboard"];
    return [LABELS[active] || active];
  };
  return (
    <header style={{
      height: 56, background: t.headerBg, borderBottom: `1px solid ${t.border}`,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 20px", gap: 16, flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 14, minWidth: 0 }}>
        <button onClick={() => setCollapsed((v) => !v)} style={{ background: "none", border: "none", cursor: "pointer", color: t.textSoft, padding: 4 }}>
          <div style={{ width: 16, display: "flex", flexDirection: "column", gap: 3 }}>
            <div style={{ height: 1.5, background: t.textSoft }} />
            <div style={{ height: 1.5, background: t.textSoft }} />
            <div style={{ height: 1.5, background: t.textSoft }} />
          </div>
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: t.textFaint, whiteSpace: "nowrap", overflow: "hidden" }}>
          {crumbTrail().map((c, i, arr) => (
            <React.Fragment key={i}>
              <span style={{ color: i === arr.length - 1 ? t.text : t.textFaint, fontWeight: i === arr.length - 1 ? 600 : 400 }}>{c}</span>
              {i < arr.length - 1 && <ChevronRight size={12} style={{ opacity: 0.5 }} />}
            </React.Fragment>
          ))}
        </div>
      </div>

      <div style={{ flex: 1, maxWidth: 380, display: "flex", alignItems: "center", gap: 8, background: t.panelAlt, border: `1px solid ${t.border}`, borderRadius: 5, padding: "6px 10px" }}>
        <Search size={14} color={t.textFaint} />
        <input placeholder="Buscar registros, lotes, supervisores…" style={{ border: "none", background: "transparent", outline: "none", fontSize: 12.5, color: t.text, width: "100%" }} />
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11.5, color: t.textSoft, fontFamily: "'JetBrains Mono', monospace" }}>
          <span style={{ padding: "3px 8px", background: t.accentSoft, color: t.accent, borderRadius: 3, border: `1px solid ${t.accent}33` }}>Campaña 2026</span>
        </div>
        <div style={{ fontSize: 11.5, color: t.textFaint, fontFamily: "'JetBrains Mono', monospace" }}>10 Jul 2026</div>

        <button onClick={() => setDark((v) => !v)} style={{ background: "none", border: `1px solid ${t.border}`, borderRadius: 5, width: 30, height: 30, display: "flex", alignItems: "center", justifyContent: "center", cursor: "pointer", color: t.textSoft }}>
          {dark ? <Sun size={14} /> : <Moon size={14} />}
        </button>

        <div style={{ position: "relative" }}>
          <Bell size={17} color={t.textSoft} />
          <span style={{ position: "absolute", top: -3, right: -3, width: 7, height: 7, borderRadius: "50%", background: t.red }} />
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 9, paddingLeft: 14, borderLeft: `1px solid ${t.border}` }}>
          <div style={{ width: 28, height: 28, borderRadius: "50%", background: t.accent, color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11, fontWeight: 600 }}>RD</div>
          <div style={{ lineHeight: 1.25 }}>
            <div style={{ fontSize: 12, fontWeight: 600, color: t.text }}>Rosa Delgado</div>
            <div style={{ fontSize: 10, color: t.textFaint }}>Administrador</div>
          </div>
        </div>
      </div>
    </header>
  );
}

/* ============================================================
   STATUS BAR
============================================================ */
function StatusBar() {
  const t = useTheme();
  return (
    <div style={{
      height: 28, borderTop: `1px solid ${t.border}`, background: t.panelAlt,
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0 18px", fontSize: 10.5, color: t.textFaint, fontFamily: "'JetBrains Mono', monospace", flexShrink: 0,
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <Server size={11} /> <span style={{ width: 6, height: 6, borderRadius: "50%", background: t.green, display: "inline-block" }} /> Servidor operativo
        </span>
        <span style={{ display: "flex", alignItems: "center", gap: 5 }}><RefreshCw size={11} /> Última sincronización: hace 2 min</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
        <span>Base de datos: PostgreSQL 16</span>
        <span>Build: 1.0.4-stable</span>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: DASHBOARD
============================================================ */
function DashboardPage() {
  const t = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Dashboard Ejecutivo</div>
        <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>Vista consolidada de operaciones — Campaña 2026</div>
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <KpiStat label="Jabas registradas hoy" value="2,456" unit="un." />
        <KpiStat label="Registros pendientes" value="18" tone="amber" />
        <KpiStat label="Supervisores activos" value="12" />
        <KpiStat label="Productividad" value="96" unit="%" tone="green" />
        <KpiStat label="Tiempo promedio de registro" value="1.8" unit="min" />
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <ChartPanel title="Productividad por fundo" subtitle="Porcentaje de cumplimiento operativo">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productividadFundo}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={{ stroke: t.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Bar dataKey="value" fill={t.accent} radius={[3, 3, 0, 0]} barSize={28} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Registros por turno" subtitle="Distribución diaria">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={registrosTurno}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={{ stroke: t.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Bar dataKey="value" fill={t.green} radius={[3, 3, 0, 0]} barSize={34} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <ChartPanel title="Operaciones por supervisor" subtitle="Registros acumulados — mes en curso">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={operacionesSupervisor} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} horizontal={false} />
              <XAxis type="number" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <YAxis dataKey="name" type="category" tick={{ fontSize: 11, fill: t.textSoft }} axisLine={false} tickLine={false} width={70} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Bar dataKey="value" fill={t.accent} radius={[0, 3, 3, 0]} barSize={16} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>

        <ChartPanel title="Evolución semanal" subtitle="Total de registros por día">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={evolucionSemanal}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={{ stroke: t.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Line type="monotone" dataKey="value" stroke={t.accent} strokeWidth={2} dot={{ r: 3, fill: t.accent }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: LAVADO — CONSULTA
============================================================ */
function ConsultaPage({ goRegistro, goDetalle }) {
  const t = useTheme();
  const [page, setPage] = useState(1);
  const [filters, setFilters] = useState({ supervisor: "", fundo: "", turno: "", estado: "", q: "" });
  const perPage = 8;

  const filtered = useMemo(() => REGISTROS.filter((r) =>
    (!filters.supervisor || r.supervisor === filters.supervisor) &&
    (!filters.fundo || r.fundo === filters.fundo) &&
    (!filters.turno || r.turno === filters.turno) &&
    (!filters.estado || r.estado === filters.estado) &&
    (!filters.q || r.id.toLowerCase().includes(filters.q.toLowerCase()) || r.operario.toLowerCase().includes(filters.q.toLowerCase()))
  ), [filters]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / perPage));
  const rows = filtered.slice((page - 1) * perPage, page * perPage);

  const selStyle = { ...inputStyle(t), padding: "6px 8px", fontSize: 12 };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Lavado de Jabas — Consulta de Registros</div>
          <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>{filtered.length} registros encontrados</div>
        </div>
        <Btn icon={Droplets} onClick={goRegistro}>Nuevo Registro</Btn>
      </div>

      <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: 14, display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 6, color: t.textFaint, fontSize: 11.5, marginBottom: 6 }}><Filter size={13} /> Filtros</div>
        <select style={selStyle} value={filters.supervisor} onChange={(e) => { setFilters({ ...filters, supervisor: e.target.value }); setPage(1); }}>
          <option value="">Supervisor</option>
          {SUPERVISORES.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={selStyle} value={filters.fundo} onChange={(e) => { setFilters({ ...filters, fundo: e.target.value }); setPage(1); }}>
          <option value="">Fundo</option>
          {FUNDOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={selStyle} value={filters.turno} onChange={(e) => { setFilters({ ...filters, turno: e.target.value }); setPage(1); }}>
          <option value="">Turno</option>
          {TURNOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <select style={selStyle} value={filters.estado} onChange={(e) => { setFilters({ ...filters, estado: e.target.value }); setPage(1); }}>
          <option value="">Estado</option>
          {ESTADOS.map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
        <input style={{ ...selStyle, minWidth: 200 }} placeholder="Buscar por ID u operario…" value={filters.q} onChange={(e) => { setFilters({ ...filters, q: e.target.value }); setPage(1); }} />
      </div>

      <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ background: t.panelAlt }}>
              {["ID", "Fecha", "Supervisor", "Operario", "Fundo", "Lote", "Turno", "Cantidad", "Estado", ""].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "9px 14px", fontSize: 10.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4, color: t.textFaint, borderBottom: `1px solid ${t.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id} onClick={() => goDetalle(r)} style={{ cursor: "pointer" }}
                onMouseEnter={(e) => (e.currentTarget.style.background = t.panelAlt)}
                onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
              >
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: t.accent }}>{r.id}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textSoft }}>{r.fecha}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.text }}>{r.supervisor}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.text }}>{r.operario}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textSoft }}>{r.fundo}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: t.textSoft }}>{r.lote}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textSoft }}>{r.turno}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, fontFamily: "'JetBrains Mono', monospace", color: t.text }}>{r.cantidad}</td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}` }}><StatusPill estado={r.estado} /></td>
                <td style={{ padding: "9px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textFaint }}><ChevronRight size={14} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 12, color: t.textFaint }}>
        <span>Página {page} de {totalPages}</span>
        <div style={{ display: "flex", gap: 6 }}>
          <button onClick={() => setPage((p) => Math.max(1, p - 1))} style={{ border: `1px solid ${t.border}`, background: t.panel, borderRadius: 4, padding: "5px 9px", cursor: "pointer", color: t.textSoft }}><ChevronLeft size={13} /></button>
          <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} style={{ border: `1px solid ${t.border}`, background: t.panel, borderRadius: 4, padding: "5px 9px", cursor: "pointer", color: t.textSoft }}><ChevronRight size={13} /></button>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: LAVADO — REGISTRO (FORM)
============================================================ */
function RegistroPage({ goConsulta }) {
  const t = useTheme();
  const [saved, setSaved] = useState(false);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 860 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={goConsulta} style={{ background: "none", border: `1px solid ${t.border}`, borderRadius: 5, padding: 6, cursor: "pointer", color: t.textSoft }}><ArrowLeft size={14} /></button>
        <div>
          <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Nuevo Registro — Lavado de Jabas</div>
          <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 2 }}>Complete el formulario con la información recogida en campo</div>
        </div>
      </div>

      {saved && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.greenBg, color: t.green, border: `1px solid ${t.green}33`, borderRadius: 5, padding: "10px 14px", fontSize: 12.5 }}>
          <CheckCircle2 size={15} /> Registro guardado correctamente — ID asignado REG-2026-001043
        </div>
      )}

      <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: 22 }}>
        <div style={{ fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, color: t.textFaint, marginBottom: 14, borderBottom: `1px solid ${t.borderSoft}`, paddingBottom: 10 }}>Información general</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
          <Field label="Fecha"><input type="date" defaultValue="2026-07-10" style={inputStyle(t)} /></Field>
          <Field label="Campaña">
            <select style={inputStyle(t)} defaultValue="Campaña 2026"><option>Campaña 2026</option><option>Campaña 2025</option></select>
          </Field>
          <Field label="Turno">
            <select style={inputStyle(t)}>{TURNOS.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label="Supervisor">
            <select style={inputStyle(t)}>{SUPERVISORES.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label="Operario">
            <select style={inputStyle(t)}>{OPERARIOS.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label="Fundo">
            <select style={inputStyle(t)}>{FUNDOS.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
          <Field label="Lote"><input placeholder="Ej. A-15" style={inputStyle(t)} /></Field>
        </div>

        <div style={{ fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, color: t.textFaint, marginBottom: 14, borderBottom: `1px solid ${t.borderSoft}`, paddingBottom: 10 }}>Detalle del lavado</div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}>
          <Field label="Cantidad de jabas"><input type="number" placeholder="Ej. 245" style={inputStyle(t)} /></Field>
          <Field label="Cantidad observadas"><input type="number" placeholder="0" style={inputStyle(t)} /></Field>
          <Field label="Estado">
            <select style={inputStyle(t)}>{ESTADOS.map((x) => <option key={x}>{x}</option>)}</select>
          </Field>
        </div>
        <div style={{ marginBottom: 20 }}>
          <Field label="Observaciones">
            <textarea rows={3} placeholder="Ingrese observaciones adicionales del lote o del proceso de lavado…" style={{ ...inputStyle(t), resize: "vertical" }} />
          </Field>
        </div>

        <div style={{ marginBottom: 4 }}>
          <Field label="Fotografías">
            <div style={{ display: "flex", alignItems: "center", gap: 10, border: `1px dashed ${t.border}`, borderRadius: 5, padding: "14px 16px", color: t.textFaint, fontSize: 12.5 }}>
              <Paperclip size={15} />
              Arrastre imágenes aquí o
              <span style={{ color: t.accent, fontWeight: 500, cursor: "pointer" }}>seleccione archivos</span>
            </div>
          </Field>
        </div>
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end" }}>
        <Btn variant="ghost" onClick={goConsulta}>Cancelar</Btn>
        <Btn onClick={() => setSaved(true)}>Guardar Registro</Btn>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: LAVADO — DETALLE
============================================================ */
function DetallePage({ record, goConsulta }) {
  const t = useTheme();
  if (!record) return null;
  const events = [
    { who: record.operario, action: "Ejecutó el lavado en campo", when: `${record.fecha} · ${record.turno}` },
    { who: record.supervisor, action: "Registró la información en la plataforma", when: `${record.fecha} · 14:32` },
    { who: "Sistema", action: "Validación automática de campos obligatorios", when: `${record.fecha} · 14:32` },
    { who: "Rosa Delgado", action: `Marcó el registro como "${record.estado}"`, when: `${record.fecha} · 16:05` },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 960 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <button onClick={goConsulta} style={{ background: "none", border: `1px solid ${t.border}`, borderRadius: 5, padding: 6, cursor: "pointer", color: t.textSoft }}><ArrowLeft size={14} /></button>
        <div>
          <div style={{ fontSize: 19, fontWeight: 600, color: t.text, fontFamily: "'JetBrains Mono', monospace" }}>{record.id}</div>
          <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 2 }}>Detalle de registro · Lavado de Jabas</div>
        </div>
        <div style={{ marginLeft: "auto" }}><StatusPill estado={record.estado} /></div>
      </div>

      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <div style={{ flex: 2, minWidth: 340, background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: 20 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, color: t.textFaint, marginBottom: 14 }}>Información del registro</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            {[
              ["Fecha", record.fecha], ["Campaña", record.campana], ["Supervisor", record.supervisor],
              ["Operario", record.operario], ["Fundo", record.fundo], ["Lote", record.lote],
              ["Turno", record.turno], ["Cantidad de jabas", record.cantidad], ["Cantidad observadas", record.observadas],
            ].map(([l, v]) => (
              <div key={l}>
                <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 0.4, color: t.textFaint, marginBottom: 3 }}>{l}</div>
                <div style={{ fontSize: 13, color: t.text }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${t.borderSoft}` }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 0.4, color: t.textFaint, marginBottom: 5 }}>Observaciones</div>
            <div style={{ fontSize: 12.8, color: t.textSoft, lineHeight: 1.6 }}>
              {record.observadas > 0 ? `Se detectaron ${record.observadas} unidades observadas por presencia de residuos. Se recomienda reforzar el enjuague en el siguiente turno.` : "Sin observaciones registradas para este lote."}
            </div>
          </div>
          <div style={{ marginTop: 18, paddingTop: 14, borderTop: `1px solid ${t.borderSoft}` }}>
            <div style={{ fontSize: 10, textTransform: "uppercase", letterSpacing: 0.4, color: t.textFaint, marginBottom: 8 }}>Fotografías</div>
            <div style={{ display: "flex", gap: 10 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} style={{ width: 80, height: 62, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panelAlt, display: "flex", alignItems: "center", justifyContent: "center", color: t.textFaint }}>
                  <ImageIcon size={18} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 260, background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: 20 }}>
          <div style={{ fontSize: 11.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.5, color: t.textFaint, marginBottom: 16 }}>Auditoría · Historial</div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            {events.map((e, i) => (
              <div key={i} style={{ display: "flex", gap: 10, paddingBottom: 16, position: "relative" }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{ width: 8, height: 8, borderRadius: "50%", background: t.accent, flexShrink: 0, marginTop: 3 }} />
                  {i < events.length - 1 && <div style={{ width: 1.5, flex: 1, background: t.borderSoft, marginTop: 3 }} />}
                </div>
                <div>
                  <div style={{ fontSize: 12.3, color: t.text, fontWeight: 500 }}>{e.who}</div>
                  <div style={{ fontSize: 12, color: t.textSoft, marginTop: 1 }}>{e.action}</div>
                  <div style={{ fontSize: 10.5, color: t.textFaint, marginTop: 2, fontFamily: "'JetBrains Mono', monospace" }}>{e.when}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: BUSINESS INTELLIGENCE
============================================================ */
function BiPage() {
  const t = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
      <div>
        <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Business Intelligence</div>
        <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>Dashboard gerencial — indicadores consolidados de operación</div>
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <KpiStat label="Productividad global" value="96" unit="%" tone="green" />
        <KpiStat label="Tasa de errores" value="1.4" unit="%" tone="amber" />
        <KpiStat label="Registros diarios" value="2,456" />
        <KpiStat label="Registros mensuales" value="58,940" />
      </div>
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap" }}>
        <ChartPanel title="Comparativo de productividad por fundo" subtitle="Campaña 2026 vs. Campaña 2025 (referencial)">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={productividadFundo}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={{ stroke: t.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Bar dataKey="value" fill={t.accent} radius={[3, 3, 0, 0]} barSize={30} />
            </BarChart>
          </ResponsiveContainer>
        </ChartPanel>
        <ChartPanel title="Evolución de registros" subtitle="Últimos 7 días">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={evolucionSemanal}>
              <CartesianGrid strokeDasharray="3 3" stroke={t.borderSoft} vertical={false} />
              <XAxis dataKey="name" tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={{ stroke: t.border }} tickLine={false} />
              <YAxis tick={{ fontSize: 10.5, fill: t.textFaint }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ fontSize: 12, borderRadius: 4, border: `1px solid ${t.border}`, background: t.panel }} />
              <Line type="monotone" dataKey="value" stroke={t.green} strokeWidth={2} dot={{ r: 3, fill: t.green }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartPanel>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: REPORTES
============================================================ */
function ReportesPage() {
  const t = useTheme();
  const [gen, setGen] = useState(null);
  const reports = [
    { id: "Reporte Diario", desc: "Consolidado de registros del día en curso, por fundo y supervisor." },
    { id: "Reporte Semanal", desc: "Resumen operativo de la semana con comparativo de productividad." },
    { id: "Reporte Mensual", desc: "Cierre mensual con indicadores de calidad y trazabilidad." },
  ];
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div>
        <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Reportes</div>
        <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>Generación de reportes operativos en formato Excel o PDF</div>
      </div>
      {gen && (
        <div style={{ display: "flex", alignItems: "center", gap: 8, background: t.greenBg, color: t.green, border: `1px solid ${t.green}33`, borderRadius: 5, padding: "10px 14px", fontSize: 12.5 }}>
          <CheckCircle2 size={15} /> {gen} generado correctamente.
        </div>
      )}
      <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
        {reports.map((r) => (
          <div key={r.id} style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: 18, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 16 }}>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 600, color: t.text, display: "flex", alignItems: "center", gap: 8 }}><FileText size={15} color={t.accent} /> {r.id}</div>
              <div style={{ fontSize: 12, color: t.textFaint, marginTop: 4 }}>{r.desc}</div>
            </div>
            <div style={{ display: "flex", gap: 8, flexShrink: 0 }}>
              <Btn variant="ghost" size="sm" icon={Download} onClick={() => setGen(`${r.id} (Excel)`)}>Excel</Btn>
              <Btn variant="ghost" size="sm" icon={Download} onClick={() => setGen(`${r.id} (PDF)`)}>PDF</Btn>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: USUARIOS
============================================================ */
function UsuariosPage() {
  const t = useTheme();
  const roleTone = { Administrador: t.accent, Supervisor: t.text, Asistente: t.text, Gerencia: t.green };
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Usuarios</div>
          <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>Gestión de accesos — Administrador, Supervisor, Asistente, Gerencia</div>
        </div>
        <Btn icon={Users}>Nuevo Usuario</Btn>
      </div>
      <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, overflow: "hidden" }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5 }}>
          <thead>
            <tr style={{ background: t.panelAlt }}>
              {["Nombre", "Rol", "Correo", "Estado", "Último acceso"].map((h) => (
                <th key={h} style={{ textAlign: "left", padding: "9px 14px", fontSize: 10.5, fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4, color: t.textFaint, borderBottom: `1px solid ${t.border}` }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {USUARIOS.map((u) => (
              <tr key={u.email}>
                <td style={{ padding: "10px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.text, fontWeight: 500 }}>{u.nombre}</td>
                <td style={{ padding: "10px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: roleTone[u.rol] }}>{u.rol}</td>
                <td style={{ padding: "10px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textSoft, fontFamily: "'JetBrains Mono', monospace", fontSize: 11.7 }}>{u.email}</td>
                <td style={{ padding: "10px 14px", borderBottom: `1px solid ${t.borderSoft}` }}>
                  <span style={{ fontSize: 10.5, padding: "2px 8px", borderRadius: 3, fontFamily: "'JetBrains Mono', monospace", color: u.estado === "Activo" ? t.green : t.textFaint, background: u.estado === "Activo" ? t.greenBg : t.borderSoft, border: `1px solid ${u.estado === "Activo" ? t.green + "33" : t.border}` }}>{u.estado}</span>
                </td>
                <td style={{ padding: "10px 14px", borderBottom: `1px solid ${t.borderSoft}`, color: t.textFaint }}>{u.acceso}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: CONFIGURACIÓN
============================================================ */
function ConfigPage({ dark, setDark }) {
  const t = useTheme();
  const Row = ({ label, sub, children }) => (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 0", borderBottom: `1px solid ${t.borderSoft}` }}>
      <div><div style={{ fontSize: 13, color: t.text, fontWeight: 500 }}>{label}</div>{sub && <div style={{ fontSize: 11.5, color: t.textFaint, marginTop: 2 }}>{sub}</div>}</div>
      {children}
    </div>
  );
  const Toggle = ({ on, onClick }) => (
    <div onClick={onClick} style={{ width: 38, height: 21, borderRadius: 12, background: on ? t.accent : t.border, position: "relative", cursor: "pointer", transition: "background .15s" }}>
      <div style={{ width: 16, height: 16, borderRadius: "50%", background: "#fff", position: "absolute", top: 2.5, left: on ? 19 : 3, transition: "left .15s" }} />
    </div>
  );
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 18, maxWidth: 640 }}>
      <div>
        <div style={{ fontSize: 19, fontWeight: 600, color: t.text }}>Configuración</div>
        <div style={{ fontSize: 12.5, color: t.textFaint, marginTop: 3 }}>Preferencias de la plataforma y del sistema</div>
      </div>
      <div style={{ background: t.panel, border: `1px solid ${t.border}`, borderRadius: 5, padding: "6px 20px" }}>
        <Row label="Modo de visualización" sub="Alterna entre tema claro y oscuro"><Toggle on={dark} onClick={() => setDark((v) => !v)} /></Row>
        <Row label="Notificaciones por correo" sub="Recibir alertas de registros observados"><Toggle on={true} onClick={() => {}} /></Row>
        <Row label="Campaña activa" sub="Campaña utilizada por defecto en nuevos registros">
          <select style={{ ...inputStyle(t), width: 160 }} defaultValue="Campaña 2026"><option>Campaña 2026</option><option>Campaña 2025</option></select>
        </Row>
        <Row label="Idioma" sub="Idioma de la interfaz">
          <select style={{ ...inputStyle(t), width: 160 }} defaultValue="Español"><option>Español</option><option>English</option></select>
        </Row>
        <Row label="Zona horaria" sub="Utilizada para registros y auditoría">
          <select style={{ ...inputStyle(t), width: 160 }} defaultValue="America/Lima"><option>America/Lima</option><option>UTC</option></select>
        </Row>
      </div>
    </div>
  );
}

/* ============================================================
   PAGE: MÓDULO EN DESARROLLO
============================================================ */
function SoonPage({ label }) {
  const t = useTheme();
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", height: "60vh", gap: 10, textAlign: "center" }}>
      <div style={{ width: 46, height: 46, borderRadius: "50%", border: `1.5px dashed ${t.border}`, display: "flex", alignItems: "center", justifyContent: "center", color: t.textFaint }}>
        <Settings size={20} />
      </div>
      <div style={{ fontSize: 15, fontWeight: 600, color: t.text }}>{label}</div>
      <div style={{ fontSize: 12.5, color: t.textFaint, maxWidth: 360 }}>Este módulo forma parte de la arquitectura modular de AgroFlow 360 y se habilitará en una fase posterior de implementación.</div>
    </div>
  );
}

/* ============================================================
   APP SHELL
============================================================ */
export default function App() {
  const [dark, setDark] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [collapsed, setCollapsed] = useState(false);
  const [selected, setSelected] = useState(null);
  const t = dark ? THEMES.dark : THEMES.light;

  const goDetalle = (r) => { setSelected(r); setActive("lavado-detalle"); };

  let page;
  if (active === "dashboard") page = <DashboardPage />;
  else if (active === "lavado-consulta") page = <ConsultaPage goRegistro={() => setActive("lavado-registro")} goDetalle={goDetalle} />;
  else if (active === "lavado-registro") page = <RegistroPage goConsulta={() => setActive("lavado-consulta")} />;
  else if (active === "lavado-detalle") page = <DetallePage record={selected} goConsulta={() => setActive("lavado-consulta")} />;
  else if (active === "bi") page = <BiPage />;
  else if (active === "reportes") page = <ReportesPage />;
  else if (active === "usuarios") page = <UsuariosPage />;
  else if (active === "config") page = <ConfigPage dark={dark} setDark={setDark} />;
  else page = <SoonPage label={LABELS[active] || active} />;

  return (
    <ThemeCtx.Provider value={t}>
      <div style={{ display: "flex", height: "100vh", width: "100%", background: t.bg, fontFamily: "'IBM Plex Sans','Inter',sans-serif", color: t.text }}>
        <Sidebar active={active} setActive={setActive} collapsed={collapsed} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Header active={active} dark={dark} setDark={setDark} collapsed={collapsed} setCollapsed={setCollapsed} />
          <main style={{ flex: 1, overflowY: "auto", padding: "26px 30px", background: t.bg }}>
            {page}
          </main>
          <StatusBar />
        </div>
      </div>
    </ThemeCtx.Provider>
  );
}
