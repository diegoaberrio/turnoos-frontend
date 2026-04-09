import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  Plus,
  Trash2,
  Wand2,
  Save,
  ChevronDown,
  ClipboardCheck,
  AlertCircle,
  Sparkles,
  Minus,
} from "lucide-react";

import Topbar from "../components/Topbar.jsx";
import BottomBar from "../components/BottomBar.jsx";
import Toast from "../components/Toast.jsx";

import {
  ZONES,
  TYPES,
  UNITS,
  GROUPS,
  STATES,
  EMPLOYEES,
  SHIFTS,
  STORAGE_KEY,
  createEmptyLine,
  defaultDraft,
} from "../data/shiftSchema.js";

const EASE = [0.2, 0.8, 0.2, 1];
const DUR = { fast: 0.16, med: 0.22, slow: 0.32 };

export default function Wizard() {
  const nav = useNavigate();

  const [draft, setDraft] = useState(() => defaultDraft());
  const [toast, setToast] = useState({
    show: false,
    kind: "error",
    title: "",
    message: "",
  });
  const [shake, setShake] = useState(false);

  // refs para scroll/focus a la última línea creada
  const lineRefs = useRef(new Map());
  const focusRefs = useRef(new Map());
  const [lastAddedId, setLastAddedId] = useState(null);

  const flatZones = useMemo(() => ZONES.flatMap((g) => g.items), []);
  const isValid = useMemo(() => validateDraft(draft).ok, [draft]);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.lines?.length) setDraft(parsed);
    } catch {}
  }, []);

  // cuando se añade línea, scroll + focus
  useEffect(() => {
    if (!lastAddedId) return;
    const el = lineRefs.current.get(lastAddedId);
    const focusEl = focusRefs.current.get(lastAddedId);

    if (el?.scrollIntoView) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    window.setTimeout(() => {
      if (focusEl?.focus) focusEl.focus({ preventScroll: true });
    }, 260);

    window.setTimeout(() => setLastAddedId(null), 600);
  }, [lastAddedId]);

  function showToast(kind, title, message) {
    setToast({ show: true, kind, title, message });
    window.clearTimeout(showToast._t);
    showToast._t = window.setTimeout(
      () => setToast((t) => ({ ...t, show: false })),
      2200
    );
  }

  function bumpShake() {
    setShake(true);
    window.clearTimeout(bumpShake._t);
    bumpShake._t = window.setTimeout(() => setShake(false), 420);
  }

  function update(path, value) {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const parts = path.split(".");
      let cur = next;
      for (let i = 0; i < parts.length - 1; i++) cur = cur[parts[i]];
      cur[parts.at(-1)] = value;
      return next;
    });
  }

  function updateLine(id, patch) {
    setDraft((prev) => {
      const next = structuredClone(prev);
      const idx = next.lines.findIndex((l) => l.id === id);
      if (idx === -1) return prev;

      next.lines[idx] = { ...next.lines[idx], ...patch };

      if (next.lines[idx].group !== "OTROS") next.lines[idx].groupOther = "";
      if (!next.lines[idx].hasSerie) next.lines[idx].serie = "";
      if (!next.lines[idx].hasPropuesta) next.lines[idx].propuesta = "";

      return next;
    });
  }

  // ✅ línea "fresh" sin defaults heredados
  function createFreshLine() {
    const l = createEmptyLine();
    return {
      ...l,
      zone: "",
      type: "",
      group: "",
      status: "",
      unit: UNITS?.[0] || "Pallets",
      qty: "",
      salidaDate: "",
      hasSerie: false,
      serie: "",
      hasPropuesta: false,
      propuesta: "",
      isSP: false,
      note: "",
      groupOther: "",
    };
  }

  function addLine() {
    const newLine = createFreshLine();
    setDraft((prev) => ({ ...prev, lines: [...prev.lines, newLine] }));
    setLastAddedId(newLine.id);
  }

  function insertLineAfter(afterId) {
    const newLine = createFreshLine();
    setDraft((prev) => {
      const next = structuredClone(prev);
      const idx = next.lines.findIndex((l) => l.id === afterId);
      if (idx === -1) {
        next.lines.push(newLine);
      } else {
        next.lines.splice(idx + 1, 0, newLine);
      }
      return next;
    });
    setLastAddedId(newLine.id);
  }

  function removeLine(id) {
    setDraft((prev) => {
      const lines = prev.lines.filter((l) => l.id !== id);
      return { ...prev, lines: lines.length ? lines : [createFreshLine()] };
    });
  }

  function saveDraft() {
    const v = validateDraft(draft);
    if (!v.ok) {
      showToast("error", "Te faltan campos obligatorios", v.message);
      bumpShake();
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    showToast("success", "Guardado", "Listo. Ya puedes ir a Results.");
  }

  function goResults() {
    const v = validateDraft(draft);
    if (!v.ok) {
      showToast("error", "No puedo generar el informe", v.message);
      bumpShake();
      return;
    }
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(draft));
    nav("/results");
  }

  return (
    <div className="wizard">
      <Topbar kicker="Nuevo cambio" title="Wizard Pro" backTo="/dashboard" />

      <Toast
        show={toast.show}
        kind={toast.kind}
        title={toast.title}
        message={toast.message}
      />

      {/* FAB flotante */}
      <button
        className="fab"
        type="button"
        onClick={addLine}
        aria-label="Añadir línea"
      >
        <Plus size={20} />
      </button>

      {/* Header meta */}
      <motion.section
        className={`glass pad-lg glowline wizardMeta ${shake ? "is-shake" : ""}`}
        initial={{ opacity: 0, y: 10, filter: "blur(8px)", x: 0 }}
        animate={{
          opacity: 1,
          y: 0,
          filter: "blur(0px)",
          x: shake ? [0, -6, 6, -4, 4, 0] : 0,
        }}
        transition={{ duration: DUR.med, ease: EASE }}
      >
        <div className="pills">
          <span className="pill dot">
            <Sparkles size={16} /> <strong>TurnoOs</strong>
          </span>
          <span className="pill">
            <ClipboardCheck size={16} /> Informe consistente
          </span>
          <span className={`pill ${isValid ? "" : "pill-warn"}`}>
            <AlertCircle size={16} />{" "}
            {isValid ? <strong>OK</strong> : <strong>Faltan campos</strong>}
          </span>
        </div>

        <div className="grid2 wizardMetaGrid">
          <Field label="Fecha" required>
            <input
              className="input"
              type="date"
              value={draft.date}
              onChange={(e) => update("date", e.target.value)}
            />
          </Field>

          <Field label="Turno" required>
            <select
              className="select"
              value={draft.shift}
              onChange={(e) => update("shift", e.target.value)}
            >
              {SHIFTS.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Realizado por" required>
            <select
              className="select"
              value={draft.employee}
              onChange={(e) => update("employee", e.target.value)}
            >
              {EMPLOYEES.map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </Field>

          <Field label="Centro / Empresa">
            <input
              className="input"
              value={draft.company}
              onChange={(e) => update("company", e.target.value)}
            />
          </Field>
        </div>
      </motion.section>

      {/* Lines */}
      <section className="glass pad-lg soft wizardSection">
        <div className="sectionHead">
          <div>
            <div className="kicker">Registro de mercancía</div>
            <p className="p wizardHelp">
              Añade líneas por zona. Solo <strong>Fecha de salida</strong> es
              obligatoria por línea.
            </p>
          </div>
          <button
            className="iconbtn"
            onClick={addLine}
            aria-label="Añadir línea"
            type="button"
            title="Añadir línea"
          >
            <Plus size={18} />
          </button>
        </div>

        <div className="stack-lg wizardLines">
          {draft.lines.map((line, idx) => (
            <motion.div
              key={line.id}
              ref={(el) => {
                if (el) lineRefs.current.set(line.id, el);
              }}
              className={`glass pad cardline wizardLineCard ${
                lastAddedId === line.id ? "is-new" : ""
              }`}
              initial={{ opacity: 0, y: 10, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: DUR.med, ease: EASE }}
            >
              <div className="lineHead">
                <div className="pill wizardLinePill">
                  <strong>Línea</strong> #{idx + 1}
                </div>

                <div className="lineActions">
                  <button
                    className="iconbtn"
                    onClick={() => insertLineAfter(line.id)}
                    aria-label="Insertar línea debajo"
                    type="button"
                    title="Añadir línea debajo"
                  >
                    <Plus size={16} />
                  </button>

                  <button
                    className="iconbtn danger"
                    onClick={() => removeLine(line.id)}
                    aria-label="Borrar"
                    type="button"
                    title="Eliminar línea"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="grid2 wizardLineGrid">
                <Field label="Zona" required>
                  <select
                    className={`select ${line.zone ? "" : "is-invalid"}`}
                    ref={(el) => {
                      if (el) focusRefs.current.set(line.id, el);
                    }}
                    value={line.zone}
                    onChange={(e) =>
                      updateLine(line.id, { zone: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Selecciona zona…
                    </option>
                    {ZONES.map((g) => (
                      <optgroup key={g.group} label={g.group}>
                        {g.items.map((z) => (
                          <option key={z} value={z}>
                            {z}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                    {flatZones.length === 0 ? null : null}
                  </select>
                </Field>

                <Field label="Tipo" required>
                  <select
                    className={`select ${line.type ? "" : "is-invalid"}`}
                    value={line.type}
                    onChange={(e) =>
                      updateLine(line.id, { type: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Selecciona tipo…
                    </option>
                    {TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Cantidad" required>
                  <div className="qtyRow">
                    <div className="stepper">
                      <button
                        className="stepBtn"
                        onClick={() =>
                          updateLine(line.id, {
                            qty: Math.max(0, Number(line.qty || 0) - 1),
                          })
                        }
                        aria-label="Restar"
                        type="button"
                        title="Restar"
                      >
                        <Minus size={16} />
                      </button>

                      <input
                        className="input qty"
                        inputMode="numeric"
                        value={String(line.qty ?? "")}
                        onChange={(e) => {
                          const raw = e.target.value.replace(/[^\d]/g, "");
                          updateLine(line.id, {
                            qty: raw === "" ? "" : Number(raw),
                          });
                        }}
                        placeholder="0"
                      />

                      <button
                        className="stepBtn"
                        onClick={() =>
                          updateLine(line.id, {
                            qty: Number(line.qty || 0) + 1,
                          })
                        }
                        aria-label="Sumar"
                        type="button"
                        title="Sumar"
                      >
                        <Plus size={16} />
                      </button>
                    </div>

                    <select
                      className="select unit"
                      value={line.unit}
                      onChange={(e) =>
                        updateLine(line.id, { unit: e.target.value })
                      }
                    >
                      {UNITS.map((u) => (
                        <option key={u} value={u}>
                          {u}
                        </option>
                      ))}
                    </select>
                  </div>
                </Field>

                <Field label="Grupo" required>
                  <select
                    className={`select ${line.group ? "" : "is-invalid"}`}
                    value={line.group}
                    onChange={(e) =>
                      updateLine(line.id, { group: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Selecciona grupo…
                    </option>
                    {GROUPS.map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </Field>

                {line.group === "OTROS" ? (
                  <Field label="Descripción (Otros)" required>
                    <input
                      className="input"
                      value={line.groupOther}
                      onChange={(e) =>
                        updateLine(line.id, { groupOther: e.target.value })
                      }
                      placeholder="Ej: Palets mixtos / pendiente confirmación…"
                    />
                  </Field>
                ) : null}

                <Field label="Estado" required>
                  <select
                    className={`select ${line.status ? "" : "is-invalid"}`}
                    value={line.status}
                    onChange={(e) =>
                      updateLine(line.id, { status: e.target.value })
                    }
                  >
                    <option value="" disabled>
                      Selecciona estado…
                    </option>
                    {STATES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>

                <Field label="Fecha de salida" required>
                  <input
                    className={`input ${line.salidaDate ? "" : "is-invalid"}`}
                    type="date"
                    value={line.salidaDate}
                    onChange={(e) =>
                      updateLine(line.id, { salidaDate: e.target.value })
                    }
                  />
                </Field>
              </div>

              <div className="toggleRow wizardToggles">
                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={line.hasSerie}
                    onChange={(e) =>
                      updateLine(line.id, { hasSerie: e.target.checked })
                    }
                  />
                  <span className="toggle-ui" />
                  <span className="toggle-label">SERIE</span>
                </label>

                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={line.hasPropuesta}
                    onChange={(e) =>
                      updateLine(line.id, { hasPropuesta: e.target.checked })
                    }
                  />
                  <span className="toggle-ui" />
                  <span className="toggle-label">PROPUESTA</span>
                </label>

                <label className="toggle">
                  <input
                    type="checkbox"
                    checked={line.isSP}
                    onChange={(e) =>
                      updateLine(line.id, { isSP: e.target.checked })
                    }
                  />
                  <span className="toggle-ui" />
                  <span className="toggle-label">Salida Programada (SP)</span>
                </label>
              </div>

              {(line.hasSerie || line.hasPropuesta) && (
                <div className="grid2 wizardExtraGrid">
                  {line.hasSerie ? (
                    <Field label="Serie (numérico)">
                      <input
                        className="input"
                        inputMode="numeric"
                        value={line.serie}
                        onChange={(e) =>
                          updateLine(line.id, {
                            serie: e.target.value.replace(/[^\d]/g, ""),
                          })
                        }
                        placeholder="Ej: 123456"
                      />
                    </Field>
                  ) : null}

                  {line.hasPropuesta ? (
                    <Field label="Propuesta (alfanumérico)">
                      <input
                        className="input"
                        value={line.propuesta}
                        onChange={(e) =>
                          updateLine(line.id, { propuesta: e.target.value })
                        }
                        placeholder="Ej: PROP-9X2A"
                      />
                    </Field>
                  ) : null}
                </div>
              )}

              <Field label="Nota (opcional)">
                <textarea
                  className="textarea"
                  rows={2}
                  value={line.note}
                  onChange={(e) => updateLine(line.id, { note: e.target.value })}
                  placeholder="Ej: confirmar salida / pendiente apertura / revisar muelle…"
                />
              </Field>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Blocks */}
      <section className="glass pad-lg soft wizardSection">
        <div className="kicker">Bloques adicionales</div>
        <p className="p wizardHelp">
          Para replicar lo que hoy se pega a mano (datos, tablas, avisos). Pega
          texto tal cual.
        </p>

        <div className="stack-lg wizardBlocks">
          {draft.blocks.map((b) => (
            <div
              key={b.id}
              className={`glass pad block ${b.kind} wizardBlockCard`}
            >
              <div className="blockHead">
                <div className="pill">
                  <strong>{b.title}</strong>
                </div>
                <span className="pill tiny">{b.kind.toUpperCase()}</span>
              </div>

              <div className="blockBody">
                {/* ✅ Tabla: carril con scroll horizontal estable + textarea “tabla” */}
                <div
                  className={
                    b.kind === "table"
                      ? "hScroll hScrollHint wizardBlockHScroll"
                      : "wizardBlockFree"
                  }
                >
                  <textarea
                    className={`textarea mono wizardBlockTextarea ${
                      b.kind === "table"
                        ? "textarea-table wizardBlockTextarea--table"
                        : "textarea-free wizardBlockTextarea--free"
                    }`}
                    rows={b.kind === "table" ? 7 : 4}
                    value={b.content}
                    onChange={(e) => {
                      setDraft((prev) => {
                        const next = structuredClone(prev);
                        const idx = next.blocks.findIndex((x) => x.id === b.id);
                        next.blocks[idx].content = e.target.value;
                        return next;
                      });
                    }}
                    placeholder={
                      b.kind === "table"
                        ? "Pega aquí tabla (tabulaciones o columnas separadas por espacios).\nEj:\nFecha\tAgencia\tMotivo\tPlataformas\tGrupos\n24/02/2026\tXPO\tPrevisión\t2-3\t1-3"
                        : "Escribe o pega el texto tal cual (se respeta el formato)."
                    }
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Observations */}
      <section className="glass pad-lg soft wizardSection wizardObservations">
        <div className="kicker">Observaciones generales</div>
        <p className="p wizardHelp">
          Aquí suele copiarse/pegarse contenido desde Word. Se preservan saltos
          de línea.
        </p>
        <textarea
          className="textarea mono wizardObsArea textarea-free"
          rows={8}
          value={draft.observations}
          onChange={(e) => update("observations", e.target.value)}
          placeholder="Pega aquí observaciones generales…"
        />
      </section>

      <BottomBar>
        <div className="bottomBar-actions">
          <Link className="btn btn-ghost" to="/dashboard">
            Cancelar
          </Link>

          <button className="btn btn-ghost" onClick={saveDraft} type="button">
            <Save size={18} />
            Guardar
          </button>

          <button
            className={`btn btn-primary ${isValid ? "" : "is-disabled"}`}
            onClick={goResults}
            type="button"
          >
            <Wand2 size={18} />
            Generar informe
            <ChevronDown size={18} className="chevRight" />
          </button>
        </div>
      </BottomBar>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <label className="field">
      <div className="field-label">
        <span>{label}</span>
        {required ? <span className="req">*</span> : null}
      </div>
      {children}
    </label>
  );
}

function validateDraft(d) {
  if (!d?.date)
    return { ok: false, message: "Selecciona la fecha del cambio de turno." };
  if (!d?.shift)
    return { ok: false, message: "Selecciona el turno (mañana/tarde)." };
  if (!d?.employee)
    return {
      ok: false,
      message: "Selecciona el empleado que realiza el cambio.",
    };
  if (!Array.isArray(d?.lines) || d.lines.length === 0)
    return { ok: false, message: "Añade al menos una línea." };

  for (let i = 0; i < d.lines.length; i++) {
    const l = d.lines[i];
    if (!l.zone)
      return { ok: false, message: `Línea ${i + 1}: selecciona zona.` };
    if (!l.type)
      return { ok: false, message: `Línea ${i + 1}: selecciona tipo.` };
    if (!l.unit)
      return { ok: false, message: `Línea ${i + 1}: selecciona unidad.` };
    if (!l.group)
      return { ok: false, message: `Línea ${i + 1}: selecciona grupo.` };
    if (l.group === "OTROS" && !String(l.groupOther || "").trim())
      return { ok: false, message: `Línea ${i + 1}: describe “Otros”.` };
    if (!l.status)
      return { ok: false, message: `Línea ${i + 1}: selecciona estado.` };
    if (!l.salidaDate)
      return {
        ok: false,
        message: `Línea ${i + 1}: Fecha de salida es obligatoria.`,
      };
  }
  return { ok: true, message: "OK" };
}