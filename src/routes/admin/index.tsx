import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { programasAcademicos } from "@/data/programas";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Panel Administrativo | FUNASF" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminDashboard,
});

const ESTADO_INSCRIPCION: Record<
  string,
  { label: string; variant: "warning" | "info" | "success" | "neutral" }
> = {
  nuevo: { label: "Nuevo", variant: "warning" },
  contactado: { label: "Contactado", variant: "info" },
  en_revision: { label: "En revisión", variant: "info" },
  admitido: { label: "Admitido", variant: "success" },
  descartado: { label: "Descartado", variant: "neutral" },
};

interface DashboardStats {
  programasCount: number;
  inscripcionesNuevas: number;
  mensajesNoLeidos: number;
  articulosCount: number;
  cursosActivosCount: number;
  estudiantesCount: number;
  docentesCount: number;
  entregasPendientesCount: number;
}

interface RecentInscripcion {
  id: string;
  nombre_completo: string;
  programa_nombre: string;
  telefono: string;
  estado: string;
  created_at: string;
}

interface RecentMensaje {
  id: string;
  nombre: string;
  correo: string;
  asunto: string;
  leido: boolean;
  created_at: string;
}

const DEFAULT_STATS: DashboardStats = {
  programasCount: programasAcademicos.length,
  inscripcionesNuevas: 0,
  mensajesNoLeidos: 0,
  articulosCount: 2,
  cursosActivosCount: 0,
  estudiantesCount: 0,
  docentesCount: 0,
  entregasPendientesCount: 0,
};

interface DashboardData {
  stats: DashboardStats;
  recentInscripciones: RecentInscripcion[];
  recentMensajes: RecentMensaje[];
}

const EMPTY_DASHBOARD: DashboardData = {
  stats: DEFAULT_STATS,
  recentInscripciones: [],
  recentMensajes: [],
};

async function fetchDashboard(isConfigured: boolean): Promise<DashboardData> {
  if (!isConfigured) {
    return {
      recentInscripciones: [
        {
          id: "1",
          nombre_completo: "Valentina Gómez",
          programa_nombre: "Auxiliar de Enfermería",
          telefono: "+57 315 889 4421",
          estado: "nuevo",
          created_at: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: "2",
          nombre_completo: "Carlos Andrés Peña",
          programa_nombre: "Seguridad y Salud en el Trabajo",
          telefono: "+57 318 442 1190",
          estado: "contactado",
          created_at: new Date(Date.now() - 86400000).toISOString(),
        },
      ],
      recentMensajes: [
        {
          id: "1",
          nombre: "Marcela Restrepo",
          correo: "marcela@example.com",
          asunto: "Información sobre becas 90%",
          leido: false,
          created_at: new Date(Date.now() - 7200000).toISOString(),
        },
      ],
      stats: {
        programasCount: programasAcademicos.length,
        inscripcionesNuevas: 1,
        mensajesNoLeidos: 1,
        articulosCount: 2,
        cursosActivosCount: 1,
        estudiantesCount: 2,
        docentesCount: 1,
        entregasPendientesCount: 0,
      },
    };
  }

  try {
    const [
      progRes,
      inscRes,
      msgRes,
      artRes,
      curRes,
      estRes,
      docRes,
      entRes,
      recentInscRes,
      recentMsgRes,
    ] = await Promise.all([
      supabase.from("programas").select("id", { count: "exact", head: true }),
      supabase
        .from("inscripciones")
        .select("id", { count: "exact", head: true })
        .eq("estado", "nuevo"),
      supabase
        .from("mensajes_contacto")
        .select("id", { count: "exact", head: true })
        .eq("leido", false),
      supabase.from("articulos").select("id", { count: "exact", head: true }),
      supabase.from("cursos").select("id", { count: "exact", head: true }).eq("activo", true),
      supabase
        .from("perfiles")
        .select("id", { count: "exact", head: true })
        .eq("rol", "estudiante")
        .eq("activo", true),
      supabase
        .from("perfiles")
        .select("id", { count: "exact", head: true })
        .eq("rol", "docente")
        .eq("activo", true),
      supabase
        .from("entregas_trabajos")
        .select("id", { count: "exact", head: true })
        .eq("estado", "entregado"),
      supabase
        .from("inscripciones")
        .select("id, nombre_completo, programa_nombre, telefono, estado, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
      supabase
        .from("mensajes_contacto")
        .select("id, nombre, correo, asunto, leido, created_at")
        .order("created_at", { ascending: false })
        .limit(5),
    ]);

    return {
      stats: {
        programasCount: progRes.count ?? programasAcademicos.length,
        inscripcionesNuevas: inscRes.count ?? 0,
        mensajesNoLeidos: msgRes.count ?? 0,
        articulosCount: artRes.count ?? 0,
        cursosActivosCount: curRes.count ?? 0,
        estudiantesCount: estRes.count ?? 0,
        docentesCount: docRes.count ?? 0,
        entregasPendientesCount: entRes.count ?? 0,
      },
      recentInscripciones: recentInscRes.data ?? [],
      recentMensajes: recentMsgRes.data ?? [],
    };
  } catch (err) {
    console.warn("Error cargando estadísticas del dashboard:", err);
    return EMPTY_DASHBOARD;
  }
}

function AdminDashboard() {
  const { profile, isConfigured } = useAuth();
  const { data = EMPTY_DASHBOARD } = useQuery({
    queryKey: ["admin", "dashboard"],
    queryFn: () => fetchDashboard(isConfigured),
  });
  const { stats, recentInscripciones, recentMensajes } = data;

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("es-CO", {
        day: "2-digit",
        month: "short",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return isoString;
    }
  };

  const pendientes = [
    {
      label: "Inscripciones nuevas",
      value: stats.inscripcionesNuevas,
      detalle: "Postulaciones y solicitudes de beca",
      to: "/admin/inscripciones",
      accion: "Ver aspirantes",
      aviso:
        stats.inscripcionesNuevas > 0
          ? ({ variant: "warning", texto: "Por revisar" } as const)
          : null,
    },
    {
      label: "Mensajes sin leer",
      value: stats.mensajesNoLeidos,
      detalle: "Consultas desde la web pública",
      to: "/admin/mensajes",
      accion: "Abrir buzón",
      aviso:
        stats.mensajesNoLeidos > 0 ? ({ variant: "danger", texto: "Sin leer" } as const) : null,
    },
    {
      label: "Programas académicos",
      value: stats.programasCount,
      detalle: "Oferta formativa activa",
      to: "/admin/programas",
      accion: "Gestionar programas",
      aviso: null,
    },
    {
      label: "Artículos publicados",
      value: stats.articulosCount,
      detalle: "Noticias de la comunidad",
      to: "/admin/blog",
      accion: "Ir al blog",
      aviso: null,
    },
  ] as const;

  const academico = [
    { label: "Cursos activos", value: stats.cursosActivosCount },
    { label: "Estudiantes activos", value: stats.estudiantesCount },
    { label: "Docentes titulares", value: stats.docentesCount },
    { label: "Entregas por calificar", value: stats.entregasPendientesCount },
  ];

  const accesos = [
    { label: "Nuevo programa", detalle: "Añadir oferta académica", to: "/admin/programas/nuevo" },
    { label: "Nuevo artículo", detalle: "Publicar en el blog", to: "/admin/blog/nuevo" },
    { label: "Subir fotografías", detalle: "Actualizar la galería", to: "/admin/galeria" },
    {
      label: "Datos institucionales",
      detalle: "Teléfonos, sedes y redes",
      to: "/admin/configuracion",
    },
  ] as const;

  return (
    <AdminLayout
      title="Resumen"
      subtitle={`Bienvenido(a), ${profile?.nombre_completo || "Administrador"}. Aquí tienes un resumen operativo.`}
    >
      <section aria-labelledby="pendientes-titulo">
        <h2 id="pendientes-titulo" className="sr-only">
          Indicadores principales
        </h2>
        <dl className="border-border bg-card grid overflow-hidden rounded-xl border sm:grid-cols-2 lg:grid-cols-4">
          {pendientes.map((item, i) => (
            <div
              key={item.label}
              className={cn(
                "border-border flex flex-col p-6",
                i > 0 && "border-t sm:border-t-0",
                i % 2 === 1 && "sm:border-l",
                i >= 2 && "sm:border-t lg:border-t-0",
                i === 2 && "lg:border-l",
              )}
            >
              <dt className="text-muted-foreground text-sm">{item.label}</dt>
              <dd className="mt-1 flex items-center gap-3">
                <span className="text-3xl font-semibold tabular-nums">{item.value}</span>
                {item.aviso && <Badge variant={item.aviso.variant}>{item.aviso.texto}</Badge>}
              </dd>
              <dd className="text-muted-foreground mt-1 flex-1 text-sm">{item.detalle}</dd>
              <dd className="mt-4">
                <Link
                  to={item.to}
                  className="text-brand-green-deep inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                >
                  {item.accion}
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-4" />
                </Link>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="academico-titulo" className="mt-12">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2
              id="academico-titulo"
              className="font-sans text-brand-green-deep text-lg font-semibold"
            >
              Sistema académico
            </h2>
            <p className="text-muted-foreground mt-1 text-sm">
              Asignaturas abiertas, cuentas activas y entregas en plataforma.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/cursos">Cursos y matrículas</Link>
            </Button>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/usuarios">Cuentas y roles</Link>
            </Button>
          </div>
        </div>
        <dl className="border-brand-green-deep mt-6 grid grid-cols-2 gap-y-6 border-y py-6 sm:grid-cols-4">
          {academico.map((item, i) => (
            <div
              key={item.label}
              className={cn(
                "px-0 sm:px-6",
                i > 0 && "sm:border-border sm:border-l",
                i === 0 && "sm:pl-0",
              )}
            >
              <dt className="text-muted-foreground text-sm">{item.label}</dt>
              <dd className="mt-1 text-2xl font-semibold tabular-nums">{item.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section aria-labelledby="accesos-titulo" className="mt-12">
        <h2 id="accesos-titulo" className="font-sans text-brand-green-deep text-lg font-semibold">
          Accesos directos
        </h2>
        <ul className="border-border mt-6 grid border-t sm:grid-cols-2 lg:grid-cols-4">
          {accesos.map((item) => (
            <li key={item.to} className="border-border border-b">
              <Link
                to={item.to}
                className="group hover:bg-surface flex h-full items-center justify-between gap-3 px-1 py-4 transition-colors sm:px-4"
              >
                <span>
                  <span className="block text-sm font-semibold">{item.label}</span>
                  <span className="text-muted-foreground block text-sm">{item.detalle}</span>
                </span>
                <ArrowRight
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="text-brand-green-deep size-4 shrink-0 transition-transform group-hover:translate-x-0.5"
                />
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <div className="mt-12 grid gap-6 lg:grid-cols-2">
        <section className="card-institucional" aria-labelledby="inscripciones-titulo">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="inscripciones-titulo" className="font-sans text-base font-semibold">
                Últimas inscripciones a becas
              </h2>
              <p className="text-muted-foreground text-sm">Aspirantes registrados recientemente</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/inscripciones">Ver todas</Link>
            </Button>
          </div>
          {recentInscripciones.length === 0 ? (
            <p className="text-muted-foreground border-border mt-4 border-t pt-4 text-sm">
              Aún no hay inscripciones registradas.
            </p>
          ) : (
            <ul className="divide-border border-border mt-4 divide-y border-t">
              {recentInscripciones.map((item) => {
                const digits = item.telefono.replace(/\D/g, "");
                const waNumber = digits.startsWith("57") ? digits : `57${digits}`;
                const estado = ESTADO_INSCRIPCION[item.estado];
                return (
                  <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{item.nombre_completo}</p>
                      <p className="text-muted-foreground truncate text-sm">
                        {item.programa_nombre}
                      </p>
                      <p className="text-muted-foreground text-sm tabular-nums">
                        {formatDate(item.created_at)}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <Badge variant={estado?.variant ?? "neutral"}>
                        {estado?.label ?? item.estado}
                      </Badge>
                      <Button asChild variant="ghost" size="icon">
                        <a
                          href={`https://wa.me/${waNumber}`}
                          target="_blank"
                          rel="noreferrer"
                          aria-label={`Escribir por WhatsApp a ${item.nombre_completo}`}
                        >
                          <MessageCircle strokeWidth={1.5} />
                        </a>
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="card-institucional" aria-labelledby="mensajes-titulo">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 id="mensajes-titulo" className="font-sans text-base font-semibold">
                Mensajes de contacto
              </h2>
              <p className="text-muted-foreground text-sm">Consultas recibidas por la web</p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/admin/mensajes">Ver todos</Link>
            </Button>
          </div>
          {recentMensajes.length === 0 ? (
            <p className="text-muted-foreground border-border mt-4 border-t pt-4 text-sm">
              No hay mensajes pendientes en el buzón.
            </p>
          ) : (
            <ul className="divide-border border-border mt-4 divide-y border-t">
              {recentMensajes.map((item) => (
                <li key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="flex items-center gap-2 text-sm font-semibold">
                      <span className="truncate">{item.nombre}</span>
                      {!item.leido && <Badge variant="info">Nuevo</Badge>}
                    </p>
                    <p className="text-muted-foreground truncate text-sm">{item.asunto}</p>
                    <p className="text-muted-foreground truncate text-sm">{item.correo}</p>
                  </div>
                  <Button asChild variant="ghost" size="sm" className="shrink-0">
                    <Link to="/admin/mensajes">Leer</Link>
                  </Button>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </AdminLayout>
  );
}
