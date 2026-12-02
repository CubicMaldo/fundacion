import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { ActionLink, Section, SectionHeading } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { educacionSinFronteras, faq, formacionAcademica, modeloAlianzas } from "@/data/funasf";
import { getCategorizedPrograms, getProgramasAcademicos, getSiteSettings } from "@/services/api";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createSeoMeta, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo";

export const Route = createFileRoute("/estudia")({
  head: () =>
    createSeoMeta({
      title: "Estudia con FUNASF Colombia | Becas de hasta 90 %",
      description:
        "Accede a programas de formación técnica y laboral en alianza: salud, administración, seguridad en el trabajo y validación de bachillerato. Convocatorias de becas de hasta el 90 % en Colombia.",
      canonicalPath: "/estudia",
      keywords:
        "estudiar con FUNASF, becas FUNASF Colombia, becas 90 por ciento, programas tecnicos Cali Atlantico, capacitacion laboral, validacion bachillerato",
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Estudia con FUNASF", path: "/estudia" },
        ]),
        getFaqSchema(),
      ],
    }),
  loader: async () => {
    const [programas, settings] = await Promise.all([getProgramasAcademicos(), getSiteSettings()]);
    return {
      programas,
      categoriasProgramas: getCategorizedPrograms(programas),
      becas: settings.becas,
    };
  },
  component: Estudia,
});

function Estudia() {
  const loaderData = Route.useLoaderData();
  const { settings } = useSiteSettings();
  const becas = settings?.becas || loaderData.becas;
  const { programas, categoriasProgramas } = loaderData;

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Programas y becas" }]}
        title="Formación que abre oportunidades"
        description={formacionAcademica.parrafos[0]}
      >
        <Button asChild variant="gold" size="lg">
          <Link to="/inscripcion">Postularme a beca</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/programas">Explorar catálogo</Link>
        </Button>
      </PageHero>

      <Section id="programas">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.3fr] lg:gap-16">
          <div>
            <SectionHeading
              title="Oferta de formación por áreas"
              description={formacionAcademica.parrafos[1]}
            />
            <div className="mt-6">
              <ActionLink to="/programas">Ver catálogo con filtros</ActionLink>
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            className="border-brand-green-deep w-full border-t-2"
          >
            {categoriasProgramas.map((cat, i) => (
              <AccordionItem key={cat.id} value={`cat-${i}`} className="border-border">
                <AccordionTrigger className="font-display text-brand-green-deep hover:text-brand-green py-5 text-left text-2xl font-medium hover:no-underline">
                  <span>{cat.categoria}</span>
                </AccordionTrigger>
                <AccordionContent className="pb-5">
                  <ul className="divide-border divide-y">
                    {cat.programas.map((p: string) => {
                      const matchProg = programas.find(
                        (pa) =>
                          pa.nombre.toLowerCase() === p.toLowerCase() ||
                          p.toLowerCase().includes(pa.nombre.toLowerCase()) ||
                          (p.toLowerCase().includes("bachillerato") &&
                            pa.slug === "validacion-del-bachillerato"),
                      );

                      return (
                        <li key={p} className="py-3">
                          {matchProg ? (
                            <Link
                              to="/programas/$slug"
                              params={{ slug: matchProg.slug }}
                              className="text-foreground hover:text-brand-green-deep group flex items-center justify-between gap-4 text-base font-medium transition-colors"
                            >
                              <span>{matchProg.nombre}</span>
                              <ArrowRight
                                aria-hidden="true"
                                strokeWidth={1.5}
                                className="text-brand-green-deep size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
                              />
                            </Link>
                          ) : (
                            <span className="text-foreground text-base font-medium">{p}</span>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>

      <Section id="matriculas" tone="surface">
        <SectionHeading
          title="Oportunidades de formación para la comunidad"
          description={educacionSinFronteras.intro}
        />
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="border-brand-green-deep border-t-2 pt-6">
            <h3 className="text-brand-green-deep text-2xl">Cómo se cursa</h3>
            <ul className="text-foreground mt-4 grid gap-x-8 gap-y-2.5 text-base sm:grid-cols-2">
              {educacionSinFronteras.items.map((item) => (
                <li key={item} className="border-border border-b py-2 text-sm">
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-brand-green border-t-2 pt-6">
            <h3 className="text-brand-green-deep text-2xl">Formación y certificación</h3>
            <p className="text-foreground mt-4 text-base leading-relaxed">
              {formacionAcademica.comoFunciona[0]}
            </p>
            <p className="text-muted-foreground mt-4 text-base leading-relaxed">
              {formacionAcademica.comoFunciona[1]}
            </p>
            <p className="font-display text-brand-green-deep mt-6 text-xl">
              {modeloAlianzas.responsabilidades.destacado}
            </p>
          </div>
        </div>
      </Section>

      <Section id="becas" tone="deep">
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div>
            <SectionHeading invert title={becas.titulo} description={becas.intro} />
            <p className="text-foliage-mist mt-5 text-base leading-relaxed">{becas.proposito}</p>
            <p className="font-display text-brand-gold-on-dark mt-8 text-3xl">{becas.porcentaje}</p>
            <p className="text-foliage-mist mt-2 text-sm">{becas.aclaracion}</p>
          </div>

          <div className="border-brand-green border-t-2 pt-6">
            <h3 className="font-display text-primary-foreground text-2xl">
              Beneficios del programa de apoyo
            </h3>
            <ul className="divide-brand-green mt-6 divide-y">
              {becas.beneficios.map((b) => (
                <li key={b} className="text-foliage-mist py-3 text-base">
                  {b}
                </li>
              ))}
            </ul>
            <div className="mt-8">
              <Button asChild variant="gold" size="lg">
                <Link to="/inscripcion">Postularme a beca</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section id="modelo">
        <SectionHeading title="Cómo funciona nuestra labor" description={modeloAlianzas.intro} />
        <ul className="mt-12 grid gap-x-14 md:grid-cols-2 lg:grid-cols-3">
          {modeloAlianzas.objetivos.map((obj) => (
            <li key={obj} className="border-brand-green-deep border-t py-5">
              <p className="text-foreground text-base leading-snug font-medium">{obj}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="faq" tone="surface">
        <div className="grid gap-10 lg:grid-cols-[0.85fr_1.35fr] lg:gap-16">
          <div>
            <SectionHeading
              title="Preguntas frecuentes sobre becas y estudio"
              description="Respuestas claras sobre cobertura, titulación y modalidades vigentes."
            />
            <div className="mt-6">
              <ActionLink to="/contacto">¿Tienes otra duda? Escríbenos</ActionLink>
            </div>
          </div>

          <Accordion
            type="single"
            collapsible
            className="border-brand-green-deep w-full border-t-2"
          >
            {faq.map((item, i) => (
              <AccordionItem key={item.pregunta} value={`faq-${i}`} className="border-input">
                <AccordionTrigger className="text-foreground hover:text-brand-green-deep py-5 text-left text-base font-semibold hover:no-underline md:text-lg">
                  {item.pregunta}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-5 text-base leading-relaxed">
                  {item.respuesta}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </Section>
    </>
  );
}
