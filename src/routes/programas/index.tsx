import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ActionLink, Section, SectionHeading } from "@/components/site/Section";
import { ProgramCatalog } from "@/components/site/ProgramCatalog";
import { Button } from "@/components/ui/button";
import { becas, formacionAcademica } from "@/data/funasf";
import { getProgramasAcademicos } from "@/services/api";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/programas/")({
  head: () =>
    createSeoMeta({
      title: "Programas Técnicos y Carreras | FUNASF Colombia",
      description:
        "Catálogo oficial de programas de formación técnica y laboral de FUNASF Colombia en convenio con instituciones aliadas: salud, administración, seguridad laboral y oficios. Becas de hasta el 90 %.",
      canonicalPath: "/programas",
      keywords:
        "programas técnicos FUNASF, FUNASF Colombia, carreras técnicas becas, auxiliar de enfermería Colombia, servicios farmacéuticos, validación bachillerato Cali Atlántico",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Programas", path: "/programas" },
      ]),
    }),
  loader: async () => {
    return await getProgramasAcademicos();
  },
  component: ProgramasIndexComponent,
});

const garantias = [
  ["Certificación", "Expedida por instituciones educativas aliadas autorizadas"],
  ["Becas solidarias", "Cobertura de hasta el 90 % según convocatoria vigente"],
  ["Modalidades", "Presencial, semipresencial y virtual según el programa"],
] as const;

function ProgramasIndexComponent() {
  const programas = Route.useLoaderData();

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Programas" }]}
        title="Programas de formación por áreas"
        description="Acercamos oportunidades de formación técnica, laboral y complementaria mediante alianzas educativas con becas de hasta el 90 %."
      >
        <Button asChild size="lg" variant="gold">
          <Link to="/inscripcion">Postularme a beca</Link>
        </Button>
        <Button asChild size="lg" variant="outline">
          <Link to="/estudia" hash="becas">
            Conocer las becas
          </Link>
        </Button>
      </PageHero>

      <section
        aria-label="Garantías académicas"
        className="bg-brand-green-deep text-primary-foreground"
      >
        <dl className="container-page grid gap-8 py-8 md:grid-cols-3">
          {garantias.map(([k, v], idx) => (
            <div
              key={k}
              className={idx > 0 ? "md:border-brand-green md:border-l md:pl-8" : undefined}
            >
              <dt className="font-semibold">{k}</dt>
              <dd className="text-foliage-mist mt-1 text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <Section>
        <div className="mb-10 max-w-3xl">
          <SectionHeading
            title="Encuentra el programa para tu proyecto de vida"
            description="Filtra por área de formación o busca por nombre para consultar el objetivo, las modalidades y los requisitos."
          />
        </div>

        <ProgramCatalog programas={programas} />
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading title={formacionAcademica.titulo} />
            <div className="text-muted-foreground mt-5 space-y-4 text-base leading-relaxed">
              {formacionAcademica.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <div className="border-brand-green-deep border-t-2 pt-6">
            <h3 className="text-brand-green-deep text-2xl">¿Cómo funciona el proceso?</h3>
            <ol className="divide-border mt-4 divide-y">
              {formacionAcademica.comoFunciona.map((item, idx) => (
                <li key={item} className="flex items-start gap-4 py-4 text-base leading-relaxed">
                  <span className="text-brand-green-deep font-display shrink-0 text-xl tabular-nums">
                    {idx + 1}.
                  </span>
                  <span className="text-foreground">{item}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </Section>

      <Section>
        <div className="border-brand-green-deep grid gap-8 border-t-2 pt-10 lg:grid-cols-2 lg:items-center lg:gap-16">
          <div>
            <p className="text-brand-green text-sm font-semibold">{becas.porcentaje}</p>
            <h2 className="text-brand-green-deep mt-2 text-3xl md:text-4xl">{becas.titulo}</h2>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              {becas.intro} {becas.aclaracion}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 lg:justify-end">
            <Button asChild size="lg" variant="gold">
              <Link to="/inscripcion">Postularme a beca</Link>
            </Button>
            <ActionLink to="/portal-estudiantil">Ir al portal estudiantil</ActionLink>
          </div>
        </div>
      </Section>
    </>
  );
}
