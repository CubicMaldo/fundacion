import { useMemo, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, Newspaper, Search, X } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatDateEs } from "@/lib/format";
import { getArticulosPublicados } from "@/services/api";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/blog/")({
  head: () =>
    createSeoMeta({
      title: "Blog Institucional y Comunitario | FUNASF",
      description:
        "Noticias oficiales, convocatorias de becas técnicas, historias de impacto social y novedades educativas de la Fundación Internacional Amigos Sin Fronteras.",
      canonicalPath: "/blog",
      keywords: "blog FUNASF, noticias FUNASF, convocatorias becas, impacto social Colombia Panamá",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Blog institucional", path: "/blog" },
      ]),
    }),
  loader: async () => {
    return await getArticulosPublicados();
  },
  component: BlogPage,
});

function BlogPage() {
  const articulos = Route.useLoaderData();
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("todas");

  const categorias = useMemo(() => {
    const set = new Set<string>();
    articulos.forEach((a) => {
      if (a.categoria) set.add(a.categoria);
    });
    return Array.from(set);
  }, [articulos]);

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLocaleLowerCase("es");
    return [...articulos]
      .sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion))
      .filter((a) => {
        const matchCat = categoria === "todas" || a.categoria === categoria;
        const matchText =
          !q ||
          a.titulo.toLocaleLowerCase("es").includes(q) ||
          a.resumen.toLocaleLowerCase("es").includes(q) ||
          a.categoria.toLocaleLowerCase("es").includes(q);
        return matchCat && matchText;
      });
  }, [articulos, busqueda, categoria]);

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Blog" }]}
        title="Voces de nuestra comunidad"
        description="Noticias, convocatorias académicas y proyectos de impacto social de FUNASF."
      />

      <Section>
        <div className="border-brand-green-deep flex flex-col gap-4 border-t-2 pt-6 pb-8 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full max-w-sm">
            <label htmlFor="blog-search" className="sr-only">
              Buscar artículos en el blog
            </label>
            <Search
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            />
            <Input
              id="blog-search"
              type="search"
              placeholder="Buscar artículo"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="border-input bg-card h-11 pr-9 pl-10"
            />
            {busqueda ? (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                aria-label="Borrar búsqueda"
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1"
              >
                <X strokeWidth={1.5} className="size-4" />
              </button>
            ) : null}
          </div>

          <div
            role="group"
            className="flex flex-wrap items-center gap-2"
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
              Todas ({articulos.length})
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
        </div>

        {filtrados.length === 0 ? (
          <div className="border-border bg-surface border-t py-16 text-center">
            <Newspaper
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground mx-auto mb-3 size-8"
            />
            <p className="text-foreground text-base font-semibold">No se encontraron artículos</p>
            <p className="text-muted-foreground mt-1 text-sm">
              Prueba con otro término de búsqueda o selecciona otra categoría.
            </p>
          </div>
        ) : (
          <ol className="border-brand-green-deep border-b">
            {filtrados.map((articulo) => (
              <li key={articulo.id} className="border-border border-t py-8">
                <article className="grid gap-6 md:grid-cols-[16rem_1fr] md:items-start lg:gap-10">
                  <Link
                    to="/blog/$slug"
                    params={{ slug: articulo.slug }}
                    className="bg-surface border-border flex aspect-[4/3] items-center justify-center overflow-hidden border p-2"
                  >
                    {articulo.imagenPortada ? (
                      <picture className="flex size-full items-center justify-center">
                        <source
                          srcSet={articulo.imagenPortada.replace(/\.jpeg$/i, ".webp")}
                          type="image/webp"
                        />
                        <img
                          src={articulo.imagenPortada}
                          alt={articulo.titulo}
                          className="max-h-full max-w-full object-contain"
                          loading="lazy"
                          decoding="async"
                          width={600}
                          height={450}
                        />
                      </picture>
                    ) : (
                      <div className="text-muted-foreground flex size-full items-center justify-center">
                        <Newspaper aria-hidden="true" strokeWidth={1.5} className="size-8" />
                      </div>
                    )}
                  </Link>

                  <div className="flex flex-col">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                      {articulo.categoria ? (
                        <span className="text-brand-green font-semibold">{articulo.categoria}</span>
                      ) : null}
                      <time
                        dateTime={articulo.fechaPublicacion}
                        className="text-muted-foreground tabular-nums"
                      >
                        {formatDateEs(articulo.fechaPublicacion, "long")}
                      </time>
                    </div>

                    <h2 className="font-display text-brand-green-deep mt-2 text-2xl leading-snug md:text-3xl">
                      <Link
                        to="/blog/$slug"
                        params={{ slug: articulo.slug }}
                        className="hover:underline underline-offset-4"
                      >
                        {articulo.titulo}
                      </Link>
                    </h2>

                    <p className="text-muted-foreground mt-3 max-w-2xl text-base leading-relaxed">
                      {articulo.resumen}
                    </p>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <span className="text-muted-foreground text-sm">
                        Por {articulo.autorNombre}
                      </span>
                      <Link
                        to="/blog/$slug"
                        params={{ slug: articulo.slug }}
                        aria-label={`Leer artículo: ${articulo.titulo}`}
                        className="text-brand-green-deep group inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                      >
                        <span>Leer artículo</span>
                        <ArrowRight
                          aria-hidden="true"
                          strokeWidth={1.5}
                          className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                        />
                      </Link>
                    </div>
                  </div>
                </article>
              </li>
            ))}
          </ol>
        )}
      </Section>
    </>
  );
}
