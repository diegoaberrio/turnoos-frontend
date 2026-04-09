import { AnimatePresence, motion } from "framer-motion";
import { AlertTriangle, CheckCircle2 } from "lucide-react";

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22 };

export default function Toast({ show, kind = "error", title, message }) {
  const Icon = kind === "success" ? CheckCircle2 : AlertTriangle;
  const isError = kind !== "success";

  return (
    <AnimatePresence>
      {show ? (
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
          exit={{ opacity: 0, y: 16, scale: 0.985, filter: "blur(8px)" }}
          transition={{ duration: DUR.med, ease: EASE }}
          className={`toast ${kind}`}
          role={isError ? "alert" : "status"}
          aria-live={isError ? "assertive" : "polite"}
        >
          <div className="toast-icon" aria-hidden="true">
            <Icon size={18} />
          </div>

          <div className="toast-body">
            <div className="toast-title">{title}</div>
            {message ? <div className="toast-msg">{message}</div> : null}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}