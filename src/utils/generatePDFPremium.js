import jsPDF from "jspdf";

export function generatePDFPremium(
  draft,
  {
    brand = "TurnoOS",
    subtitle = "Cambio de Turno · Logística - Transporte",
    accent = [0, 255, 209], // cyan (solo detalles)
    ecoMode = true, // ✅ por defecto: impresión friendly
  } = {}
) {
  const doc = new jsPDF({ unit: "pt", format: "a4" });
  const W = doc.internal.pageSize.getWidth();
  const H = doc.internal.pageSize.getHeight();
  const M = 44;

  // ===== Paper tokens (eco-friendly) =====
  const PAPER = [255, 255, 255];
  const INK = [17, 24, 39]; // texto principal
  const INK_SOFT = [75, 85, 99]; // texto secundario
  const LINE = [226, 232, 240]; // bordes claros
  const LINE_SOFT = [241, 245, 249]; // líneas ultra suaves
  const CARD = [250, 252, 255]; // casi blanco (micro card)
  const ZEBRA = [246, 248, 252]; // zebra suave
  const ACCENT = accent; // usarlo con moderación
  const ACCENT_SOFT = ecoMode ? [220, 245, 242] : [200, 255, 248]; // banda mínima

  const safe = (v) => (v == null ? "" : String(v));
  const clamp = (n, a, b) => Math.max(a, Math.min(b, n));

  const datePretty = (iso) => {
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
  };

  const ellipsize = (s, n) => {
    const x = String(s || "");
    if (x.length <= n) return x;
    return x.slice(0, Math.max(1, n - 1)) + "…";
  };

  const wrap = (text, maxWidth) => doc.splitTextToSize(safe(text), maxWidth);

  const setFill = (rgb) => doc.setFillColor(rgb[0], rgb[1], rgb[2]);
  const setStroke = (rgb) => doc.setDrawColor(rgb[0], rgb[1], rgb[2]);

  const text = (
    str,
    x,
    y,
    { size = 11, color = INK, weight = "normal", align = "left" } = {}
  ) => {
    doc.setFont("helvetica", weight);
    doc.setFontSize(size);
    doc.setTextColor(color[0], color[1], color[2]);
    doc.text(safe(str), x, y, { align });
  };

  const hr = (y, soft = false) => {
    doc.setLineWidth(1);
    setStroke(soft ? LINE_SOFT : LINE);
    doc.line(M, y, W - M, y);
  };

  const card = (x, y, w, h, { fill = CARD, border = LINE } = {}) => {
    doc.setLineWidth(1);
    setStroke(border);
    setFill(fill);
    doc.roundedRect(x, y, w, h, 12, 12, "FD");
  };

  // ===== Header (eco) =====
  let headerBottom = 126;

  const pill = (x, y, label, value) => {
    // ✅ pill eco: sin relleno oscuro (solo borde + mini acento)
    const padX = 10;
    const t = `${label}: ${value}`;
    doc.setFontSize(10);
    doc.setFont("helvetica", "bold");
    const tw = doc.getTextWidth(t);
    const w = tw + padX * 2;
    const h = 24;

    doc.setLineWidth(1);
    setStroke(LINE);
    setFill(PAPER);
    doc.roundedRect(x, y, w, h, 10, 10, "FD");

    // mini acento izquierdo (muy poco tinta)
    doc.setLineWidth(0);
    setFill(ACCENT_SOFT);
    doc.roundedRect(x, y, 10, h, 10, 10, "F");

    text(t, x + padX, y + 16, { size: 10, weight: "bold", color: INK });
    return w;
  };

  const drawHeader = (isContinuation = false) => {
    // fondo blanco total (evita “negros heredados”)
    setFill(PAPER);
    doc.rect(0, 0, W, H, "F");

    // header: blanco + líneas + acento mínimo
    // banda superior (acento suave)
    setFill(ACCENT_SOFT);
    doc.rect(0, 0, W, 10, "F");

    // línea fina con el accent real (muy poco consumo)
    doc.setLineWidth(2);
    setStroke(ACCENT);
    doc.line(M, 14, W - M, 14);

    text(brand, M, 44, { size: 20, weight: "bold", color: INK });
    text(subtitle, M, 64, { size: 10.5, color: INK_SOFT });

    text(
      isContinuation ? "INFORME (continuación)" : "INFORME",
      W - M,
      44,
      { size: 10, weight: "bold", color: INK_SOFT, align: "right" }
    );

    // pills (meta)
    let px = M;
    const py = 82;
    px += pill(px, py, "Fecha", datePretty(draft?.date)) + 10;
    px += pill(px, py, "Turno", safe(draft?.shift || "—")) + 10;
    px += pill(px, py, "Centro", safe(draft?.company || "—")) + 10;

    // separador
    hr(118, true);

    headerBottom = 126;
  };

  const ensureSpace = (y, needed) => {
    if (y + needed <= H - M) return y;
    doc.addPage();
    drawHeader(true);
    return headerBottom + 18;
  };

  drawHeader(false);

  // ===== Stats =====
  const lines = Array.isArray(draft?.lines) ? draft.lines : [];
  const zonesMap = {};
  let spCount = 0;
  let riskCount = 0;

  for (const l of lines) {
    const z = safe(l.zone || "Sin zona");
    zonesMap[z] = (zonesMap[z] || 0) + 1;
    if (l.isSP) spCount++;
    const st = safe(l.status || "").toLowerCase();
    if (st.includes("reten") || st.includes("para ")) riskCount++;
  }

  const zones = Object.entries(zonesMap).sort((a, b) => b[1] - a[1]);

  // ===== KPI cards (eco) =====
  let y = headerBottom + 18;
  const kpiH = 72;
  const gap = 12;
  const colW = (W - M * 2 - gap * 3) / 4;

  const kpi = (x, y, label, value, hint) => {
    // card casi blanca
    card(x, y, colW, kpiH, { fill: PAPER, border: LINE });

    // micro banda superior con acento suave
    setFill(ACCENT_SOFT);
    doc.roundedRect(x, y, colW, 8, 10, 10, "F");

    text(label.toUpperCase(), x + 12, y + 26, {
      size: 9,
      color: INK_SOFT,
      weight: "bold",
    });
    text(value, x + 12, y + 52, { size: 18, color: INK, weight: "bold" });
    text(hint, x + 12, y + 66, { size: 9, color: INK_SOFT });
  };

  y = ensureSpace(y, kpiH + 8);
  kpi(M + (colW + gap) * 0, y, "Líneas", String(lines.length), "items registrados");
  kpi(M + (colW + gap) * 1, y, "Zonas", String(zones.length), "zonas activas");
  kpi(M + (colW + gap) * 2, y, "SP", String(spCount), "salida programada");
  kpi(M + (colW + gap) * 3, y, "Riesgos", String(riskCount), "retenido / pendiente");
  y += kpiH + 18;

  // ===== Top zonas (eco gauge) =====
  const gaugeH = 122;
  y = ensureSpace(y, gaugeH + 8);

  card(M, y, W - M * 2, gaugeH, { fill: PAPER, border: LINE });

  // título + línea
  text("TOP ZONAS POR VOLUMEN", M + 14, y + 26, {
    size: 9,
    color: INK_SOFT,
    weight: "bold",
  });
  hr(y + 34, true);

  const max = Math.max(1, ...zones.slice(0, 6).map((z) => z[1]));
  const barX = M + 14;
  const barY = y + 52;
  const barW = W - M * 2 - 28;
  const barH = 9;

  let by = barY;
  zones.slice(0, 6).forEach(([name, count]) => {
    text(ellipsize(name, 22), barX, by + 8, {
      size: 10,
      color: INK,
      weight: "bold",
    });

    // track (muy suave)
    setFill(ZEBRA);
    doc.roundedRect(barX + 170, by, barW - 220, barH, 6, 6, "F");

    // fill: usa accent real, pero fino
    const ww = ((barW - 220) * count) / max;
    setFill(ecoMode ? [140, 220, 210] : ACCENT);
    doc.roundedRect(barX + 170, by, Math.max(10, ww), barH, 6, 6, "F");

    text(String(count), barX + barW - 34, by + 8, {
      size: 10,
      color: INK,
      weight: "bold",
    });

    by += 16;
  });

  y += gaugeH + 18;

  // ===== Section title =====
  const sectionTitle = (label) => {
    y = ensureSpace(y, 60);
    text(label, M, y + 16, { size: 13.5, weight: "bold", color: INK });
    hr(y + 26, false);
    y += 38;
  };

  // ===== Generic table renderer =====
  const drawTable = ({ title, columns, rows, maxRowsPerPage = 20 }) => {
    const w = W - M * 2;
    const headH = 26;
    const rowH = 22;

    if (title) {
      y = ensureSpace(y, 52);
      // heading “paper card”
      card(M, y, w, 30, { fill: PAPER, border: LINE });
      // mini acento
      setFill(ACCENT_SOFT);
      doc.roundedRect(M, y, 10, 30, 10, 10, "F");
      text(title, M + 16, y + 20, { size: 11, weight: "bold", color: INK });
      y += 40;
    }

    // ajustar anchos al contenedor
    const totalW = columns.reduce((a, c) => a + c.w, 0);
    const scale = totalW > w ? w / totalW : 1;
    const cols = columns.map((c) => ({ ...c, w: Math.floor(c.w * scale) }));

    const drawHeaderRow = () => {
      y = ensureSpace(y, headH + rowH + 10);

      // ✅ header tabla claro (eco)
      doc.setLineWidth(1);
      setStroke(LINE);
      setFill(ZEBRA);
      doc.roundedRect(M, y, w, headH, 10, 10, "FD");

      let cx = M;
      cols.forEach((c) => {
        text(c.label, cx + 10, y + 17, {
          size: 9,
          color: INK_SOFT,
          weight: "bold",
        });
        cx += c.w;
      });
      y += headH;
    };

    const drawBodyRow = (r, i) => {
      y = ensureSpace(y, rowH + 10);

      const bg = i % 2 === 0 ? PAPER : ZEBRA;
      doc.setLineWidth(1);
      setStroke(LINE_SOFT);
      setFill(bg);
      doc.roundedRect(M, y, w, rowH, 10, 10, "FD");

      let cx = M;
      cols.forEach((c) => {
        const val = safe(c.get(r));
        const maxW = c.w - 18;
        const parts = wrap(val, maxW);
        text(parts[0] || "", cx + 10, y + 15, { size: 9, color: INK });
        cx += c.w;
      });

      y += rowH;
    };

    drawHeaderRow();

    let rowIndex = 0;
    for (let i = 0; i < rows.length; i++) {
      if (rowIndex >= maxRowsPerPage) {
        doc.addPage();
        drawHeader(true);
        y = headerBottom + 18;

        if (title) {
          card(M, y, w, 30, { fill: PAPER, border: LINE });
          setFill(ACCENT_SOFT);
          doc.roundedRect(M, y, 10, 30, 10, 10, "F");
          text(title, M + 16, y + 20, { size: 11, weight: "bold", color: INK });
          y += 40;
        }

        drawHeaderRow();
        rowIndex = 0;
      }

      drawBodyRow(rows[i], i);
      rowIndex++;
    }

    y += 14;
  };

  // ===== Zone detail =====
  sectionTitle("Detalle por zonas");

  const byZone = {};
  for (const l of lines) {
    const z = safe(l.zone || "Sin zona");
    byZone[z] = byZone[z] || [];
    byZone[z].push(l);
  }
  const zoneKeys = Object.keys(byZone).sort((a, b) => a.localeCompare(b));

  for (const z of zoneKeys) {
    drawTable({
      title: `${z} · ${byZone[z].length} items`,
      columns: [
        { label: "Tipo", w: 150, get: (l) => l.type },
        { label: "Cant.", w: 92, get: (l) => `${safe(l.qty)} ${safe(l.unit)}` },
        {
          label: "Grupo",
          w: 160,
          get: (l) =>
            l.group === "OTROS"
              ? `OTROS: ${safe(l.groupOther)}`
              : safe(l.group),
        },
        { label: "Estado", w: 160, get: (l) => l.status },
        { label: "Salida", w: 92, get: (l) => datePretty(l.salidaDate) },
        { label: "SP", w: 46, get: (l) => (l.isSP ? "SP" : "—") },
      ],
      rows: byZone[z],
      maxRowsPerPage: 18,
    });
  }

  // ===== Blocks & observations =====
  sectionTitle("Bloques y observaciones");

  const blocks = Array.isArray(draft?.blocks) ? draft.blocks : [];
  const obs = safe(draft?.observations || "");

  const blockTextCard = (title, kind, content) => {
    const w = W - M * 2;
    const headH = 30;
    const maxTextW = w - 28;

    const lines = wrap(content, maxTextW);
    const bodyH = Math.min(420, Math.max(52, lines.length * 14 + 18));
    y = ensureSpace(y, headH + bodyH + 16);

    // header claro
    card(M, y, w, headH, { fill: ZEBRA, border: LINE });
    text(title, M + 14, y + 20, { size: 11, weight: "bold", color: INK });
    text(kind.toUpperCase(), W - M - 14, y + 20, {
      size: 9,
      color: INK_SOFT,
      weight: "bold",
      align: "right",
    });
    y += headH + 8;

    // body blanco + monospace (legible)
    card(M, y, w, bodyH, { fill: PAPER, border: LINE_SOFT });

    doc.setFont("courier", "normal");
    doc.setFontSize(9);
    doc.setTextColor(INK[0], INK[1], INK[2]);

    const slice = lines.slice(0, Math.floor((bodyH - 16) / 14));
    doc.text(slice, M + 14, y + 18, { maxWidth: maxTextW });

    doc.setFont("helvetica", "normal");
    y += bodyH + 14;
  };

  // parse “table block” (tab o espacios)
  const parseTableBlock = (content) => {
    const raw = safe(content).replace(/\r/g, "").trim();
    if (!raw) return null;

    const lines = raw
      .split("\n")
      .map((l) => l.trimEnd())
      .filter(Boolean);

    if (lines.length < 2) return null;

    const hasTabs = lines.some((l) => l.includes("\t"));
    const splitRow = (line) => {
      if (hasTabs) return line.split("\t").map((x) => x.trim());
      return line.split(/\s{2,}/g).map((x) => x.trim());
    };

    const header = splitRow(lines[0]);
    const rows = lines.slice(1).map(splitRow);

    const colsCount = Math.max(2, header.length);
    const normHeader = header.slice(0, colsCount);
    while (normHeader.length < colsCount) normHeader.push("");

    const normRows = rows.map((r) => {
      const rr = [...r].slice(0, colsCount);
      while (rr.length < colsCount) rr.push("");
      return rr;
    });

    const maxLens = normHeader.map((h, i) => {
      let m = (h || "").length;
      for (const r of normRows) m = Math.max(m, (r[i] || "").length);
      return m;
    });

    const total = maxLens.reduce((a, n) => a + n, 0) || 1;
    const tableW = W - M * 2;
    const widths = maxLens.map((n) => clamp((tableW * n) / total, 70, 240));

    const sumW = widths.reduce((a, n) => a + n, 0);
    const scale = sumW > tableW ? tableW / sumW : 1;

    return {
      header: normHeader,
      rows: normRows,
      widths: widths.map((w) => Math.floor(w * scale)),
    };
  };

  const renderTableBlock = (title, table) => {
    const cols = table.header.map((h, i) => ({
      label: h || `Col ${i + 1}`,
      w: table.widths[i] || 120,
      get: (row) => row[i] || "",
    }));

    drawTable({
      title,
      columns: cols,
      rows: table.rows,
      maxRowsPerPage: 22,
    });
  };

  for (const b of blocks) {
    const content = safe(b?.content || "").trim();
    if (!content) continue;

    const kind = safe(b?.kind || "text");
    const title = safe(b?.title || "Bloque");

    if (kind === "table") {
      const parsed = parseTableBlock(content);
      if (parsed) renderTableBlock(`${title} · TABLA`, parsed);
      else blockTextCard(title, kind, content);
    } else {
      blockTextCard(title, kind, content);
    }
  }

  if (obs.trim()) {
    blockTextCard("Observaciones generales", "notes", obs);
  }

  // ===== Footer =====
  const stamp = new Date().toLocaleString("es-ES");
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(INK_SOFT[0], INK_SOFT[1], INK_SOFT[2]);
  doc.text(`Generado por ${brand} · ${stamp}`, M, H - 24);

  doc.save(
    `${brand}_CambioDeTurno_${datePretty(draft?.date).replaceAll("/", "-")}.pdf`
  );
}