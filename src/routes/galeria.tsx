import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Image as ImageIcon } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { getGaleriaActiva, type ItemGaleria } from "@/services/api";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/galeria")({
  head: () =>
    createSeoMeta({
      title: "Galería de Actividades | FUNASF — Fundación Internacional Amigos Sin Fronteras",
      description:
        "Registros fotográficos de jornadas pedagógicas, talleres comunitarios, graduaciones y actividades de la Fundación Internacional Amigos Sin Fronteras.",
      canonicalPath: "/galeria",
      keywords:
        "galería FUNASF, fotos talleres FUNASF, actividades comunitarias, eventos educativos",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Galería de actividades", path: "/galeria" },
      ]),
    }),
  loader: async () => {
    return await getGaleriaActiva();
  },
  component: GaleriaPage,
});

function GaleriaPage() {
  const items = Route.useLoaderData();
  const [categoria, setCategoria] = useState("todas");
  const [selectedItem, setSelectedItem] = useState<ItemGaleria | null>(null);

  const categorias = useMemo(() => {
    const set = new Set<string>();
    items.forEach((item) => {
      if (item.categoria) set.add(item.categoria);
    });
    return Array.from(set);
  }, [items]);

  const filtrados = useMemo(() => {
    if (categoria === "todas") return items;
    return items.filter((item) => item.categoria === categoria);
  }, [items, categoria]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Galería" }]}
        title="Historias que transforman"
        description="Registros fotográficos de nuestras jornadas educativas, programas técnicos, brigadas de salud y encuentros comunitarios."
      />

      <Section>
        <div
          className="border-brand-green-deep mb-10 flex flex-wrap items-center gap-2 border-t-2 pt-6"
          role="toolbar"
          aria-label="Filtrar por categoría"
        >
          <Button
            type="button"
            size="sm"
            variant={categoria === "todas" ? "default" : "outline"}
            aria-pressed={categoria === "todas"}
            onClick={() => setCategoria("todas")}
            className="tabular-nums"
          >
            Todas ({items.length})
          </Button>
          {categorias.map((cat) => (
            <Button
              key={cat}
              type="button"
              size="sm"
              variant={categoria === cat ? "default" : "outline"}
              aria-pressed={categoria === cat}
              onClick={() => setCategoria(cat)}
            >
              {cat}
            </Button>
          ))}
        </div>

        {filtrados.length === 0 ? (
          <div className="border-border bg-surface border-t py-16 text-center">
            <ImageIcon
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground mx-auto mb-3 size-8"
            />
            <p className="text-foreground text-base font-semibold">
              No hay fotos en esta categoría
            </p>
            <p className="text-muted-foreground mt-1 text-sm">
              Pronto publicaremos más registros de nuestras actividades.
            </p>
          </div>
        ) : (
          <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {filtrados.map((foto) => (
              <figure key={foto.id} className="group">
                <button
                  type="button"
                  onClick={() => setSelectedItem(foto)}
                  aria-label={`Ampliar fotografía: ${foto.titulo}`}
                  className="bg-surface block w-full cursor-pointer overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden">
                    <img
                      src={foto.imagenUrl}
                      alt={foto.altText || foto.titulo}
                      className="size-full object-cover"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </button>
                <figcaption className="border-border mt-3 border-t pt-3">
                  <span className="text-brand-green text-xs font-semibold">{foto.categoria}</span>
                  <h2 className="font-display text-brand-green-deep mt-1 text-xl leading-snug">
                    {foto.titulo}
                  </h2>
                </figcaption>
              </figure>
            ))}
          </div>
        )}
      </Section>

      <Dialog open={Boolean(selectedItem)} onOpenChange={() => setSelectedItem(null)}>
        {selectedItem ? (
          <DialogContent className="bg-background max-w-4xl overflow-hidden p-0">
            <div className="flex flex-col">
              <div className="bg-brand-green-deep flex max-h-[72vh] w-full items-center justify-center">
                <img
                  src={selectedItem.imagenUrl}
                  alt={selectedItem.altText || selectedItem.titulo}
                  className="max-h-[72vh] w-auto max-w-full object-contain"
                />
              </div>

              <div className="border-border bg-background border-t p-6">
                <span className="text-brand-green text-xs font-semibold">
                  {selectedItem.categoria}
                </span>
                <DialogTitle className="font-display text-brand-green-deep mt-1 text-2xl font-medium">
                  {selectedItem.titulo}
                </DialogTitle>
                {selectedItem.descripcion ? (
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {selectedItem.descripcion}
                  </p>
                ) : null}
              </div>
            </div>
          </DialogContent>
        ) : null}
      </Dialog>
    </>
  );
}
