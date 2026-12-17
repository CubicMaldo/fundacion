import { describe, expect, it } from "vitest";
import { seleccionarActualidad } from "./actualidad";
import type { ArticuloBlog } from "@/services/api";

const articulo = (id: string, extra: Partial<ArticuloBlog> = {}): ArticuloBlog => ({
  id,
  slug: id,
  titulo: id,
  resumen: "",
  contenido: "",
  autorNombre: "",
  categoria: "Comunidad",
  fechaPublicacion: `2026-12-0${id.length}T00:00:00Z`,
  ...extra,
});

describe("seleccionarActualidad", () => {
  it("prioriza el destacado, ordena eventos próximos y deja los pasados como noticias", () => {
    const { principal, eventos, noticias } = seleccionarActualidad(
      [
        articulo("a", { destacado: true }),
        articulo("bb", { fechaEvento: "2027-02-01" }),
        articulo("ccc", { fechaEvento: "2026-12-16" }),
        articulo("dddd", { fechaEvento: "2026-12-15" }),
      ],
      "2026-12-16",
    );

    expect(principal?.id).toBe("a");
    expect(eventos.map((e) => e.id)).toEqual(["ccc", "bb"]);
    expect(noticias.map((n) => n.id)).toEqual(["dddd"]);
  });
});
