import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";

import PageTransition from "./components/PageTransition.jsx";

import Landing from "./pages/Landing.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Wizard from "./pages/Wizard.jsx";
import Results from "./pages/Results.jsx";

export default function App() {
  const location = useLocation();

  return (
    <div className="app-shell app-shell--bg">
      {/* Landmark SEO/Accesibilidad: target del skip link */}
      <main id="content" role="main" tabIndex="-1" className="content content-surface">
        <AnimatePresence mode="wait" initial={false}>
          <Routes location={location} key={location.pathname}>
            <Route
              path="/"
              element={
                <PageTransition>
                  <Landing />
                </PageTransition>
              }
            />
            <Route
              path="/dashboard"
              element={
                <PageTransition>
                  <Dashboard />
                </PageTransition>
              }
            />
            <Route
              path="/wizard"
              element={
                <PageTransition>
                  <Wizard />
                </PageTransition>
              }
            />
            <Route
              path="/results"
              element={
                <PageTransition>
                  <Results />
                </PageTransition>
              }
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </AnimatePresence>
      </main>
    </div>
  );
}