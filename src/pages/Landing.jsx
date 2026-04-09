import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Sparkles,
  ArrowRight,
  ClipboardCheck,
  LayoutGrid,
  ShieldCheck,
  Zap,
  Timer,
  FileText,
  CheckCircle2,
} from "lucide-react";

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22, slow: 0.32 };

const fadeUp = {
  hidden: { opacity: 0, y: 12, filter: "blur(10px)" },
  show: { opacity: 1, y: 0, filter: "blur(0px)" },
};

export default function Landing() {
  return (
    <div className="landingShell">
      {/* Background glow accents (subtle, no new assets) */}
      <div className="landingGlow landingGlow--a" aria-hidden="true" />
      <div className="landingGlow landingGlow--b" aria-hidden="true" />

      <motion.div
        className="landingLayout"
        initial="hidden"
        animate="show"
        variants={{
          hidden: { opacity: 1 },
          show: { opacity: 1, transition: { staggerChildren: 0.07 } },
        }}
      >
        {/* LEFT / HERO */}
        <motion.section
          className="landingHero glass pad-lg glowline"
          variants={fadeUp}
          transition={{ duration: DUR.slow, ease: EASE }}
          style={{ transform: "translateZ(0)", willChange: "opacity, transform, filter" }}
        >
          <div className="landingBadgeRow">
            <div className="pill dot landingBadge">
              <Sparkles size={16} />
              <strong>TurnoOs</strong>
              <span className="landingBadgeSub">· Cambio de turno</span>
            </div>

            <div className="landingMiniKpis">
              <span className="miniKpi">
                <span className="miniKpiDot" />
                Mobile-first
              </span>
              <span className="miniKpi">
                <span className="miniKpiDot violet" />
                Informe consistente
              </span>
            </div>
          </div>

          <h1 className="h1 landingTitle">
            Cambio de turno{" "}
            <span className="landingEm">claro</span>.{" "}
            <span className="landingEm">Siempre igual</span>.
          </h1>

          <p className="p landingSub">
            Registra por zonas en minutos, evita pérdidas de contexto y entrega un informe
            profesional al siguiente turno. Todo con una UI premium, sin backend.
          </p>

          {/* Quick proof / value chips */}
          <div className="landingProof">
            <span className="pill tiny dot">
              <CheckCircle2 size={14} /> Estandariza el reporte
            </span>
            <span className="pill tiny">
              <Timer size={14} /> Reduce “ida y vuelta”
            </span>
            <span className="pill tiny">
              <FileText size={14} /> Bloques + tablas pegadas
            </span>
          </div>

          <motion.div
            className="stack landingCtas"
            variants={{
              hidden: { opacity: 1 },
              show: { opacity: 1, transition: { staggerChildren: 0.06 } },
            }}
          >
            <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
              <Link to="/wizard" className="btn btn-primary landingPrimaryCta">
                <ClipboardCheck size={18} />
                Nuevo cambio de turno
                <ArrowRight size={18} />
              </Link>
            </motion.div>

            <motion.div variants={{ hidden: { opacity: 0, y: 8 }, show: { opacity: 1, y: 0 } }}>
              <Link to="/dashboard" className="btn btn-ghost landingSecondaryCta">
                <LayoutGrid size={18} />
                Ver Dashboard
              </Link>
            </motion.div>
          </motion.div>

          <div className="landingPills">
            <span className="pill">UX premium</span>
            <span className="pill">Sin backend</span>
            <span className="pill">SessionStorage</span>
            <span className="pill">Informe IA (demo)</span>
          </div>
        </motion.section>

        {/* RIGHT / SELL PANEL */}
        <motion.aside
          className="landingSell glass pad-lg soft"
          variants={fadeUp}
          transition={{ duration: DUR.slow, ease: EASE }}
        >
          <div className="landingSellHead">
            <div>
              <div className="kicker">¿Qué vende esta demo?</div>
              <h2 className="h2 landingSellTitle">Una experiencia “lista para producción”</h2>
            </div>

            <span className="pill tiny landingSellTag">
              <Zap size={14} /> Demo premium
            </span>
          </div>

          <div className="landingFeatures">
            <Feature
              icon={<ShieldCheck size={18} />}
              title="Consistencia operativa"
              text="El mismo formato para todos: menos errores, menos interpretación, más continuidad."
            />
            <Feature
              icon={<Timer size={18} />}
              title="Velocidad real en móvil"
              text="Inputs pensados para el almacén: rápido, táctil, sin fricción."
            />
            <Feature
              icon={<FileText size={18} />}
              title="Tablas y bloques pegables"
              text="Pega datos tal cual (texto/tabla) y se muestra limpio en Results."
            />
            <Feature
              icon={<Sparkles size={18} />}
              title="IA como efecto demo"
              text="Overlay que desbloquea secciones en tiempo real: sensación de producto pro."
            />
          </div>

          <div className="landingDivider" />

          {/* Mini CTA + microcopy */}
          <div className="landingSellCta">
            <div className="landingSellCtaCopy">
              <div className="kicker">Recomendación</div>
              <p className="p">
                Empieza por <strong>Wizard</strong> y genera un informe para ver el “wow” completo.
              </p>
            </div>

            <Link className="btn btn-ghost landingMiniBtn" to="/wizard">
              Probar ahora <ArrowRight size={18} />
            </Link>
          </div>
        </motion.aside>
      </motion.div>
    </div>
  );
}

function Feature({ icon, title, text }) {
  return (
    <div className="landingFeature">
      <div className="landingFeatureIcon">{icon}</div>
      <div className="landingFeatureBody">
        <div className="landingFeatureTitle">{title}</div>
        <div className="landingFeatureText">{text}</div>
      </div>
    </div>
  );
}