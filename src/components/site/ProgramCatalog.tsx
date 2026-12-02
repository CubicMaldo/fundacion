import { useMemo, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCategorizedPrograms } from "@/services/api";
import {
  programasAcademicos,
  resolveProgramImageUrl,
  type ProgramaAcademico,
} from "@/data/programas";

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

      {resultados.length ? (
        <ul className="grid gap-x-10 gap-y-10 md:grid-cols-2 lg:grid-cols-3">
          {resultados.map((programa) => {
            const imagenUrl = resolveProgramImageUrl(programa);
            return (
              <li key={programa.slug} className="border-border flex flex-col border-t pt-5">
                {imagenUrl ? (
                  <Link
                    to="/programas/$slug"
                    params={{ slug: programa.slug }}
                    className="bg-surface mb-4 block aspect-[16/10] w-full overflow-hidden"
                    tabIndex={-1}
                    aria-hidden="true"
                  >
                    <img
                      src={imagenUrl}
                      alt=""
                      width={640}
                      height={400}
                      loading="lazy"
                      decoding="async"
                      className="size-full object-cover"
                    />
                  </Link>
                ) : null}
                <span className="text-brand-green text-sm font-semibold">
                  {formatCategoryTag(programa.categoria, programa.categoriaId)}
                </span>
                <h3 className="font-display text-brand-green-deep mt-2 text-2xl leading-snug">
                  <Link
                    to="/programas/$slug"
                    params={{ slug: programa.slug }}
                    className="hover:underline underline-offset-4"
                  >
                    {programa.nombre}
                  </Link>
                </h3>
                <p className="text-muted-foreground mt-2 line-clamp-3 text-sm leading-relaxed">
                  {programa.descripcion}
                </p>
                <div className="mt-auto flex items-center justify-between gap-4 pt-5 text-sm">
                  <span className="text-muted-foreground text-sm">
                    {programa.modalidades.join(", ")}
                  </span>
                  <Link
                    to="/programas/$slug"
                    params={{ slug: programa.slug }}
                    className="text-brand-green-deep group inline-flex shrink-0 items-center gap-1.5 font-semibold underline-offset-4 hover:underline"
                  >
                    <span>
                      Ver ficha<span className="sr-only"> de {programa.nombre}</span>
                    </span>
                    <ArrowRight
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </Link>
                </div>
              </li>
            );
          })}
        </ul>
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
