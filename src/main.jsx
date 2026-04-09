import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import "./index.css";

// SEO/Accesibilidad: asegura idioma/dirección en runtime (por si el HTML se replica)
document.documentElement.lang = "es";
document.documentElement.dir = "ltr";

// Micro-polish global (útil para CSS si quieres animar entrada cuando JS ya cargó)
document.documentElement.classList.add("js-ready");

// =====================================================================
// [BG LOCK] — Anti “double tone” guardrail
// Used by: Global paint consistency (html/body/#root)
// No logic changes; only ensures canvas background stays unified.
// =====================================================================
document.documentElement.classList.add("bg-locked");
document.body.style.background = "transparent";
document.body.style.backgroundColor = "transparent";

const rootEl = document.getElementById("root");
if (rootEl) {
  rootEl.style.background = "transparent";
  rootEl.style.backgroundColor = "transparent";
  rootEl.style.minHeight = "100dvh";
}

ReactDOM.createRoot(rootEl).render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// Hook útil para estilos post-mount (sin tocar lógica de la app)
document.documentElement.classList.add("app-mounted");