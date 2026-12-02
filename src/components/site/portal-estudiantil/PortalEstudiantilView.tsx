import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowRight,
  ExternalLink,
  Loader2,
  Mail,
  MessageCircle,
} from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section, SectionHeading } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSiteSettings } from "@/lib/site-settings-context";
import { useAuth } from "@/lib/auth-context";
import { getMisMatriculasYNotas } from "@/services/academico";
import { useStudentSubdomain } from "@/hooks/useStudentSubdomain";
import { ExpedienteEstudiante } from "@/components/site/portal-estudiantil/ExpedienteEstudiante";
import { PlataformasEstudio } from "@/components/site/portal-estudiantil/PlataformasEstudio";
import { TramitesEstudianteDialog } from "@/components/site/portal-estudiantil/TramitesEstudianteDialog";

const TRAMITES = [
  {
    tipo: "Constancia de Estudio",
    titulo: "Constancia de estudio",
    texto:
      "Documento oficial que certifica tu condición de estudiante activo para cajas de compensación, subsidios o empleadores.",
    accion: "Solicitar constancia",
  },
  {
    tipo: "Renovación de Beca",
    titulo: "Renovación de beca",
    texto:
      "Postulación para mantener tu beneficio institucional de hasta el 90 % en el siguiente periodo académico.",
    accion: "Renovar beca",
  },
  {
    tipo: "Certificado de Notas",
    titulo: "Certificado de notas",
    texto:
      "Sábana valorativa con el consolidado de asignaturas aprobadas, créditos y ponderados acumulados.",
    accion: "Solicitar certificado",
  },
  {
    tipo: "Peticiones y Consultas",
    titulo: "Peticiones y asesoría",
    texto:
      "Comunícate con la coordinación pedagógica ante dudas con tus horarios, docentes o procesos formativos.",
    accion: "Radicar consulta",
  },
] as const;

const FASES = [
  {
    titulo: "Matrícula e inducción",
    detalle: "Según convocatoria vigente",
    nota: "Orientación e ingreso al campus",
  },
  {
    titulo: "Cortes evaluativos",
    detalle: "Evaluación por competencias",
    nota: "Según malla definida por el docente",
  },
  {
    titulo: "Componente práctico",
    detalle: "Talleres y prácticas",
    nota: "En articulación con el instituto aliado",
  },
  {
    titulo: "Cierre de periodo",
    detalle: "Consolidación de actas",
    nota: "Publicación de nota definitiva",
  },
];

export function PortalEstudiantilView() {
  const { settings } = useSiteSettings();
  const { user } = useAuth();
  const contacto = settings.contacto;

  const { isStudentSub: onSubdomain, studentPortalUrl: subdomainUrl } = useStudentSubdomain();

  const userId = user?.id;
  const expediente = useQuery({
    queryKey: ["matriculas", userId],
    queryFn: async () => {
      if (!userId) return [];
      const res = await getMisMatriculasYNotas(userId);
      if (!res.ok) throw new Error(res.error || "El sistema académico no está disponible.");
      return res.data || [];
    },
    enabled: Boolean(userId),
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const matriculas = expediente.data ?? [];
  const cargandoNotas = expediente.isFetching;
  const errorAcademico = expediente.error?.message ?? null;
  const cargarExpediente = () => {
    void expediente.refetch();
  };

  return (
    <>
      {!onSubdomain && (
        <div className="bg-surface border-border border-b py-2.5 text-sm">
          <p className="container-page flex flex-wrap items-center gap-x-2 gap-y-1">
            <span className="text-muted-foreground">El portal tiene su propia dirección:</span>
            <a
              href={subdomainUrl}
              className="text-brand-green-deep inline-flex items-center gap-1 font-semibold underline underline-offset-4"
            >
              estudiantes.funasf.org
              <ExternalLink aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
            </a>
          </p>
        </div>
      )}

      <PageHero
        title="Portal estudiantil"
        lead="Consulta tus notas, ingresa a las aulas virtuales, solicita constancias y revisa las etapas de tu periodo académico."
      />

      <Section id="expediente">
        {user ? (
          <>
            <SectionHeading
              title="Tu expediente académico"
              description="Tus asignaturas activas, calificaciones parciales y el estado de tus entregas prácticas."
            />
            <div className="mt-10">
              {cargandoNotas ? (
                <div
                  role="status"
                  className="border-border text-muted-foreground flex items-center gap-3 border-y py-10 text-sm"
                >
                  <Loader2 aria-hidden="true" className="text-brand-green size-5 animate-spin" />
                  Consultando tu expediente y las valoraciones de tus docentes…
                </div>
              ) : errorAcademico ? (
                <Alert variant="destructive">
                  <AlertTriangle className="size-4" />
                  <AlertTitle>No pudimos cargar tus calificaciones</AlertTitle>
                  <AlertDescription>{errorAcademico}</AlertDescription>
                </Alert>
              ) : (
                <ExpedienteEstudiante matriculas={matriculas} onRefresh={cargarExpediente} />
              )}
            </div>
          </>
        ) : (
          <div className="max-w-2xl">
            <SectionHeading
              title="Ingresa a tu expediente"
              description="Inicia sesión con tu correo registrado para consultar tus calificaciones, la retroalimentación de tus docentes y el estado de tus módulos."
            />
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Button asChild size="lg">
                <Link
                  to="/admin/login"
                  search={{ portal: "estudiante", redirect: "/portal-estudiantil" }}
                >
                  Ingresar con mi cuenta
                  <ArrowRight aria-hidden="true" strokeWidth={1.5} />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg">
                <Link to="/inscripcion">Aún no estoy matriculado</Link>
              </Button>
            </div>
          </div>
        )}
      </Section>

      <Section id="plataformas" tone="surface">
        <SectionHeading
          title="Aulas virtuales"
          description="Las plataformas donde se desarrollan tus clases sincrónicas y asincrónicas."
        />
        <div className="mt-10">
          <PlataformasEstudio />
        </div>
      </Section>

      <Section id="tramites">
        <SectionHeading
          title="Trámites y certificados"
          description="Radica tus solicitudes institucionales directamente, sin filas ni intermediarios."
        />
        <ul className="border-brand-green-deep mt-10 border-b">
          {TRAMITES.map((t) => (
            <li
              key={t.tipo}
              className="border-brand-green-deep grid gap-4 border-t py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-10"
            >
              <div>
                <h3 className="text-brand-green-deep text-xl">{t.titulo}</h3>
                <p className="text-muted-foreground mt-1 max-w-2xl">{t.texto}</p>
              </div>
              <TramitesEstudianteDialog
                tipoInicial={t.tipo}
                trigger={
                  <Button variant="outline" className="justify-self-start md:justify-self-end">
                    {t.accion}
                  </Button>
                }
              />
            </li>
          ))}
        </ul>
      </Section>

      <Section id="calendario" tone="surface">
        <SectionHeading
          title="Etapas del ciclo académico"
          description="El seguimiento se desarrolla según la programación de cada programa técnico laboral y la institución educativa aliada."
        />
        <ol className="relative mt-12 grid gap-8 lg:grid-cols-4 lg:gap-10">
          <span
            aria-hidden="true"
            className="bg-brand-green-deep absolute top-0 bottom-0 left-[5px] w-px lg:top-[5px] lg:right-0 lg:bottom-auto lg:left-0 lg:h-px lg:w-auto"
          />
          {FASES.map((f, i) => (
            <li key={f.titulo} className="relative pl-8 lg:pt-8 lg:pl-0">
              <span
                aria-hidden="true"
                className="bg-brand-green-deep absolute top-1.5 left-0 size-[11px] rounded-full lg:top-0"
              />
              <p className="text-muted-foreground text-sm tabular-nums">Etapa {i + 1}</p>
              <h3 className="text-brand-green-deep mt-1 text-xl">{f.titulo}</h3>
              <p className="mt-2">{f.detalle}</p>
              <p className="text-muted-foreground mt-1 text-sm">{f.nota}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Section id="soporte">
        <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end md:gap-16">
          <SectionHeading
            title="¿Necesitas ayuda con el portal?"
            description="El equipo de coordinación y orientación estudiantil te acompaña por nuestros canales oficiales."
          />
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <a
                href={`https://wa.me/${contacto.whatsappLlamadas || "573135779384"}?text=Hola%20FUNASF,%20necesito%20asistencia%20con%20mi%20portal%20estudiantil`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" strokeWidth={1.5} />
                Escribir por WhatsApp
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={`mailto:${contacto.correo || "info@funasf.org"}`}>
                <Mail aria-hidden="true" strokeWidth={1.5} />
                Escribir a coordinación
              </a>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}
