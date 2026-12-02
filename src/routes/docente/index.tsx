import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ArrowRight, Clock, Loader2, MapPin } from "lucide-react";
import { createSeoMeta } from "@/lib/seo";
import { useAuth } from "@/lib/auth-context";
import { getCursosDocente } from "@/services/academico";
import { DocenteLayout } from "@/components/docente/DocenteLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export const Route = createFileRoute("/docente/")({
  head: () =>
    createSeoMeta({
      title: "Portal Docente | Gestión de Cursos y Calificaciones - FUNASF",
      description:
        "Portal oficial para docentes de la Fundación Internacional Amigos Sin Fronteras.",
      noindex: true,
      canonicalPath: "/docente",
    }),
  component: DocenteCursosPage,
});

function DocenteCursosPage() {
  const { user, profile } = useAuth();
  const userId = user?.id;
  const cursosQuery = useQuery({
    queryKey: ["docente-cursos", userId],
    queryFn: async () => {
      if (!userId) return [];
      const res = await getCursosDocente(userId);
      if (!res.ok) throw new Error(res.error || "No se pudieron cargar tus cursos asignados.");
      return res.data || [];
    },
    enabled: Boolean(userId),
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const cursos = cursosQuery.data ?? [];
  const loading = cursosQuery.isPending || cursosQuery.isFetching;
  const error = cursosQuery.error?.message ?? null;

  return (
    <DocenteLayout
      title={`Bienvenido, ${profile?.nombre_completo || "docente"}`}
      subtitle="Gestiona tus mallas de evaluación, asigna porcentajes y asienta las calificaciones oficiales de tus estudiantes."
      breadcrumbs={[{ label: "Mis cursos" }]}
    >
      <section className="bg-surface mb-10 max-w-2xl rounded-xl p-6">
        <h2 className="font-sans text-base font-semibold">Cómo funciona la planilla</h2>
        <p className="text-muted-foreground mt-2 max-w-[65ch] leading-relaxed">
          Define los componentes evaluativos de cada curso (deben sumar exactamente 100{" "}%),
          registra notas parciales del 0.0 al 5.0 y cierra el periodo para generar la nota
          definitiva de forma automática.
        </p>
      </section>

      {loading ? (
        <div
          role="status"
          className="border-border text-muted-foreground flex items-center gap-3 border-y py-10 text-sm"
        >
          <Loader2 aria-hidden="true" className="text-brand-green size-5 animate-spin" />
          Consultando tus cursos y grupos asignados…
        </div>
      ) : error ? (
        <Alert variant="destructive">
          <AlertTriangle className="size-4" />
          <AlertTitle>No pudimos cargar tus cursos</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : cursos.length === 0 ? (
        <div className="border-border max-w-2xl border-t pt-8">
          <h2 className="text-brand-green-deep text-2xl">Aún no tienes cursos asignados</h2>
          <p className="text-muted-foreground mt-2">
            Tu cuenta docente está activa, pero aún no se te han vinculado cursos para este periodo.
            Comunícate con la coordinación académica para programar tu carga horaria.
          </p>
          <Button asChild variant="outline" className="mt-6">
            <a href="mailto:info@funasf.org">Contactar a coordinación académica</a>
          </Button>
        </div>
      ) : (
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {cursos.map((c) => (
            <li key={c.id} className="card-institucional flex flex-col">
              <div className="text-muted-foreground flex items-center justify-between gap-3 text-sm">
                <span className="font-mono">{c.codigo}</span>
                <Badge variant="neutral">Periodo {c.periodo}</Badge>
              </div>
              <h2 className="text-brand-green-deep mt-4 line-clamp-2 text-xl">{c.nombre}</h2>
              <p className="text-muted-foreground mt-1 text-sm">{c.programaNombre}</p>
              {c.descripcion && (
                <p className="text-muted-foreground mt-3 line-clamp-2 text-sm">{c.descripcion}</p>
              )}
              <dl className="border-border text-muted-foreground mt-4 flex-1 space-y-1.5 border-t pt-4 text-sm">
                {c.horarioDescripcion && (
                  <div className="flex items-center gap-2">
                    <dt>
                      <Clock aria-label="Horario" strokeWidth={1.5} className="size-4" />
                    </dt>
                    <dd className="truncate">{c.horarioDescripcion}</dd>
                  </div>
                )}
                {c.aula && (
                  <div className="flex items-center gap-2">
                    <dt>
                      <MapPin aria-label="Aula" strokeWidth={1.5} className="size-4" />
                    </dt>
                    <dd className="truncate">{c.aula}</dd>
                  </div>
                )}
                <div className="flex items-baseline gap-1.5">
                  <dt>Nota mínima aprobatoria</dt>
                  <dd className="text-foreground font-semibold tabular-nums">
                    {c.notaMinimaAprobacion.toFixed(1)}
                  </dd>
                </div>
              </dl>
              <Button asChild variant="outline" className="mt-6 self-start">
                <Link to="/docente/$cursoId" params={{ cursoId: c.id }}>
                  Abrir planilla de notas
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} />
                </Link>
              </Button>
            </li>
          ))}
        </ul>
      )}
    </DocenteLayout>
  );
}
