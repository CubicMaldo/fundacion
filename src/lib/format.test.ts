import { describe, expect, it } from "vitest";
import {
  formatColPhoneDisplay,
  formatDateEs,
  normalizeColPhoneDigits,
  parseArticleBlocks,
  stripTrailingPeriod,
  toTelHref,
  toWhatsAppHref,
} from "./format";

describe("format helpers", () => {
  it("groups consecutive image lines into one carousel block", () => {
    expect(parseArticleBlocks("Hola\n![a](/1.jpg)\n\n![b](/2.jpg)\nFin")).toEqual([
      { type: "p", text: "Hola" },
      {
        type: "galeria",
        imagenes: [
          { alt: "a", src: "/1.jpg" },
          { alt: "b", src: "/2.jpg" },
        ],
      },
      { type: "p", text: "Fin" },
    ]);
  });

  it("normalizes Colombian numbers with or without country prefix", () => {
    expect(normalizeColPhoneDigits("313 577 9384")).toBe("573135779384");
    expect(normalizeColPhoneDigits("+57 318-915-7015")).toBe("573189157015");
    expect(normalizeColPhoneDigits("")).toBe("573135779384");
  });

  it("builds tel and WhatsApp links cleanly", () => {
    expect(toTelHref("313 577 9384")).toBe("tel:+573135779384");
    expect(toWhatsAppHref("313 577 9384")).toBe("https://wa.me/573135779384");
    expect(toWhatsAppHref("+57 313 577 9384", "Hola FUNASF")).toBe(
      "https://wa.me/573135779384?text=Hola%20FUNASF",
    );
  });

  it("formats phone display, dates, and trailing periods safely", () => {
    expect(formatColPhoneDisplay("313 577 9384")).toBe("+57 313 577 9384");
    expect(formatColPhoneDisplay("+57 313 577 9384")).toBe("+57 313 577 9384");
    expect(formatDateEs("invalid-date")).toBe("invalid-date");
    expect(stripTrailingPeriod("Hola mundo.")).toBe("Hola mundo");
    expect(stripTrailingPeriod("Sin punto")).toBe("Sin punto");
  });

  it("parses headings followed immediately by lists without swallowing items", () => {
    const md = [
      "Intro paragraph.",
      "",
      "### Beneficios destacados",
      "- **Beca del 90%:** Alivio económico.",
      "- **3 Diplomados:**",
      "  1. Primeros Auxilios.",
      "  2. SG-SST.",
      "",
      "### Requisitos",
      "1. Documento de identidad.",
      "2. Diploma de bachiller.",
    ].join("\n");

    const blocks = parseArticleBlocks(md);
    expect(blocks).toEqual([
      { type: "p", text: "Intro paragraph." },
      { type: "h3", text: "Beneficios destacados" },
      {
        type: "ul",
        items: [
          "**Beca del 90%:** Alivio económico.",
          "**3 Diplomados:** 1. Primeros Auxilios. 2. SG-SST.",
        ],
      },
      { type: "h3", text: "Requisitos" },
      { type: "ol", items: ["Documento de identidad.", "Diploma de bachiller."] },
    ]);
  });
});
