import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { ArrowLeft, LayoutGrid } from "lucide-react";

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22 };

const iconBtnMotion = {
  // Hover only feels right on desktop (fine pointer)
  whileHover: { y: -2, transition: { duration: DUR.med, ease: EASE } },
  whileTap: { scale: 0.985, y: 0, transition: { duration: DUR.fast, ease: EASE } },
};

export default function Topbar({ kicker, title, backTo, rightTo, rightLabel }) {
  const showKicker = Boolean(kicker);
  const showTitle = Boolean(title);

  return (
    <header className="topbar topbar--pro">
      <div className="topbar-left">
        {showKicker && <div className="kicker topbar-kicker">{kicker}</div>}
        {showTitle && <h1 className="h1 topbar-title">{title}</h1>}
      </div>

      <div className="topbar-right">
        <div className="topbar-slot">
          {rightTo ? (
            <motion.div className="topbar-btnMotion" {...iconBtnMotion}>
              <Link
                className="iconbtn"
                to={rightTo}
                aria-label={rightLabel || "Ir"}
                title={rightLabel || "Ir"}
              >
                <LayoutGrid size={18} />
              </Link>
            </motion.div>
          ) : null}
        </div>

        <div className="topbar-slot">
          {backTo ? (
            <motion.div className="topbar-btnMotion" {...iconBtnMotion}>
              <Link className="iconbtn" to={backTo} aria-label="Volver" title="Volver">
                <ArrowLeft size={18} />
              </Link>
            </motion.div>
          ) : null}
        </div>
      </div>
    </header>
  );
}