import { motion } from "framer-motion";

const EASE = [0.2, 0.8, 0.2, 1];

// Tokens aplicados (no abstractos)
const DUR = {
  fast: 0.16,
  med: 0.22,
  slow: 0.32,
};

export default function PageTransition({ children }) {
  return (
    <motion.div
      // Premium page transition: fade + y + micro-blur (más estable en móvil)
      initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
      animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
      exit={{ opacity: 0, y: 8, filter: "blur(6px)" }}
      transition={{ duration: DUR.slow, ease: EASE }}
      // Helps smoothness on mobile + reduces layout jank between routes
      style={{
        transform: "translate3d(0,0,0)",
        willChange: "opacity, transform, filter",
      }}
      // Keep existing safe class for compatibility, add a dedicated wrapper hook
      className="safe pageTransition"
      // Better route transitions when height changes
      layout="position"
    >
      {children}
    </motion.div>
  );
}