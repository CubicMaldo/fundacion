import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { ActionLink, Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toTelHref } from "@/lib/format";
import { programasAcademicos } from "@/data/programas";
import { getProgramaBySlug } from "@/services/api";
import { createSeoMeta, getBreadcrumbSchema, getCourseSchema } from "@/lib/seo";

export const Route = createFileRoute("/programas/$slug")({
  loader: async ({ params }) => {
    return await getProgramaBySlug(params.slug);
  },
  head: ({ loaderData, params }) => {
    const programa = loaderData ?? programasAcademicos.find((p) => p.slug === params.slug);
    if (!programa) {
      return createSeoMeta({
        title: "Programa no encontrado | FUNASF",
        description: "El programa de formación solicitado no se encuentra en el catálogo vigente.",
        canonicalPath: `/programas/${params.slug}`,
        noindex: true,
      });
    }

    const title = `${programa.nombre} | Becas hasta 90 %, FUNASF Colombia`;
    const description = `${programa.descripcion} Modalidad: ${programa.modalidades.join(" / ")}. Formación técnica en convenio con instituciones aliadas y becas solidarias de FUNASF Colombia.`;

    return createSeoMeta({
      title,
      description,
      canonicalPath: `/programas/${programa.slug}`,
      keywords: `${programa.nombre}, estudiar ${programa.nombre} Colombia, beca ${programa.nombre}, carrera técnica ${programa.nombre}, FUNASF Colombia, ${programa.categoria}`,
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Programas", path: "/programas" },
          { name: programa.nombre, path: `/programas/${programa.slug}` },
        ]),
        getCourseSchema(programa),
      ],
    });
  },
  component: DetallePrograma,
});

function isRealProgramImage(url?: string | null): url is string {
  if (!url) return false;
  const trimmed = url.trim();
  return Boolean(trimmed) && !trimmed.includes("images.unsplash.com");
}

function DetallePrograma() {
  const { slug } = Route.useParams();
  const loaderData = Route.useLoaderData();
  const { settings } = useSiteSettings();
  const programa = loaderData || programasAcademicos.find((p) => p.slug === slug);

  if (!programa) {
    return (
      <Section>
        <div className="mx-auto max-w-lg py-10 text-center">
          <h1 className="text-brand-green-deep text-3xl">Programa no encontrado</h1>
          <p className="text-muted-foreground mt-3 text-base">
            El programa solicitado no existe en el catálogo vigente o fue actualizado.
          </p>
          <Button asChild className="mt-8">
            <Link to="/programas">
              <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Volver al catálogo
            </Link>
          </Button>
        </div>
      </Section>
    );
  }

  const relacionados = programasAcademicos
    .filter((p) => p.slug !== programa.slug && p.categoriaId === programa.categoriaId)
    .slice(0, 3);

  const imagenUrl = isRealProgramImage(programa.imagenUrl) ? programa.imagenUrl : undefined;
  const telefonoPrincipal = settings.contacto.telefonoPrincipal;

  return (
    <>
      <PageHero
        breadcrumbs={[
          { label: "Inicio", to: "/" },
          { label: "Programas", to: "/programas" },
          { label: programa.nombre },
        ]}
        title={programa.nombre}
        description={programa.descripcion}
      />

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[1fr_22rem] lg:gap-16">
          <div className="space-y-12">
            {imagenUrl ? (
              <div className="aspect-[16/9] w-full overflow-hidden bg-surface">
                <img
                  src={imagenUrl}
                  alt={`Estudiantes del programa ${programa.nombre} en FUNASF`}
                  className="size-full object-cover"
                  loading="eager"
                  decoding="async"
                  width={1000}
                  height={562}
                />
              </div>
            ) : null}

            <section className="border-brand-green-deep border-t-2 pt-6">
              <h2 className="text-brand-green-deep text-2xl md:text-3xl">Objetivo formativo</h2>
              <p className="text-foreground mt-4 text-base leading-relaxed md:text-lg">
                {programa.objetivo}
              </p>
            </section>

            <section className="border-brand-green-deep border-t-2 pt-6">
              <h2 className="text-brand-green-deep text-2xl md:text-3xl">
                Perfil y campos de desempeño
              </h2>
              <p className="text-muted-foreground mt-3 text-base">
                Al culminar el plan formativo, el egresado podrá desempeñarse en:
              </p>
              <ul className="border-border mt-6 grid gap-x-8 border-t sm:grid-cols-2">
                {programa.perfilOcupacional.map((campo) => (
                  <li key={campo} className="border-border text-foreground border-b py-3.5 text-sm">
                    {campo}
                  </li>
                ))}
              </ul>
            </section>

            <section className="border-brand-green-deep border-t-2 pt-6">
              <h2 className="text-brand-green-deep text-2xl md:text-3xl">
                Requisitos de inscripción
              </h2>
              <ol className="divide-border mt-5 divide-y">
                {programa.requisitos.map((req, index) => (
                  <li key={req} className="flex items-start gap-4 py-3.5 text-base">
                    <span className="font-display text-brand-green shrink-0 text-lg tabular-nums">
                      {index + 1}.
                    </span>
                    <span className="text-foreground">{req}</span>
                  </li>
                ))}
              </ol>
            </section>

            <section className="border-brand-green bg-surface border-t-2 p-6 md:p-8">
              <h2 className="text-brand-green-deep text-xl md:text-2xl">
                Certificación y titulación oficial
              </h2>
              <p className="text-foreground mt-3 text-sm leading-relaxed md:text-base">
                La formación académica, la certificación de competencias y la expedición del título
                o diploma son otorgadas directamente por la institución educativa aliada responsable
                del programa, autorizada por las autoridades competentes.
              </p>
              <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
                FUNASF promueve el acceso mediante convocatorias de becas de hasta el 90 %,
                orientación vocacional y acompañamiento psicosocial.
              </p>
            </section>
          </div>

          <aside className="lg:sticky lg:top-28">
            <div className="border-brand-green-deep bg-surface border-t-2 p-6">
              <p className="text-brand-green text-sm font-semibold">Oportunidad de estudio</p>
              <p className="font-display text-brand-green-deep mt-1 text-3xl">Beca de hasta 90 %</p>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Sujeta a disponibilidad, requisitos y condiciones de la convocatoria vigente.
              </p>

              <dl className="border-border mt-6 border-t text-sm">
                <div className="border-border flex items-baseline justify-between gap-4 border-b py-3">
                  <dt className="text-muted-foreground">Área</dt>
                  <dd className="text-foreground text-right font-medium">{programa.categoria}</dd>
                </div>
                <div className="border-border flex items-baseline justify-between gap-4 border-b py-3">
                  <dt className="text-muted-foreground">Modalidad</dt>
                  <dd className="text-foreground text-right font-medium">
                    {programa.modalidades.join(", ")}
                  </dd>
                </div>
                <div className="border-border flex items-baseline justify-between gap-4 border-b py-3">
                  <dt className="text-muted-foreground">Sedes</dt>
                  <dd className="text-foreground text-right font-medium">Cali y Costa Atlántica</dd>
                </div>
              </dl>

              <div className="mt-6 space-y-3">
                <Button asChild size="lg" variant="gold" className="w-full">
                  <Link to="/inscripcion" search={{ programa: programa.slug }}>
                    Postularme a esta beca
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="w-full">
                  <Link to="/contacto">Solicitar orientación</Link>
                </Button>
                <a
                  href={toTelHref(telefonoPrincipal)}
                  className="text-muted-foreground hover:text-brand-green-deep flex items-center justify-center gap-2 pt-2 text-sm tabular-nums transition-colors"
                >
                  <Phone aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  <span>{telefonoPrincipal}</span>
                </a>
              </div>
            </div>
          </aside>
        </div>

        {relacionados.length > 0 ? (
          <section className="border-brand-green-deep mt-20 border-t-2 pt-10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-brand-green text-sm font-semibold">{programa.categoria}</p>
                <h2 className="text-brand-green-deep mt-1 text-2xl md:text-3xl">
                  Otros programas en esta área
                </h2>
              </div>
              <ActionLink to="/programas">Ver catálogo completo</ActionLink>
            </div>

            <ul className="mt-8 grid gap-x-10 gap-y-6 md:grid-cols-3">
              {relacionados.map((rel) => (
                <li key={rel.slug} className="border-border flex flex-col border-t pt-5">
                  <h3 className="font-display text-brand-green-deep text-xl leading-snug">
                    <Link
                      to="/programas/$slug"
                      params={{ slug: rel.slug }}
                      className="hover:underline underline-offset-4"
                    >
                      {rel.nombre}
                    </Link>
                  </h3>
                  <p className="text-muted-foreground mt-2 line-clamp-2 text-sm leading-relaxed">
                    {rel.descripcion}
                  </p>
                  <Link
                    to="/programas/$slug"
                    params={{ slug: rel.slug }}
                    className="text-brand-green-deep group mt-4 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
                  >
                    <span>Ver ficha</span>
                    <ArrowRight
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                    />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </Section>
    </>
  );
}
