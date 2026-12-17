const DEFAULT_CO_PHONE = "573135779384";

export function normalizeColPhoneDigits(phone?: string | null): string {
  const digits = (phone || "").replace(/\D/g, "");
  if (!digits) return DEFAULT_CO_PHONE;
  return digits.startsWith("57") ? digits : `57${digits}`;
}

export function toTelHref(phone?: string | null): string {
  return `tel:+${normalizeColPhoneDigits(phone)}`;
}

export function formatColPhoneDisplay(phone: string): string {
  const trimmed = phone.trim();
  return trimmed.startsWith("+") ? trimmed : `+57 ${trimmed}`;
}

export function toWhatsAppHref(phone?: string | null, message?: string): string {
  const base = `https://wa.me/${normalizeColPhoneDigits(phone)}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

export function formatDateEs(iso: string, month: "short" | "long" = "short"): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleDateString("es-CO", {
    day: "numeric",
    month,
    year: "numeric",
  });
}

const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export function formatCop(pesos: number): string {
  return cop.format(pesos);
}

export function stripTrailingPeriod(text: string): string {
  return text.replace(/\.$/, "");
}

export type ArticleBlock =
  | { type: "h2"; text: string }
  | { type: "h3"; text: string }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] }
  | { type: "p"; text: string }
  | { type: "galeria"; imagenes: { src: string; alt: string }[] };

const LINEA_IMAGEN = /^!\[([^\]]*)\]\(([^)\s]+)\)$/;

export function parseArticleBlocks(contenido: string): ArticleBlock[] {
  const blocks: ArticleBlock[] = [];
  const lines = contenido.replace(/\r\n/g, "\n").split("\n");
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]?.trim() ?? "";
    if (!line) {
      i++;
      continue;
    }

    if (LINEA_IMAGEN.test(line)) {
      const imagenes: { src: string; alt: string }[] = [];
      while (i < lines.length) {
        const trimmed = lines[i]?.trim() ?? "";
        const match = LINEA_IMAGEN.exec(trimmed);
        if (trimmed && !match) break;
        if (match) imagenes.push({ alt: match[1]!, src: match[2]! });
        i++;
      }
      blocks.push({ type: "galeria", imagenes });
      continue;
    }

    if (line.startsWith("### ")) {
      blocks.push({ type: "h3", text: line.replace(/^###\s+/, "").trim() });
      i++;
      continue;
    }

    if (line.startsWith("## ")) {
      blocks.push({ type: "h2", text: line.replace(/^##\s+/, "").trim() });
      i++;
      continue;
    }

    if (/^[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const raw = lines[i] ?? "";
        const trimmed = raw.trim();
        if (!trimmed) break;
        if (/^[-*]\s+/.test(trimmed)) {
          items.push(trimmed.replace(/^[-*]\s+/, "").trim());
          i++;
        } else if (/^\s+\d+\.\s+/.test(raw) || /^\s+[-*]\s+/.test(raw)) {
          const lastIdx = items.length - 1;
          if (lastIdx >= 0) {
            items[lastIdx] = `${items[lastIdx]} ${trimmed}`;
          }
          i++;
        } else {
          break;
        }
      }
      blocks.push({ type: "ul", items });
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length) {
        const trimmed = lines[i]?.trim() ?? "";
        if (!trimmed || !/^\d+\.\s+/.test(trimmed)) break;
        items.push(trimmed.replace(/^\d+\.\s+/, "").trim());
        i++;
      }
      blocks.push({ type: "ol", items });
      continue;
    }

    const paragraphLines: string[] = [];
    while (i < lines.length) {
      const trimmed = lines[i]?.trim() ?? "";
      if (
        !trimmed ||
        LINEA_IMAGEN.test(trimmed) ||
        trimmed.startsWith("## ") ||
        trimmed.startsWith("### ") ||
        /^[-*]\s+/.test(trimmed) ||
        /^\d+\.\s+/.test(trimmed)
      ) {
        break;
      }
      paragraphLines.push(trimmed);
      i++;
    }
    blocks.push({ type: "p", text: paragraphLines.join(" ") });
  }

  return blocks;
}
