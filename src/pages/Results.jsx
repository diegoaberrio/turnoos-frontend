import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";

import Topbar from "../components/Topbar.jsx";
import { STORAGE_KEY } from "../data/shiftSchema.js";

import {
  Calendar,
  Building2,
  User,
  Sun,
  Moon,
  Tag,
  Hash,
  CheckCircle2,
  AlertTriangle,
  LayoutGrid,
  FileText,
  ShieldAlert,
  Sparkles,
  Loader2,
  ArrowRight,
  Timer,
  Truck,
  Layers3,
  ArrowLeft,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

const AI_KEY = `${STORAGE_KEY}__ai_done_v1`;

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22, slow: 0.32 };

const pageIn = {
  initial: { opacity: 0, y: 10, filter: "blur(10px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: 10, filter: "blur(10px)" },
  transition: { duration: DUR.slow, ease: EASE },
};

const tabIn = {
  initial: { opacity: 0, y: 8, filter: "blur(8px)" },
  animate: { opacity: 1, y: 0, filter: "blur(0px)" },
  exit: { opacity: 0, y: 8, filter: "blur(8px)" },
  transition: { duration: DUR.med, ease: EASE },
};

export default function Results() {
  const nav = useNavigate();

  const data = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const grouped = useMemo(() => groupByZone(data?.lines || []), [data]);
  const stats = useMemo(() => buildStats(data), [data]);
  const blocks = data?.blocks || [];

  const [tab, setTab] = useState("summary"); // summary | zones | blocks | risks
  const [aiOpen, setAiOpen] = useState(false);
  const [aiStep, setAiStep] = useState(0);
  const [aiUnlock, setAiUnlock] = useState({
    zones: false,
    blocks: false,
    risks: false,
  });

  // AI streaming (2–3s). Solo la 1ª vez por sesión.
  useEffect(() => {
    if (!data) return;
    const done = sessionStorage.getItem(AI_KEY) === "1";
    if (done) return;

    setAiOpen(true);
    setAiStep(0);
    setAiUnlock({ zones: false, blocks: false, risks: false });

    const steps = [
      () => setAiStep(0),
      () => setAiStep(1),
      () => setAiStep(2),
      () => setAiUnlock((u) => ({ ...u, zones: true })),
      () => setAiStep(3),
      () => setAiUnlock((u) => ({ ...u, blocks: true })),
      () => setAiStep(4),
      () => setAiUnlock((u) => ({ ...u, risks: true })),
      () => setAiStep(5),
    ];

    const timers = [];
    const delays = [0, 420, 480, 420, 420, 380, 420, 380, 380];

    let t = 0;
    for (let i = 0; i < steps.length; i++) {
      t += delays[i];
      timers.push(setTimeout(steps[i], t));
    }

    timers.push(
      setTimeout(() => {
        setAiOpen(false);
        sessionStorage.setItem(AI_KEY, "1");
      }, t + 420)
    );

    return () => timers.forEach(clearTimeout);
  }, [data]);

  // Empty state (NO nested app-shell; App.jsx already provides it)
  if (!data) {
    return (
      <motion.div {...pageIn} className="results">
        <Topbar kicker="Informe" title="Results" backTo="/dashboard" />

        <section className="glass pad-lg soft resultsCard">
          <div className="pills">
            <span className="pill dot">
              <AlertTriangle size={16} /> <strong>Sin datos</strong>
            </span>
          </div>

          <p className="p resultsEmptyText">
            Aún no has generado un cambio de turno. Ve al Wizard y crea tu primer
            informe.
          </p>

          <div className="stack resultsEmptyActions">
            <Link className="btn btn-primary" to="/wizard">
              Crear cambio de turno
            </Link>

            <div className="btn-backDashWrap">
              <Link className="btn-backDash" to="/dashboard">
                <ArrowLeft size={18} />
                Volver al Dashboard
              </Link>
            </div>
          </div>
        </section>
      </motion.div>
    );
  }

  const shiftIcon = data.shift?.includes("Mañana") ? (
    <Sun size={16} />
  ) : (
    <Moon size={16} />
  );

  const tabs = [
    {
      id: "summary",
      label: "Resumen",
      icon: <Sparkles size={16} />,
      unlocked: true,
    },
    {
      id: "zones",
      label: "Zonas",
      icon: <LayoutGrid size={16} />,
      unlocked: sessionStorage.getItem(AI_KEY) === "1" || aiUnlock.zones,
    },
    {
      id: "blocks",
      label: "Bloques",
      icon: <FileText size={16} />,
      unlocked: sessionStorage.getItem(AI_KEY) === "1" || aiUnlock.blocks,
    },
    {
      id: "risks",
      label: "Riesgos",
      icon: <ShieldAlert size={16} />,
      unlocked: sessionStorage.getItem(AI_KEY) === "1" || aiUnlock.risks,
    },
  ];

  return (
    <motion.div {...pageIn} className="results">
      <Topbar kicker="Informe" title="Results IA" backTo="/dashboard" />

      {/* AI overlay */}
      {aiOpen ? (
        <div className="aiOverlay">
          <motion.div
            initial={{ opacity: 0, y: 10, scale: 0.99, filter: "blur(10px)" }}
            animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
            exit={{ opacity: 0, y: 10, scale: 0.99, filter: "blur(10px)" }}
            transition={{ duration: DUR.med, ease: EASE }}
            className="aiCard glass pad-lg"
          >
            <div className="aiTop">
              <span className="pill dot">
                <Loader2 className="spin" size={16} />{" "}
                <strong>Generando informe</strong>
              </span>
              <span className="pill tiny">2–3s</span>
            </div>

            <div className="aiTitle">
              <div className="kicker">TurnoOS · Motor IA</div>
              <h3 className="h2 resultsAiTitle">Normalizando el cambio de turno</h3>
              <p className="p resultsAiSub">
                Detecto zonas, consolido líneas, marco riesgos y preparo bloques.
              </p>
            </div>

            <div className="aiTimeline">
              <AiStep idx={0} current={aiStep} title="Validando campos críticos" />
              <AiStep
                idx={1}
                current={aiStep}
                title="Agrupando por zona y prioridad"
              />
              <AiStep
                idx={2}
                current={aiStep}
                title="Calculando KPIs y salidas próximas"
              />
              <AiStep
                idx={3}
                current={aiStep}
                title="Preparando bloques y tablas"
              />
              <AiStep
                idx={4}
                current={aiStep}
                title="Detección de riesgos (retenido / para revisar / SP)"
              />
              <AiStep
                idx={5}
                current={aiStep}
                title="Listo. Desbloqueando secciones"
              />
            </div>

            <div className="aiHint">
              <span className="pill tiny">
                <ArrowRight size={14} /> Secciones se habilitan en tiempo real
              </span>
            </div>
          </motion.div>
        </div>
      ) : null}

      {/* Header */}
      <motion.section
        initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
        animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
        transition={{ duration: DUR.med, ease: EASE }}
        className="glass pad-lg glowline resultsHeader"
      >
        <h2 className="h2">Cambio de Turno — {prettyDate(data.date)}</h2>

        <div className="pills resultsMetaPills">
          <span className="pill">
            <Calendar size={16} /> <strong>{prettyDate(data.date)}</strong>
          </span>
          <span className="pill">
            {shiftIcon} <strong>{data.shift}</strong>
          </span>
          <span className="pill">
            <Building2 size={16} /> <strong>{data.company}</strong>
          </span>
          <span className="pill">
            <User size={16} /> <strong>{data.employee}</strong>
          </span>
        </div>

        <p className="p resultsSubcopy">
          {data.department} · Documento consistente generado desde Wizard (sin backend).
        </p>

        <div className="stack resultsHeaderActions">
          <button className="btn btn-ghost" onClick={() => nav("/wizard")} type="button">
            Editar en Wizard
          </button>
        </div>
      </motion.section>

      {/* Tabs */}
      <div className="tabsBar resultsTabs">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={`tabBtn ${tab === t.id ? "is-active" : ""} ${
              t.unlocked ? "" : "is-locked"
            }`}
            onClick={() => t.unlocked && setTab(t.id)}
            aria-disabled={!t.unlocked}
            title={!t.unlocked ? "Sección bloqueada (IA en curso)" : undefined}
          >
            <span className="tabIcon">{t.icon}</span>
            <span className="tabLabel">{t.label}</span>
            {!t.unlocked ? <span className="tabLock">•</span> : null}
          </button>
        ))}
      </div>

      {/* Content (animated per-tab) */}
      <AnimatePresence mode="wait" initial={false}>
        {tab === "summary" ? (
          <motion.div key="summary" {...tabIn}>
            <SummaryTab stats={stats} grouped={grouped} />
          </motion.div>
        ) : null}

        {tab === "zones" ? (
          <motion.div key="zones" {...tabIn}>
            <ZonesTab grouped={grouped} />
          </motion.div>
        ) : null}

        {tab === "blocks" ? (
          <motion.div key="blocks" {...tabIn}>
            <BlocksTab blocks={blocks} />
          </motion.div>
        ) : null}

        {tab === "risks" ? (
          <motion.div key="risks" {...tabIn}>
            <RisksTab stats={stats} />
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Observations */}
      {data.observations?.trim() ? (
        <section className="glass pad-lg soft resultsObservations">
          <div className="kicker">Observaciones generales</div>
          <pre className="pre resultsObsPre">{data.observations}</pre>
        </section>
      ) : null}

      <div className="resultsBackWrap">
        <div className="btn-backDashWrap">
          <Link className="btn-backDash" to="/dashboard">
            <ArrowLeft size={18} />
            Volver al Dashboard
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

/* ===== Tabs ===== */

function SummaryTab({ stats, grouped }) {
  const chartData = stats.zoneBars;

  return (
    <div className="stack-lg resultsTabStack">
      <section className="glass pad-lg soft">
        <div className="sectionHead">
          <div>
            <div className="kicker">KPIs</div>
            <h3 className="h2 resultsSectionTitle">Resumen operativo</h3>
          </div>
          <span className="pill">
            <Truck size={16} /> <strong>{stats.total}</strong> líneas
          </span>
        </div>

        <div className="kpiGrid resultsKpiGrid">
          <Kpi
            icon={<Layers3 size={18} />}
            label="Zonas activas"
            value={stats.zonesCount}
            hint="Zonas con contenido"
          />
          <Kpi
            icon={<Timer size={18} />}
            label="Salidas próximas"
            value={stats.nextCount}
            hint="≤ 72h"
          />
          <Kpi
            icon={<ShieldAlert size={18} />}
            label="Riesgos"
            value={stats.riskCount}
            hint="Retenido / revisar"
          />
          <Kpi
            icon={<CheckCircle2 size={18} />}
            label="SP marcadas"
            value={stats.spCount}
            hint="Salida programada"
          />
        </div>

        <div className="softDivider" />

        <div className="kicker resultsMiniHead">Top zonas por volumen</div>
        <div className="chartCard resultsChart">
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 8, left: -4 }}>
              <defs>
                <linearGradient id="brandBars" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="rgba(0, 255, 209, .95)" />
                  <stop offset="55%" stopColor="rgba(109, 40, 217, .95)" />
                  <stop offset="100%" stopColor="rgba(16, 185, 255, .85)" />
                </linearGradient>
                <filter id="barGlow" x="-40%" y="-40%" width="180%" height="180%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feColorMatrix
                    in="blur"
                    type="matrix"
                    values="
            1 0 0 0 0
            0 1 0 0 0
            0 0 1 0 0
            0 0 0 .55 0"
                    result="glow"
                  />
                  <feMerge>
                    <feMergeNode in="glow" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              <CartesianGrid strokeDasharray="3 3" opacity={0.14} />
              <XAxis dataKey="zone" tick={{ fill: "rgba(234,240,255,.72)", fontSize: 12 }} />
              <YAxis tick={{ fill: "rgba(234,240,255,.55)", fontSize: 12 }} />
              <Tooltip
                cursor={{ fill: "rgba(0, 255, 209, .08)" }}
                contentStyle={{
                  background: "rgba(12,16,32,.98)",
                  border: "1px solid rgba(0,255,209,.22)",
                  borderRadius: 14,
                  color: "rgba(234,240,255,.92)",
                  boxShadow: "0 18px 60px rgba(0,0,0,.55)",
                }}
                labelStyle={{ color: "rgba(234,240,255,.92)", fontWeight: 800 }}
                itemStyle={{ color: "rgba(234,240,255,.86)" }}
              />

              <Bar dataKey="count" fill="url(#brandBars)" radius={[12, 12, 10, 10]} filter="url(#barGlow)" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="pills resultsNextPills">
          {stats.nextDepartures.map((x) => (
            <span key={x.key} className="pill tiny dot">
              <Calendar size={14} /> <strong>{prettyDate(x.date)}</strong> · {x.zone}
            </span>
          ))}
        </div>
      </section>

      <section className="glass pad-lg soft">
        <div className="sectionHead">
          <div>
            <div className="kicker">Vista rápida</div>
            <h3 className="h2 resultsSectionTitle">Zonas incluidas</h3>
          </div>
          <span className="pill tiny">
            <LayoutGrid size={14} /> {Object.keys(grouped).length}
          </span>
        </div>

        <div className="chips resultsChips">
          {Object.entries(grouped).map(([z, lines]) => (
            <span key={z} className="chip">
              <strong>{z}</strong>
              <span className="chipMeta">{lines.length}</span>
            </span>
          ))}
        </div>
      </section>
    </div>
  );
}

function ZonesTab({ grouped }) {
  return (
    <div className="stack-lg resultsTabStack">
      {Object.entries(grouped).map(([zone, lines]) => (
        <section key={zone} className="glass pad-lg soft">
          <div className="sectionHead">
            <div>
              <div className="kicker">Zona</div>
              <h3 className="h2 resultsSectionTitle">{zone}</h3>
            </div>
            <span className="pill">
              <CheckCircle2 size={16} /> <strong>{lines.length}</strong> items
            </span>
          </div>

          <div className="tableWrap resultsTable" style={{ marginTop: 12 }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Tipo</th>
                  <th>Cant.</th>
                  <th>Grupo</th>
                  <th>Estado</th>
                  <th>Salida</th>
                  <th>SP</th>
                </tr>
              </thead>
              <tbody>
                {lines.map((l) => (
                  <tr key={l.id}>
                    <td>
                      <div className="cellMain">
                        <span className="badge">{l.type}</span>

                        {(l.hasSerie && l.serie) || (l.hasPropuesta && l.propuesta) ? (
                          <div className="cellSub">
                            {l.hasSerie && l.serie ? (
                              <span className="mini">
                                <Hash size={14} /> {l.serie}
                              </span>
                            ) : null}
                            {l.hasPropuesta && l.propuesta ? (
                              <span className="mini">
                                <Tag size={14} /> {l.propuesta}
                              </span>
                            ) : null}
                          </div>
                        ) : null}

                        {l.note ? <div className="noteTiny">{l.note}</div> : null}
                      </div>
                    </td>

                    <td>
                      <strong>{l.qty}</strong>{" "}
                      <span style={{ opacity: 0.75 }}>{l.unit}</span>
                    </td>

                    <td>
                      {l.group === "OTROS" ? (
                        <>
                          <strong>OTROS</strong>
                          <div className="noteTiny">{l.groupOther}</div>
                        </>
                      ) : (
                        <strong>{l.group}</strong>
                      )}
                    </td>

                    <td>
                      <span className={`status ${statusTone(l.status)}`}>{l.status}</span>
                    </td>

                    <td>
                      <strong>{prettyDate(l.salidaDate)}</strong>
                    </td>

                    <td>
                      {l.isSP ? <span className="pill tiny dot">SP</span> : <span className="pill tiny">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      ))}
    </div>
  );
}

function BlocksTab({ blocks }) {
  return (
    <div className="stack-lg resultsTabStack">
      {blocks?.map((b) =>
        b.content?.trim() ? (
          <section key={b.id} className={`glass pad-lg soft block ${b.kind} resultsBlockCard`}>
            <div className="sectionHead">
              <div>
                <div className="kicker">Bloque</div>
                <h3 className="h2 resultsSectionTitle">{b.title}</h3>
              </div>
              <span className="pill tiny">{b.kind.toUpperCase()}</span>
            </div>

            {b.kind === "table" ? (
              <TableFromPaste text={b.content} />
            ) : (
              <pre className="pre resultsBlockPre">{b.content}</pre>
            )}
          </section>
        ) : null
      )}
    </div>
  );
}

function RisksTab({ stats }) {
  return (
    <div className="stack-lg resultsTabStack">
      <section className="glass pad-lg soft">
        <div className="sectionHead">
          <div>
            <div className="kicker">Riesgos</div>
            <h3 className="h2 resultsSectionTitle">Señales a vigilar</h3>
          </div>
          <span className="pill">
            <ShieldAlert size={16} /> <strong>{stats.riskCount}</strong>
          </span>
        </div>

        <div className="chips resultsChips">
          {stats.riskChips.map((c) => (
            <span key={c} className="chip warn">
              {c}
            </span>
          ))}
        </div>

        <div className="softDivider" />

        <div className="stack">
          {stats.riskLines.map((r) => (
            <div key={r.key} className="riskRow">
              <span className={`status ${r.tone}`}>{r.label}</span>
              <div className="riskMeta">
                <strong>{r.zone}</strong> · {r.type} · {prettyDate(r.date)}
              </div>
              <span className="pill tiny">{r.tag}</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Kpi({ icon, label, value, hint }) {
  return (
    <div className="kpi">
      <div className="kpiTop">
        <span className="kpiIcon">{icon}</span>
        <span className="kpiLabel">{label}</span>
      </div>
      <div className="kpiValue">{value}</div>
      <div className="kpiHint">{hint}</div>
    </div>
  );
}

function AiStep({ idx, current, title }) {
  const state = current > idx ? "done" : current === idx ? "active" : "idle";
  return (
    <div className={`aiStep ${state}`}>
      <span className="aiDot" />
      <span className="aiText">{title}</span>
    </div>
  );
}

/* ===== Table paste -> table ===== */

function TableFromPaste({ text }) {
  const { rows, looksTabular } = parsePastedTable(text);

  if (!looksTabular) {
    return <pre className="pre resultsBlockPre">{text}</pre>;
  }

  const header = rows[0] || [];
  const body = rows.slice(1);

  return (
    <div className="tableWrap blockTable resultsBlockTable">
      <table className="table">
        <thead>
          <tr>
            {header.map((h, i) => (
              <th key={i}>{h || "—"}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {body.map((r, ri) => (
            <tr key={ri}>
              {header.map((_, ci) => (
                <td key={ci}>{r[ci] ?? ""}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function parsePastedTable(text) {
  const lines = String(text || "")
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);

  const hasTabs = lines.some((l) => l.includes("\t"));
  const splitRow = (line) => {
    if (hasTabs) return line.split("\t").map((x) => x.trim());
    return line.split(/\s{2,}/).map((x) => x.trim());
  };

  const rows = lines.map(splitRow);
  const maxCols = Math.max(0, ...rows.map((r) => r.length));
  if (maxCols < 2) return { rows, looksTabular: false };

  const norm = rows.map((r) => {
    const rr = [...r];
    while (rr.length < maxCols) rr.push("");
    return rr;
  });

  const good = rows.filter((r) => r.length >= 2).length / rows.length;
  return { rows: norm, looksTabular: good >= 0.6 };
}

/* ===== Helpers ===== */

function groupByZone(lines) {
  const map = {};
  for (const l of lines) {
    const k = l.zone || "Sin zona";
    map[k] = map[k] || [];
    map[k].push(l);
  }
  return Object.fromEntries(
    Object.entries(map).sort(([a], [b]) => a.localeCompare(b))
  );
}

function prettyDate(iso) {
  if (!iso) return "—";
  try {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("es-ES", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
    });
  } catch {
    return iso;
  }
}

function statusTone(s) {
  const x = String(s || "").toLowerCase();
  if (x.includes("ok")) return "ok";
  if (x.includes("reten")) return "bad";
  if (x.includes("para")) return "warn";
  if (x.includes("integra")) return "info";
  if (x.includes("separ")) return "info";
  if (x.includes("etiquet")) return "info";
  return "neutral";
}

function buildStats(data) {
  const lines = data?.lines || [];
  const total = lines.length;

  const zonesCount = new Set(lines.map((l) => l.zone).filter(Boolean)).size;
  const spCount = lines.filter((l) => !!l.isSP).length;

  const riskLines = [];
  for (const l of lines) {
    const st = String(l.status || "").toLowerCase();
    const tag = l.isSP ? "SP" : "STD";
    if (st.includes("reten")) {
      riskLines.push({
        key: l.id + "_ret",
        label: "RETENIDO",
        tone: "bad",
        zone: l.zone,
        type: l.type,
        date: l.salidaDate,
        tag,
      });
    } else if (
      st.includes("para revisar") ||
      st.includes("para separar") ||
      st.includes("para etiquetar") ||
      st.includes("para integrar")
    ) {
      riskLines.push({
        key: l.id + "_rev",
        label: "PENDIENTE",
        tone: "warn",
        zone: l.zone,
        type: l.type,
        date: l.salidaDate,
        tag,
      });
    }
  }

  const riskCount = riskLines.length;

  // next departures (<=72h) — heurística simple usando fecha
  const now = new Date();
  const in72 = new Date(now.getTime() + 72 * 3600 * 1000);

  const nextDepartures = lines
    .filter((l) => l?.salidaDate)
    .map((l) => ({
      key: l.id,
      date: l.salidaDate,
      zone: l.zone || "Sin zona",
      ts: safeDateTs(l.salidaDate),
    }))
    .filter(
      (x) =>
        Number.isFinite(x.ts) && x.ts >= now.getTime() && x.ts <= in72.getTime()
    )
    .sort((a, b) => a.ts - b.ts)
    .slice(0, 6);

  const nextCount = nextDepartures.length;

  // chart: top 6 zones
  const counts = {};
  for (const l of lines) {
    const z = l.zone || "Sin zona";
    counts[z] = (counts[z] || 0) + 1;
  }
  const zoneBars = Object.entries(counts)
    .map(([zone, count]) => ({ zone: compactZone(zone), count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6)
    .reverse();

  const riskChips = [];
  if (riskLines.some((r) => r.label === "RETENIDO")) riskChips.push("Retenido");
  if (riskLines.some((r) => r.label === "PENDIENTE")) riskChips.push("Pendientes");
  if (spCount > 0) riskChips.push("SP activas");
  if (nextCount > 0) riskChips.push("Salidas próximas");

  // limita lista visible a 10
  const riskLinesTop = riskLines
    .sort((a, b) => safeDateTs(a.date) - safeDateTs(b.date))
    .slice(0, 10);

  return {
    total,
    zonesCount,
    spCount,
    riskCount,
    nextCount,
    nextDepartures,
    zoneBars,
    riskChips: riskChips.length ? riskChips : ["Sin señales críticas"],
    riskLines: riskLinesTop.length
      ? riskLinesTop.map((r) => ({ ...r, date: r.date || "" }))
      : [
          {
            key: "none",
            label: "OK",
            tone: "ok",
            zone: "—",
            type: "—",
            date: "",
            tag: "STD",
          },
        ],
  };
}

function safeDateTs(iso) {
  try {
    return new Date(iso + "T00:00:00").getTime();
  } catch {
    return NaN;
  }
}

function compactZone(z) {
  const s = String(z || "");
  if (s.length <= 12) return s;
  return s.slice(0, 11) + "…";
}