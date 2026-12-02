import { createFileRoute, Link } from "@tanstack/react-router";
import { Mail, MapPin } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section, SectionHeading } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/trabaja-con-nosotros")({
  head: () =>
    createSeoMeta({
      title: "Trabaja con Nosotros | FUNASF — Vinculación y Voluntariado",
      description:
        "Oportunidades de vinculación institucional, docencia técnica y voluntariado profesional en la Fundación Internacional Amigos Sin Fronteras en Colombia y Panamá.",
      canonicalPath: "/trabaja-con-nosotros",
      keywords:
        "trabajar en FUNASF, empleo fundacion Colombia, docentes tecnicos, voluntariado profesional",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Trabaja con nosotros", path: "/trabaja-con-nosotros" },
      ]),
    }),
  component: TrabajaConNosotrosPage,
});

const PERFILES = [
  {
    titulo: "Docentes e instructores técnicos",
    area: "Área académica",
    descripcion:
      "Profesionales y técnicos con experiencia pedagógica en salud (enfermería, farmacia), administración, seguridad ocupacional o primera infancia.",
  },
  {
    titulo: "Coordinadores comunitarios",
    area: "Acción territorial",
    descripcion:
      "Líderes sociales con conocimiento de los territorios en Cali, Soledad, Santo Tomás, Ponedera o Sabanalarga para articulación comunitaria.",
  },
  {
    titulo: "Orientadores psicosociales",
    area: "Bienestar estudiantil",
    descripcion:
      "Psicólogos, trabajadores sociales o pedagogos dedicados al acompañamiento y permanencia de jóvenes y adultos en programas de becas.",
  },
  {
    titulo: "Voluntariado profesional",
    area: "Solidaridad internacional",
    descripcion:
      "Profesionales de diversas áreas (diseño, sistemas, comunicaciones, idiomas) dispuestos a donar horas de mentoría y capacitación.",
  },
] as const;

const PASOS_SELECCION = [
  "Envío de hoja de vida en formato PDF indicando el área o municipio de interés.",
  "Revisión de perfil por la coordinación de talento y banco de hojas de vida.",
  "Contacto para entrevista o vinculación en convocatorias específicas y proyectos activos.",
] as const;

function TrabajaConNosotrosPage() {
  const { settings } = useSiteSettings();
  const { org } = settings;

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Trabaja con nosotros" }]}
        title="Construye futuro con FUNASF"
        description="Buscamos personas comprometidas con la educación, la solidaridad y la transformación social en Colombia y la región."
      />

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div>
            <SectionHeading
              title="Perfiles y convocatorias permanentes"
              description="La Fundación mantiene abierto su banco de talento para proyectos formativos y de desarrollo comunitario."
            />

            <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
              {PERFILES.map((perfil) => (
                <li key={perfil.titulo} className="border-brand-green-deep border-t py-6">
                  <span className="text-brand-green text-sm font-semibold">{perfil.area}</span>
                  <h3 className="text-brand-green-deep mt-1.5 text-2xl">{perfil.titulo}</h3>
                  <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                    {perfil.descripcion}
                  </p>
                </li>
              ))}
            </ul>

            <div className="border-brand-green-deep mt-12 border-t-2 pt-8">
              <h3 className="text-brand-green-deep text-2xl md:text-3xl">
                ¿Cómo funciona el proceso de selección?
              </h3>
              <ol className="divide-border mt-5 divide-y">
                {PASOS_SELECCION.map((paso, idx) => (
                  <li key={paso} className="flex items-start gap-4 py-4 text-base">
                    <span className="font-display text-brand-green-deep shrink-0 text-xl tabular-nums">
                      {idx + 1}.
                    </span>
                    <span className="text-foreground">{paso}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>

          <aside className="lg:sticky lg:top-28">
            <div className="border-brand-green-deep bg-surface space-y-5 border-t-2 p-6 md:p-8">
              <h2 className="text-brand-green-deep text-2xl">Envía tu hoja de vida</h2>
              <p className="text-muted-foreground text-sm leading-relaxed">
                Si deseas postularte a nuestro banco de talento o sumarte como voluntario, remite tu
                hoja de vida indicando tu ciudad de residencia y especialidad.
              </p>

              <div className="border-border space-y-3 border-t pt-4 text-sm">
                <a
                  href={`mailto:${org.correo}?subject=Postulacion%20Talento%20FUNASF`}
                  className="text-foreground hover:text-brand-green-deep flex items-center gap-2.5 font-medium underline-offset-4 hover:underline"
                >
                  <Mail aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                  <span>{org.correo}</span>
                </a>
                <p className="text-muted-foreground flex items-center gap-2.5">
                  <MapPin aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                  <span>Sede Cali y Región Caribe</span>
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                <Button asChild size="lg" variant="gold" className="w-full">
                  <a href={`mailto:${org.correo}?subject=Postulacion%20Talento%20FUNASF`}>
                    Enviar hoja de vida
                  </a>
                </Button>
                <Button asChild variant="outline" size="lg" className="w-full">
                  <Link to="/contacto">Ver líneas de atención</Link>
                </Button>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
