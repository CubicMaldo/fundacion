import { createFileRoute, useHydrated } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { HeroFacts, PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { InscripcionForm } from "@/components/site/InscripcionForm";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toWhatsAppHref } from "@/lib/format";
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
          name: "Formulario Oficial de Inscripción, FUNASF",
          url: `${SITE_URL}/inscripcion`,
          description:
            "Formulario de postulación para programas académicos y convocatorias de becas solidarias.",
        },
      ],
    }),
  component: InscripcionPage,
});

const pasos = [
  {
    titulo: "Envías este formulario",
    texto: "Recibimos tus datos e iniciamos tu registro preliminar sin ningún cobro.",
  },
  {
    titulo: "Contacto de orientación",
    texto:
      "Un asesor de la fundación te contacta por WhatsApp o llamada para validar sede y horarios.",
  },
  {
    titulo: "Formalización de matrícula",
    texto:
      "Entregas tus documentos básicos ante la institución aliada e inicias con tu beca activa.",
  },
] as const;

const requisitosBase = [
  "Documento de identidad vigente (C.C., T.I., C.E. o PPT).",
  "Certificado de 9.° grado aprobado o título de bachiller, según el programa elegido.",
  "Disposición para el aprendizaje práctico y trabajo comunitario.",
] as const;

function InscripcionPage() {
  const search = Route.useSearch();
  const programaQuery = useHydrated() ? search.programa : undefined;
  const { settings } = useSiteSettings();
  const waHref = toWhatsAppHref(settings.contacto.telefonoPrincipal);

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
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Inscripción" }]}
        title="Formulario de postulación y beca"
        description="Diligencia tus datos para verificar tu elegibilidad a las becas de hasta el 90 % con FUNASF y nuestras instituciones aliadas."
        aside={
          <HeroFacts
            facts={[
              ["Pago hoy", "Ninguno"],
              ["Beca", "Hasta el 90 %"],
              ["Programas disponibles", programasAcademicos.length],
              ["Requisitos", requisitosBase.length],
            ]}
          />
        }
      />

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="border-brand-green-deep border-t-2 pt-6 lg:col-span-7">
            <h2 className="text-brand-green-deep text-3xl">Datos del postulante</h2>
            <p className="text-muted-foreground mt-2 text-base leading-relaxed">
              No realizas ningún pago hoy. Primero validamos tu postulación y disponibilidad de cupo
              en el programa elegido.
            </p>

            <div className="mt-8">
              <InscripcionForm
                key={preselectedName ?? "sin-programa"}
                programaNombre={preselectedName}
                programaId={preselectedId}
                showHeader={false}
              />
            </div>
          </div>

          <aside className="space-y-10 lg:col-span-5">
            <div className="border-brand-green-deep bg-surface border-t-2 p-6 md:p-8">
              <h3 className="text-brand-green-deep text-2xl">¿Cómo funciona el proceso?</h3>
              <ol className="divide-border mt-5 divide-y">
                {pasos.map((paso, idx) => (
                  <li key={paso.titulo} className="flex items-start gap-4 py-4">
                    <span className="font-display text-brand-green-deep shrink-0 text-xl tabular-nums">
                      {idx + 1}.
                    </span>
                    <div>
                      <p className="text-foreground text-sm font-semibold">{paso.titulo}</p>
                      <p className="text-muted-foreground mt-1 text-sm leading-relaxed">
                        {paso.texto}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            <div className="border-border border-t pt-6">
              <h3 className="text-brand-green-deep text-2xl">Requisitos generales</h3>
              <ul className="divide-border mt-4 divide-y text-sm">
                {requisitosBase.map((req) => (
                  <li key={req} className="text-muted-foreground py-3 leading-relaxed">
                    {req}
                  </li>
                ))}
              </ul>
            </div>

            <div className="border-border border-t pt-6">
              <h3 className="text-brand-green-deep text-2xl">¿Prefieres orientación directa?</h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Si necesitas ayuda diligenciando el formulario, nuestro equipo responde por
                WhatsApp.
              </p>
              <Button asChild variant="outline" size="lg" className="mt-5 w-full">
                <a href={waHref} target="_blank" rel="noreferrer">
                  <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  Escribir por WhatsApp
                </a>
              </Button>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
