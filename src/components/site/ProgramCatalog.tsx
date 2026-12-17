import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategorizedPrograms } from "@/services/api";
import { programasAcademicos, type ProgramaAcademico } from "@/data/programas";

function formatCategoryTag(categoria: string, id: string): string {
  if (id === "salud" || categoria.trim().toLowerCase() === "área de salud") {
    return "Salud";
  }
  const clean = categoria.replace(/^Área de\s+/i, "").trim();
  return clean.charAt(0).toUpperCase() + clean.slice(1);
}

export function ProgramCatalog({
  programas = programasAcademicos,
}: {
  programas?: ProgramaAcademico[] | undefined;
} = {}) {
  const [busqueda, setBusqueda] = useState("");
  const [categoria, setCategoria] = useState("todas");

  const categoriasDinamicas = useMemo(() => getCategorizedPrograms(programas), [programas]);

  const resultados = useMemo(() => {
    const termino = busqueda.trim().toLocaleLowerCase("es");
    return programas.filter(
      (programa) =>
        (categoria === "todas" || programa.categoriaId === categoria) &&
        (!termino ||
          programa.nombre.toLocaleLowerCase("es").includes(termino) ||
          programa.categoria.toLocaleLowerCase("es").includes(termino) ||
          programa.descripcion.toLocaleLowerCase("es").includes(termino)),
    );
  }, [busqueda, categoria, programas]);

  const grupos = categoriasDinamicas
    .map((c) => ({ ...c, items: resultados.filter((p) => (p.categoriaId || "otras") === c.id) }))
    .filter((g) => g.items.length);

  const categoriaActivaNombre = useMemo(() => {
    if (categoria === "todas") return null;
    const cat = categoriasDinamicas.find((c) => c.id === categoria);
    return cat ? formatCategoryTag(cat.categoria, cat.id) : null;
  }, [categoria, categoriasDinamicas]);

  const hayFiltros = categoria !== "todas" || busqueda.trim().length > 0;

  return (
    <div className="space-y-8">
      <div className="border-brand-green-deep space-y-5 border-t-2 pt-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="relative w-full max-w-md">
            <label htmlFor="buscador-programas" className="sr-only">
              Buscar programa académico
            </label>
            <Search
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
            />
            <Input
              id="buscador-programas"
              type="search"
              value={busqueda}
              onChange={(event) => setBusqueda(event.target.value)}
              placeholder="Buscar programa"
              className="border-input bg-card h-11 pr-10 pl-10 text-base"
            />
            {busqueda ? (
              <button
                type="button"
                onClick={() => setBusqueda("")}
                className="text-muted-foreground hover:text-foreground absolute top-1/2 right-3 -translate-y-1/2 cursor-pointer p-1"
                aria-label="Borrar búsqueda"
              >
                <X strokeWidth={1.5} className="size-4" />
              </button>
            ) : null}
          </div>

          <p className="text-muted-foreground text-sm tabular-nums" aria-live="polite">
            <strong className="text-foreground font-semibold">{resultados.length}</strong>{" "}
            {resultados.length === 1 ? "programa disponible" : "programas disponibles"}
            {categoriaActivaNombre ? ` en ${categoriaActivaNombre}` : ""}
          </p>
        </div>

        <div
          className="flex flex-wrap items-center gap-2"
          role="toolbar"
          aria-label="Filtrar programas por área temática"
        >
          <Button
            type="button"
            size="sm"
            variant={categoria === "todas" ? "default" : "outline"}
            aria-pressed={categoria === "todas"}
            onClick={() => setCategoria("todas")}
            className="tabular-nums"
          >
            Todas ({programas.length})
          </Button>
          {categoriasDinamicas.map((item) => {
            const label = formatCategoryTag(item.categoria, item.id);
            const isActive = categoria === item.id;
            return (
              <Button
                key={item.id}
                type="button"
                size="sm"
                variant={isActive ? "default" : "outline"}
                aria-pressed={isActive}
                onClick={() => setCategoria(item.id)}
                className="tabular-nums"
              >
                {label} ({item.programas.length})
              </Button>
            );
          })}
          {hayFiltros ? (
            <button
              type="button"
              onClick={() => {
                setCategoria("todas");
                setBusqueda("");
              }}
              className="text-brand-green-deep ml-2 cursor-pointer text-sm font-semibold underline-offset-4 hover:underline"
            >
              Limpiar filtros
            </button>
          ) : null}
        </div>
      </div>

      {grupos.length ? (
        <div className="space-y-14">
          {grupos.map((grupo) => (
            <section
              key={grupo.id}
              aria-labelledby={`area-${grupo.id}`}
              className="grid gap-4 lg:grid-cols-12 lg:gap-10"
            >
              <h3
                id={`area-${grupo.id}`}
                className="font-display text-brand-green-deep flex items-baseline gap-3 text-2xl lg:col-span-3"
              >
                {formatCategoryTag(grupo.categoria, grupo.id)}
                <span className="text-muted-foreground font-sans text-sm tabular-nums">
                  {grupo.items.length}
                </span>
              </h3>
              <ul className="divide-border border-brand-green-deep divide-y border-t lg:col-span-9">
                {grupo.items.map((programa) => (
                  <li
                    key={programa.slug}
                    className="group hover:bg-surface relative grid gap-1 px-1 py-5 transition-colors duration-200 md:grid-cols-[minmax(0,1fr)_auto] md:items-center md:gap-10"
                  >
                    <div>
                      <Link
                        to="/programas/$slug"
                        params={{ slug: programa.slug }}
                        className="font-display text-brand-green-deep text-xl underline-offset-4 group-hover:underline after:absolute after:inset-0 md:text-2xl"
                      >
                        {programa.nombre}
                      </Link>
                      <p className="text-muted-foreground mt-1 line-clamp-2 max-w-[62ch] text-sm leading-relaxed">
                        {programa.descripcion}
                      </p>
                    </div>
                    <span className="text-muted-foreground flex items-center justify-between gap-6 text-sm md:justify-end">
                      {programa.modalidades.join(", ")}
                      <ArrowRight
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className="text-brand-green-deep size-5 shrink-0 transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:translate-x-1.5"
                      />
                    </span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="border-brand-green-deep bg-surface border-t-2 p-8 text-center">
          <h3 className="text-brand-green-deep text-2xl">No encontramos coincidencias</h3>
          <p className="text-muted-foreground mx-auto mt-2 max-w-md text-sm">
            No hay programas con ese criterio de búsqueda. Prueba con otra palabra o selecciona
            todas las áreas.
          </p>
          <Button
            type="button"
            variant="outline"
            className="mt-5"
            onClick={() => {
              setBusqueda("");
              setCategoria("todas");
            }}
          >
            Ver todos los programas
          </Button>
        </div>
      )}
    </div>
  );
}
