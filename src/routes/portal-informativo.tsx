import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHero } from "@/components/site/PageHero";
import { ActionLink, Section, SectionHeading } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { stripTrailingPeriod } from "@/lib/format";
import {
  alianzas,
  educacionSinFronteras,
  emprendimiento,
  formacionAcademica,
  programasSociales,
  voluntariado,
} from "@/data/funasf";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/portal-informativo")({
  head: () =>
    createSeoMeta({
      title: "Iniciativas y Programas Sociales | Portal Informativo FUNASF",
      description:
        "Conoce las iniciativas de FUNASF: Educación Sin Fronteras, Salud para Todos, Amigos por la Vida, Eco Amigos, Casa de Emprendimiento, voluntariado y alianzas.",
      canonicalPath: "/portal-informativo",
      keywords:
        "programas sociales FUNASF, emprendimiento solidario, voluntariado FUNASF, alianzas educativas, Eco Amigos, Salud para Todos",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Iniciativas y Programas Sociales", path: "/portal-informativo" },
      ]),
    }),
  component: PortalInformativo,
});

function PortalInformativo() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Proyectos y acción social" }]}
        title="Formación, oportunidades y acción comunitaria"
        description="Conoce las líneas de trabajo con las que FUNASF acerca la educación, la salud y el emprendimiento a las comunidades."
      />

      <Section id="talleres">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <SectionHeading
              title="Educación sin fronteras"
              description={educacionSinFronteras.intro}
            />
            <ul className="border-border mt-8 grid gap-x-8 border-t sm:grid-cols-2">
              {educacionSinFronteras.items.map((item) => (
                <li key={item} className="border-border text-foreground border-b py-3 text-sm">
                  {stripTrailingPeriod(item)}
                </li>
              ))}
            </ul>
          </div>

          <div className="aspect-[4/3] w-full overflow-hidden bg-surface">
            <img
              src="/images/sedes/duotono-cali.webp"
              alt="Presencia comunitaria y educativa de FUNASF en Cali"
              className="size-full object-cover"
              loading="lazy"
              decoding="async"
              width={900}
              height={512}
            />
          </div>
        </div>
      </Section>

      <Section id="formacion" tone="surface">
        <SectionHeading
          title={formacionAcademica.titulo}
          description={formacionAcademica.parrafos[0]}
        />
        <p className="text-muted-foreground mt-4 max-w-3xl text-base leading-relaxed md:text-lg">
          {formacionAcademica.parrafos[1]}
        </p>
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-14">
          {formacionAcademica.comoFunciona.map((c, idx) => (
            <div key={c} className="border-brand-green-deep border-t-2 pt-5">
              <span className="text-brand-green-deep text-sm font-semibold tabular-nums">
                {idx === 0 ? "Acompañamiento FUNASF" : "Titulación aliada"}
              </span>
              <p className="text-foreground mt-2 text-base leading-relaxed">{c}</p>
            </div>
          ))}
        </div>
        <div className="mt-8">
          <ActionLink to="/programas">Explorar programas académicos</ActionLink>
        </div>
      </Section>

      <Section id="emprendimiento">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.2fr] lg:gap-16">
          <div>
            <SectionHeading
              title="De la idea al proyecto sostenible"
              description={emprendimiento.intro}
            />
            <p className="font-display text-brand-green mt-6 text-xl leading-snug">
              {emprendimiento.cierre}
            </p>
          </div>

          <ul className="border-brand-green-deep grid gap-x-10 border-t-2 sm:grid-cols-2">
            {emprendimiento.items.map((item) => (
              <li
                key={item}
                className="border-border text-foreground border-b py-4 text-base font-medium"
              >
                {stripTrailingPeriod(item)}
              </li>
            ))}
          </ul>
        </div>
      </Section>

      <Section id="programas-sociales" tone="surface">
        <SectionHeading title="Nuestras líneas de acción" />
        <ul className="mt-12 grid gap-x-14 md:grid-cols-2">
          {programasSociales.map((p) => (
            <li key={p.nombre} className="border-brand-green-deep border-t py-6">
              <h3 className="text-brand-green-deep text-2xl">{p.nombre}</h3>
              <p className="text-muted-foreground mt-2 text-base leading-relaxed">
                {stripTrailingPeriod(p.texto)}
              </p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="voluntariado" tone="deep">
        <SectionHeading invert title={voluntariado.titulo} description={voluntariado.intro} />
        <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="border-brand-green border-t-2 pt-5">
            <h3 className="font-display text-brand-gold-on-dark text-2xl">Puedes aportar</h3>
            <ul className="text-foliage-mist mt-4 grid gap-x-8 gap-y-2 text-base sm:grid-cols-2">
              {voluntariado.aportes.map((a) => (
                <li key={a} className="border-brand-green/60 border-b py-2 text-sm">
                  {stripTrailingPeriod(a)}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-brand-green border-t-2 pt-5">
            <h3 className="font-display text-brand-gold-on-dark text-2xl">Áreas de voluntariado</h3>
            <ul className="text-foliage-mist mt-4 grid gap-x-8 gap-y-2 text-base sm:grid-cols-2">
              {voluntariado.areas.map((a) => (
                <li key={a} className="border-brand-green/60 border-b py-2 text-sm">
                  {a}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="mt-10 flex flex-wrap items-center justify-between gap-6 border-t border-brand-green pt-8">
          <p className="font-display text-brand-gold-on-dark max-w-xl text-2xl leading-snug">
            {voluntariado.destacado}
          </p>
          <Button asChild variant="gold" size="lg">
            <Link to="/contacto">Quiero ser voluntario</Link>
          </Button>
        </div>
      </Section>

      <Section id="alianzas">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:gap-16">
          <div>
            <SectionHeading title="Construimos juntos" description={alianzas.intro} />
            <ul className="border-border mt-8 grid gap-x-8 border-t sm:grid-cols-2">
              {alianzas.tipos.map((t) => (
                <li key={t} className="border-border text-foreground border-b py-3 text-sm">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="border-brand-green-deep bg-surface self-start border-t-2 p-8">
            <h3 className="text-brand-green-deep text-3xl">{alianzas.cta}</h3>
            <p className="text-muted-foreground mt-3 text-base leading-relaxed">
              {alianzas.ctaTexto}
            </p>
            <div className="mt-6">
              <Button asChild size="lg">
                <Link to="/contacto">Proponer una alianza</Link>
              </Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  );
}
