import { createFileRoute } from "@tanstack/react-router";
import { GraduationCap, HelpCircle, Phone, ShieldCheck } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { InscripcionForm } from "@/components/site/InscripcionForm";
import { whatsappLink } from "@/data/funasf";
import { programasAcademicos } from "@/data/programas";
import { createSeoMeta, getBreadcrumbSchema, SITE_URL } from "@/lib/seo";

export interface InscripcionSearchParams {
  programa?: string | undefined;
}

export const Route = createFileRoute("/inscripcion")({
  validateSearch: (search: Record<string, unknown>): InscripcionSearchParams => {
    return {
      programa: typeof search["programa"] === "string" ? (search["programa"] as string) : undefined,
    };
  },
  head: () =>
    createSeoMeta({
      title: "Formulario de Inscripción y Becas | FUNASF Colombia",
      description:
        "Postúlate a las convocatorias de becas de hasta el 90 % en formación técnica, laboral y programas sociales de FUNASF en Colombia. Diligencia tu formulario oficial.",
      canonicalPath: "/inscripcion",
      keywords:
        "formulario inscripcion FUNASF, becas FUNASF, postularse beca fundacion, estudiar con FUNASF, formacion tecnica Cali Atlantico",
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Inscripción", path: "/inscripcion" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: "Formulario Oficial de Inscripción — FUNASF",
          url: `${SITE_URL}/inscripcion`,
          description:
            "Formulario de postulación para programas académicos y convocatorias de becas solidarias.",
        },
      ],
    }),
  component: InscripcionPage,
});

function InscripcionPage() {
  const { programa: programaQuery } = Route.useSearch();

  // Si viene por query param (ej. /inscripcion?programa=auxiliar-de-enfermeria o nombre directo)
  const matchedProgram = programaQuery
    ? programasAcademicos.find(
        (p) =>
          p.slug === programaQuery ||
          p.nombre.toLowerCase().trim() === programaQuery.toLowerCase().trim(),
      )
    : undefined;

  const preselectedName = matchedProgram?.nombre || programaQuery || undefined;
  const preselectedId = matchedProgram?.slug || undefined;

  return (
    <>
      <PageHero
        badge="Convocatoria 2026"
        badgeIcon={<GraduationCap className="size-4" />}
        title="Formulario Oficial de Postulación y Beca"
        lead="Da el primer paso hacia tu formación técnica laboral. Diligencia tus datos para verificar tu elegibilidad a las becas de hasta el 90 % con FUNASF y nuestras instituciones aliadas."
      />

      <Section className="py-10 md:py-16 bg-background">
        <div className="mx-auto max-w-5xl grid gap-8 lg:grid-cols-12 items-start">
          {/* Formulario Principal */}
          <div className="lg:col-span-7 bg-card border border-border/80 rounded-xl p-6 sm:p-8 ">
            <div className="mb-6 pb-4 border-b border-border/70">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success/10 text-success text-xs font-semibold mb-2">
                <span className="size-1.5 rounded-full bg-success" />
                <span>Paso 1: Registro preliminar de aspirante</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold font-display text-foreground">
                Datos de Postulación
              </h2>
              <p className="text-xs text-muted-foreground mt-1 leading-relaxed">
                Completa tus datos de contacto para iniciar tu proceso. No realizas ningún pago hoy;
                primero evaluamos tu postulación a la beca del 90 %.
              </p>
            </div>

            <InscripcionForm
              programaNombre={preselectedName}
              programaId={preselectedId}
              showHeader={false}
            />
          </div>

          {/* Información y Beneficios Laterales */}
          <div className="lg:col-span-5 space-y-6">
            <div className="bg-brand-cream/60 border border-brand-gold/30 rounded-xl p-6">
              <div className="flex items-center gap-2 text-brand-gold-deep mb-3 font-semibold text-sm">
                <HelpCircle className="size-4" />
                <span>¿Cómo funciona el proceso de beca?</span>
              </div>
              <ul className="space-y-3.5 text-xs text-foreground/80 leading-relaxed">
                <li className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-green text-white font-bold text-xs">
                    1
                  </span>
                  <span>
                    <strong>Envías este formulario:</strong> Recibimos tus datos e iniciamos tu
                    expediente preliminar.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-green text-white font-bold text-xs">
                    2
                  </span>
                  <span>
                    <strong>Contacto de orientación:</strong> Un asesor te contacta por WhatsApp o
                    llamada para validar tu sede y horarios.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-brand-green text-white font-bold text-xs">
                    3
                  </span>
                  <span>
                    <strong>Formalización de matrícula:</strong> Entregas tus documentos básicos e
                    inicias tu formación con tu beca activa.
                  </span>
                </li>
              </ul>
            </div>

            <div className="bg-card border border-border/80 rounded-xl p-6 ">
              <div className="flex items-center gap-2 text-brand-green mb-3 font-semibold text-sm">
                <ShieldCheck className="size-4" />
                <span>Requisitos de ingreso según el programa</span>
              </div>
              <p className="text-xs text-muted-foreground mb-3 leading-relaxed">
                De acuerdo con los requisitos oficiales de cada programa en convenio:
              </p>
              <ul className="space-y-2 text-xs text-foreground/75 list-disc list-inside">
                <li>Documento de identidad vigente (C.C., T.I., C.E. o PPT).</li>
                <li>
                  Certificado de 9.° grado aprobado o título de bachiller (según el programa
                  elegido).
                </li>
                <li>Disposición para el aprendizaje práctico y trabajo comunitario.</li>
              </ul>
            </div>

            <div className="bg-card border border-border/80 rounded-xl p-6 ">
              <div className="flex items-center gap-2 text-brand-green mb-2 font-semibold text-sm">
                <Phone className="size-4" />
                <span>¿Prefieres atención telefónica?</span>
              </div>
              <p className="text-xs text-muted-foreground mb-4">
                Comunícate directamente con nuestro equipo de admisiones si requieres asistencia con
                el formulario.
              </p>
              <a
                href={whatsappLink}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-2 w-full rounded-xl bg-success hover:bg-success-deep text-white font-semibold py-2.5 text-xs transition-colors "
              >
                Chatear con Orientador de Admisiones
              </a>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
