import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import Topbar from "../components/Topbar.jsx";
import { STORAGE_KEY } from "../data/shiftSchema.js";
import {
  FileText,
  Wand2,
  Clock3,
  Download,
  Sparkles,
  ListChecks,
  Calendar,
  ArrowRight,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { generatePDFPremium } from "../utils/generatePDFPremium.js";

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22, slow: 0.32 };

export default function Dashboard() {
  const [downloading, setDownloading] = useState(false);

  const data = useMemo(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, []);

  const hasReport =
    !!data?.date && Array.isArray(data?.lines) && data.lines.length > 0;
  const linesCount = Array.isArray(data?.lines) ? data.lines.length : 0;

  async function onDownloadPDF() {
    if (!hasReport || downloading) return;
    try {
      setDownloading(true);
      await new Promise((r) => setTimeout(r, 220));
      generatePDFPremium(data, {
        brand: "TurnoOS",
        subtitle: "Cambio de Turno · Logística - Transporte · Sport Street",
        accent: [0, 255, 209],
      });
    } finally {
      setDownloading(false);
    }
  }

  return (
    <motion.div
      className="dashShell"
      initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      transition={{ duration: DUR.slow, ease: EASE }}
      style={{ transform: "translateZ(0)", willChange: "opacity, transform, filter" }}
    >
      <Topbar kicker="Inicio" title="Dashboard" />

      <motion.div
        className="dashLayout"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 1 },
          show: { opacity: 1, transition: { staggerChildren: 0.07 } },
        }}
      >
        {/* HERO */}
        <motion.section
          className="glass pad-lg glowline dashHero"
          variants={{
            hidden: { opacity: 0, y: 12, filter: "blur(10px)" },
            show: { opacity: 1, y: 0, filter: "blur(0px)" },
          }}
          transition={{ duration: DUR.slow, ease: EASE }}
        >
          <div className="dashHeroTop">
            <div className="pills dashPills">
              <span className="pill dot">
                <Sparkles size={16} /> <strong>TurnoOs</strong>
              </span>

              <span className={`pill ${hasReport ? "" : "pill-warn"}`}>
                <Clock3 size={16} />{" "}
                {hasReport ? <strong>Informe listo</strong> : <strong>Sin informe</strong>}
              </span>

              {hasReport ? (
                <span className="pill tiny dot">
                  <ShieldCheck size={14} /> Consistente
                </span>
              ) : (
                <span className="pill tiny">
                  <Zap size={14} /> Crea uno en 1–2 min
                </span>
              )}
            </div>

            {/* Micro CTA derecha (desktop feel) */}
            <div className="dashHeroMiniCta">
              <Link className="pill tiny dashQuickLink" to="/wizard" aria-label="Ir al Wizard">
                Ir al Wizard <ArrowRight size={14} />
              </Link>
            </div>
          </div>

          {/* KPI GRID */}
          <div className="kpiGrid dashKpis">
            <div className="kpi">
              <div className="kpiTop">
                <div className="kpiIcon">
                  <Calendar size={18} />
                </div>
                <div className="kpiLabel">Fecha</div>
              </div>
              <div className="kpiValue">{data?.date || "—"}</div>
              <div className="kpiHint">Último cambio</div>
            </div>

            <div className="kpi">
              <div className="kpiTop">
                <div className="kpiIcon">
                  <ListChecks size={18} />
                </div>
                <div className="kpiLabel">Líneas</div>
              </div>
              <div className="kpiValue">{hasReport ? linesCount : "0"}</div>
              <div className="kpiHint">Zonas / incidencias</div>
            </div>

            <div className="kpi">
              <div className="kpiTop">
                <div className="kpiIcon">
                  <FileText size={18} />
                </div>
                <div className="kpiLabel">Estado</div>
              </div>
              <div className="kpiValue">{hasReport ? "OK" : "—"}</div>
              <div className="kpiHint">{hasReport ? "Listo para entrega" : "Genera desde Wizard"}</div>
            </div>

            <div className="kpi">
              <div className="kpiTop">
                <div className="kpiIcon">
                  <Download size={18} />
                </div>
                <div className="kpiLabel">PDF</div>
              </div>
              <div className="kpiValue">{hasReport ? "Listo" : "Bloq."}</div>
              <div className="kpiHint">{hasReport ? "Export premium" : "Requiere informe"}</div>
            </div>
          </div>

          <p className="p dashSub">
            Cambios de turno consistentes, rápidos y “entregables”. Diseñado para operativa real:
            móvil primero, informe claro siempre.
          </p>

          {/* ACTIONS */}
          <motion.div
            className="dashActions dashActionsTight"
            variants={{
              hidden: { opacity: 0, y: 10 },
              show: { opacity: 1, y: 0, transition: { duration: DUR.med, ease: EASE } },
            }}
          >
            <Link className="btn btn-primary dashBtn dashBtnPrimary" to="/wizard">
              <Wand2 size={18} />
              Nuevo cambio
              <ArrowRight size={18} />
            </Link>

            <Link className="btn btn-ghost dashBtn" to="/results">
              <FileText size={18} />
              Ver Results
            </Link>

            <button
              type="button"
              className={`btn btn-pdf dashBtn ${hasReport ? "" : "is-disabled"} ${
                downloading ? "is-loading" : ""
              }`}
              onClick={onDownloadPDF}
              disabled={!hasReport || downloading}
              aria-disabled={!hasReport || downloading}
              title={!hasReport ? "Genera un informe desde Wizard para habilitar el PDF" : undefined}
            >
              <Download size={18} />
              {downloading ? "Generando PDF…" : "Descargar PDF premium"}
              <span className="btnShine" />
            </button>
          </motion.div>

          {!hasReport ? (
            <div className="dashHintRow">
              <span className="pill tiny dashHint">
                Tip: Entra en <strong>Wizard</strong>, completa 1–2 líneas y genera el informe.
              </span>
            </div>
          ) : null}
        </motion.section>

        {/* SELL PANEL (desktop) / SECONDARY CARD (mobile) */}
        <motion.aside
          className="glass pad-lg soft dashSide"
          variants={{
            hidden: { opacity: 0, y: 12, filter: "blur(10px)" },
            show: { opacity: 1, y: 0, filter: "blur(0px)" },
          }}
          transition={{ duration: DUR.slow, ease: EASE }}
        >
          <div className="dashSideHead">
            <div>
              <div className="kicker">Último informe</div>
              <h2 className="h2 dashSideTitle">
                {hasReport ? "Listo para entrega" : "Aún no hay informe"}
              </h2>
            </div>
            <span className={`status ${hasReport ? "ok" : "warn"}`}>
              {hasReport ? "OK" : "PENDIENTE"}
            </span>
          </div>

          <div className="dashSideMeta">
            <div className="dashMetaRow">
              <span className="pill tiny">
                <Calendar size={14} /> {data?.date || "—"}
              </span>
              <span className="pill tiny">
                <ListChecks size={14} /> {hasReport ? `${linesCount} líneas` : "0 líneas"}
              </span>
            </div>

            <div className="dashMiniValue">
              <div className="kicker">Qué ve el siguiente turno</div>
              <div className="dashMiniList">
                <span className="pill tiny dot">Zonas agrupadas</span>
                <span className="pill tiny">Bloques + tablas</span>
                <span className="pill tiny">Riesgos señalados</span>
              </div>
            </div>
          </div>

          <div className="softDivider" />

          <div className="dashSideActions">
            <Link className="btn btn-ghost dashBtn" to="/wizard">
              Editar en Wizard <ArrowRight size={18} />
            </Link>

            <Link className={`btn btn-ghost dashBtn ${hasReport ? "" : "is-disabled"}`} to="/results">
              Abrir informe <ArrowRight size={18} />
            </Link>
          </div>

          <div className="dashSideFoot">
            <span className="pill tiny">
              <Sparkles size={14} /> UI dark-glass · Mobile-first · Demo vendible
            </span>
          </div>
        </motion.aside>
      </motion.div>
    </motion.div>
  );
}