import { createFileRoute } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import { PageHero } from "@/components/site/PageHero";
import { Section, SectionHeading } from "@/components/site/Section";
import { MediaPlaceholder } from "@/components/site/MediaPlaceholder";
import { stripTrailingPeriod } from "@/lib/format";
import {
  alcance,
  mision,
  proposito,
  quienesSomos,
  resenaHistorica,
  sedes,
  transparencia,
  valores,
  vision,
} from "@/data/funasf";
import { createSeoMeta, getBreadcrumbSchema, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/quienes-somos")({
  head: () =>
    createSeoMeta({
      title: "Quiénes Somos | FUNASF Colombia — Fundación Internacional Amigos Sin Fronteras",
      description:
        "Reseña histórica de FUNASF nacida en Panamá y desarrollada en Colombia: misión, visión, sede en Cali, labor comunitaria y proyección en el departamento del Atlántico y Valledupar.",
      canonicalPath: "/quienes-somos",
      keywords:
        "Quiénes somos FUNASF, FUNASF Colombia, historia FUNASF Panamá Colombia, misión visión FUNASF, sede FUNASF Cali, presencia Atlántico Soledad",
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Quiénes somos", path: "/quienes-somos" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "Quiénes somos, FUNASF",
          url: `${SITE_URL}/quienes-somos`,
          description:
            "Misión, visión, valores y reseña histórica de la Fundación Internacional Amigos Sin Fronteras.",
        },
      ],
    }),
  component: QuienesSomos,
});

function Dato({ etiqueta, valor }: { etiqueta: string; valor?: string | undefined }) {
  if (!valor) return null;
  return (
    <div className="border-border flex flex-col gap-0.5 border-t py-2.5 text-sm">
      <dt className="text-muted-foreground text-sm font-medium">{etiqueta}</dt>
      <dd className="text-foreground font-medium tabular-nums">{valor}</dd>
    </div>
  );
}

function QuienesSomos() {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Quiénes somos" }]}
        title="Somos los pies, las manos y la voz de los más necesitados"
        description={quienesSomos.intro}
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div className="space-y-5 text-base leading-relaxed md:text-lg">
            {quienesSomos.parrafos.map((p) => (
              <p key={p} className="text-foreground">
                {p}
              </p>
            ))}
            <h2 className="text-brand-green-deep pt-4 text-2xl md:text-3xl">Nuestro compromiso</h2>
            <p className="text-muted-foreground">{quienesSomos.compromiso}</p>
            <p className="border-brand-green text-brand-green-deep mt-6 border-l-2 pl-5 font-display text-xl leading-snug md:text-2xl">
              {quienesSomos.destacado}
            </p>
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-surface">
            <img
              src="/images/sedes/sede-cali.jpg"
              alt="Compromiso social y formación en la sede de FUNASF en Cali, Colombia"
              className="size-full object-cover"
              loading="lazy"
              decoding="async"
              width={800}
              height={600}
            />
          </div>
        </div>
      </Section>

      <Section id="mision" tone="surface">
        <div className="grid gap-14 lg:grid-cols-2 lg:gap-20">
          <div className="border-brand-green-deep border-t-2 pt-6">
            <SectionHeading title="Nuestra razón de ser" />
            <div className="text-foreground mt-6 space-y-4 text-base leading-relaxed md:text-lg">
              {mision.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
          </div>

          <div id="vision" className="border-brand-green-deep scroll-mt-28 border-t-2 pt-6">
            <SectionHeading title="Hacia dónde vamos" />
            <div className="text-foreground mt-6 space-y-4 text-base leading-relaxed md:text-lg">
              {vision.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <h3 className="text-brand-green-deep mt-8 text-xl">Metas de crecimiento</h3>
            <ul className="border-border text-muted-foreground mt-4 grid gap-x-8 gap-y-2 border-t pt-4 text-sm sm:grid-cols-2">
              {vision.futuro.map((f) => (
                <li key={f} className="py-1">
                  {stripTrailingPeriod(f)}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      <Section id="resena-historica">
        <div className="grid gap-12 lg:grid-cols-2 lg:items-start lg:gap-16">
          <div>
            <SectionHeading title={resenaHistorica.titulo} />
            <div className="text-muted-foreground mt-8 space-y-4 text-base leading-relaxed md:text-lg">
              {resenaHistorica.parrafos.map((p) => (
                <p key={p}>{p}</p>
              ))}
            </div>
            <div className="mt-8 space-y-4">
              {resenaHistorica.destacados.map((d) => (
                <p
                  key={d}
                  className="border-brand-green text-brand-green-deep border-l-2 pl-5 font-display text-xl leading-snug"
                >
                  {d}
                </p>
              ))}
            </div>
          </div>
          <div className="aspect-[4/3] w-full overflow-hidden bg-surface lg:aspect-[4/5]">
            <img
              src="/images/sedes/sede-panama.jpg"
              alt="Ciudad de Panamá, origen internacional de FUNASF"
              className="size-full object-cover"
              loading="lazy"
              decoding="async"
              width={800}
              height={1000}
            />
          </div>
        </div>
      </Section>

      <Section id="proposito" tone="surface">
        <SectionHeading title={proposito.titulo} description={proposito.intro} />
        <ul className="mt-12 grid gap-x-14 md:grid-cols-2">
          {proposito.ejes.map((e, i) => (
            <li
              key={e.nombre}
              className={cn(
                "border-brand-green-deep border-t py-6",
                proposito.ejes.length % 2 === 1 && i === 0 && "md:col-span-2",
              )}
            >
              <h3 className="text-brand-green-deep text-2xl">{e.nombre}</h3>
              <p className="text-muted-foreground mt-2 text-base leading-relaxed">{e.texto}</p>
            </li>
          ))}
        </ul>
      </Section>

      <Section id="valores">
        <SectionHeading title="Principios que guían nuestro trabajo" />
        <dl className="mt-12 grid gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
          {valores.map((v, i) => (
            <div
              key={v.nombre}
              className={cn(
                "border-border border-t py-5",
                valores.length % 2 === 1 && i === 0 && "sm:col-span-2",
              )}
            >
              <dt className="font-display text-brand-green-deep text-2xl">{v.nombre}</dt>
              <dd className="text-muted-foreground mt-1.5 text-base leading-relaxed">{v.texto}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section id="alcance" tone="surface">
        <SectionHeading title="Dónde estamos" description={alcance.intro} />
        <div className="mt-10 grid gap-10 md:grid-cols-2 md:gap-16">
          <div className="border-brand-green-deep border-t-2 pt-5">
            <h3 className="text-brand-green-deep text-2xl">Presencia actual</h3>
            <ul className="text-foreground mt-4 space-y-2 text-base">
              {alcance.presencia.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
          <div className="border-brand-green border-t-2 pt-5">
            <h3 className="text-brand-green-deep text-2xl">Proyección</h3>
            <ul className="text-foreground mt-4 space-y-2 text-base">
              {alcance.proyeccion.map((m) => (
                <li key={m}>{m}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="font-display text-brand-green-deep mt-10 text-2xl">{alcance.destacado}</p>
      </Section>

      <Section id="sedes">
        <SectionHeading title="Nuestros territorios" />
        <div className="mt-12 grid gap-10 lg:grid-cols-3">
          {sedes.map((s) => (
            <article key={s.ciudad} className="flex flex-col">
              <div className="aspect-[4/3] w-full overflow-hidden bg-surface">
                {"imagenUrl" in s && s.imagenUrl ? (
                  <img
                    src={s.imagenUrl as string}
                    alt={`Sede ${s.ciudad}, ${s.pais}`}
                    className="size-full object-cover"
                    loading="lazy"
                    decoding="async"
                    width={800}
                    height={600}
                  />
                ) : (
                  <MediaPlaceholder label={s.imagenPendiente} />
                )}
              </div>
              <h3 className="text-brand-green-deep mt-5 text-2xl">
                {s.ciudad}, {s.pais}
              </h3>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">{s.descripcion}</p>
              <dl className="mt-5">
                <Dato etiqueta="Ubicación" valor={s.direccion} />
                <Dato etiqueta="Línea de contacto" valor={s.telefono} />
                <Dato etiqueta="Horario" valor={s.horario} />
                {"modalidad" in s && s.modalidad ? (
                  <Dato etiqueta="Modalidad" valor={s.modalidad as string} />
                ) : null}
              </dl>
            </article>
          ))}
        </div>
        <p className="text-muted-foreground mt-10 text-sm">
          Para concertar citas institucionales o recibir asesoría presencial en sede, comunícate a
          nuestras líneas telefónicas oficiales.
        </p>
      </Section>

      <Section tone="deep">
        <SectionHeading invert title="Nuestro compromiso institucional" />
        <dl className="mt-12 grid gap-x-12 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
          {transparencia.map((t) => (
            <div key={t.nombre} className="border-brand-green border-t pt-5">
              <dt className="font-display text-brand-gold-on-dark text-2xl">{t.nombre}</dt>
              <dd className="text-foliage-mist mt-2 text-sm leading-relaxed">{t.texto}</dd>
            </div>
          ))}
        </dl>
      </Section>
    </>
  );
}
