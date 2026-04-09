export const ZONES = [
  { group: "Muelles", items: ["20", "22", "24", "26", "28", "30", "32", "34"].map((n) => `Muelle ${n}`) },
  { group: "Otras", items: ["Nuevo Pulmón Transporte", "Ordenador", "Antigua Web", "PTL"] },
];

export const TYPES = [
  "LOTES",
  "PTL",
  "ETIQUETADO",
  "FDT",
  "MATERIAL",
  "PUBLICIDAD",
  "WEB",
  "GLS",
  "DEVOLUCIONES",
];

export const UNITS = ["Pallets", "Bultos"];

export const GROUPS = [
  "1-3",
  "4-19",
  "20-21",
  "MOSCA",
  "GEFCO-CEVA",
  "TINMAR",
  "BRITOSU",
  "APERTURA",
  "Base 1-3",
  "Base 4-19",
  "Base 20-21",
  "MEXICO",
  "OTROS",
];

export const STATES = [
  "Para Etiquetar",
  "Etiquetado",
  "Para Separar",
  "Separado",
  "Para Integrar",
  "Integrado",
  "OK",
  "Retenido",
];

export const EMPLOYEES = [
  "Lean (Encargado)",
  "Sergio (Encargado)",
  "Aitor",
  "Beni",
  "Diego L",
  "Andoni",
  "Julia",
  "Diego B",
];

export const SHIFTS = ["Turno Mañana", "Turno Tarde"];

export const STORAGE_KEY = "turnoos:lastShift";

export function createEmptyLine() {
  return {
    id: crypto?.randomUUID?.() ?? String(Date.now() + Math.random()),
    zone: "Muelle 20",
    type: "LOTES",
    qty: 1,
    unit: "Pallets",
    group: "1-3",
    groupOther: "",
    status: "OK",
    hasSerie: false,
    serie: "",
    hasPropuesta: false,
    propuesta: "",
    salidaDate: "",
    isSP: false,
    note: "",
  };
}

export function defaultDraft() {
  const today = new Date();
  const iso = today.toISOString().slice(0, 10);

  return {
    title: "Cambio de Turno",
    date: iso,
    department: "Departamento de Logística - Transporte",
    company: "Sport Street",
    employee: "Diego B",
    shift: "Turno Mañana",
    lines: [createEmptyLine()],
    blocks: [
      { id: "b1", kind: "note", title: "Datos para tener en cuenta", content: "" },
      { id: "b2", kind: "important", title: "Muy importante", content: "" },
      { id: "b3", kind: "table", title: "Previsión / Tabla", content: "" },
    ],
    observations: "",
    meta: { createdAt: Date.now(), version: 1 },
  };
}