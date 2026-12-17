import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ActionLink, Section } from "@/components/site/Section";
import { useSiteSettings } from "@/lib/site-settings-context";
import {
  formatDateEs,
  parseArticleBlocks,
  stripTrailingPeriod,
  toTelHref,
  toWhatsAppHref,
  type ArticleBlock,
} from "@/lib/format";
import { Carrusel } from "@/components/site/Carrusel";
import {
  alcance,
  alianzas,
  modeloAlianzas,
  proposito,
  quienesSomos,
  resenaHistorica,
  valores,
  voluntariado,
} from "@/data/funasf";
import type { Beca, CategoriaProgramas, FAQ, Organization, ProgramaSocial } from "@/models/schema";
import type { ArticuloBlog } from "@/services/api";
import { seleccionarActualidad } from "@/lib/actualidad";
import { cn } from "@/lib/utils";

export function Hero({ totalProgramas }: { totalProgramas: number }) {
  const puertas = [
    {
      titulo: "Quiero estudiar con beca",
      detalle: `${totalProgramas} programas técnicos, becas de hasta el 90\u00a0%`,
      hash: "pedir-beca",
    },
    {
      titulo: "Quiero donar o aliarme",
      detalle: "Donaciones, empresas y voluntariado",
      hash: "ayudar",
    },
  ];

  return (
    <section aria-labelledby="hero-titulo" className="bg-background">
      <div className="grid lg:min-h-[min(36rem,calc(100dvh-14rem))] lg:grid-cols-[1fr_minmax(0,44%)]">
        <div className="flex flex-col justify-center px-5 pt-8 pb-8 lg:py-16 lg:pr-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <h1
            id="hero-titulo"
            className="text-brand-green-deep text-[clamp(2.5rem,1.5rem+3vw,4.25rem)] leading-[1.08]"
          >
            Porque la educación{" "}
            <span className="lg:block">
              no tiene{" "}
              <span className="relative inline-block">
                fronteras
                <svg
                  aria-hidden="true"
                  viewBox="0 0 320 16"
                  className="hero-frontera pointer-events-none absolute top-[58%] -left-[4%] w-[108%] -translate-y-1/2 overflow-visible"
                >
                  <path d="M3 9C42 4 74 13 112 8S184 3 222 9 292 13 317 6" />
                </svg>
              </span>
            </span>
          </h1>
          <p className="text-foreground mt-4 max-w-xl text-base leading-relaxed md:mt-6 md:text-xl">
            Becas, formación técnica, salud y emprendimiento para quienes hoy no tienen
            oportunidades.
            <span className="hidden sm:inline">
              {" "}
              Una fundación nacida en Panamá que trabaja en Colombia y Estados Unidos.
            </span>
          </p>
        </div>
        <img
          src="/images/sedes/grados.webp"
          srcSet="/images/sedes/grados-800.webp 800w, /images/sedes/grados.webp 1600w"
          sizes="(min-width: 1024px) 44vw, 100vw"
          alt="Graduandas de FUNASF con sus diplomas junto a la pancarta de la fundación"
          width={1600}
          height={1069}
          fetchPriority="high"
          className="h-60 w-full object-cover object-[60%_50%] sm:h-96 lg:h-full"
        />
      </div>

      <nav aria-label="¿Qué quieres hacer?" className="hero-umbrales relative">
        {puertas.map((p) => (
          <a
            key={p.hash}
            href={`#${p.hash}`}
            className="hero-umbral group hover:bg-surface relative block transition-colors duration-150"
          >
            <span className="container-page flex items-center gap-6 py-4 md:py-5">
              <span className="flex-1 md:grid md:grid-cols-2 md:items-baseline md:gap-6">
                <span className="font-display text-brand-green-deep block text-xl md:text-3xl">
                  {p.titulo}
                </span>
                <span className="text-muted-foreground mt-1 block text-sm md:mt-0 md:text-base">
                  {p.detalle}
                </span>
              </span>
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="text-brand-green-deep size-6 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
              />
            </span>
          </a>
        ))}
      </nav>
    </section>
  );
}

export function Hechos({
  totalProgramas,
  lineas,
}: {
  totalProgramas: number;
  lineas: ProgramaSocial[];
}) {
  const hechos = [
    ["Presencia", "Panamá, Colombia y Estados Unidos"],
    ["Formación", `${totalProgramas} programas técnicos laborales`],
    ["Becas", "De hasta el 90 % de la matrícula"],
    ["Proyectos", `${lineas.length} líneas de acción social`],
  ];

  return (
    <section
      aria-label="La fundación en datos"
      className="bg-brand-green-deep text-primary-foreground"
    >
      <dl className="container-page grid grid-cols-2 gap-y-8 py-10 lg:grid-cols-4 lg:py-8">
        {hechos.map(([k, v], i) => (
          <div key={k} className={cn("pr-6", i > 0 && "lg:border-brand-green lg:border-l lg:pl-6")}>
            <dt className="font-semibold">{k}</dt>
            <dd className="text-foliage-mist mt-1 text-sm tabular-nums md:text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function PorQueExistimos({ org }: { org: Organization }) {
  const base = valores.filter((v) => v.nombre !== "Amor" && v.nombre !== "Esperanza");
  const vivos = valores.filter((v) => v.nombre === "Amor" || v.nombre === "Esperanza");

  return (
    <>
      <Section id="por-que-existimos" tone="surface">
        <figure className="max-w-5xl">
          <blockquote className="font-display text-brand-green-deep relative text-[clamp(2rem,1.25rem+2.5vw,3rem)] leading-[1.2]">
            <span
              aria-hidden="true"
              className="text-brand-green-deep md:absolute md:top-0 md:-left-[0.45em]"
            >
              “
            </span>
            {stripTrailingPeriod(org.frases[0] ?? "")}.”
          </blockquote>
          <figcaption className="text-muted-foreground mt-8 flex items-center gap-3 text-sm md:text-base">
            <span aria-hidden="true" className="bg-brand-green h-0.5 w-6" />
            Fundación Internacional Amigos Sin Fronteras
          </figcaption>
        </figure>

        <div className="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-2 lg:gap-14">
          <p className="text-xl leading-relaxed">{quienesSomos.parrafos[0]}</p>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {quienesSomos.parrafos[1]}
          </p>
        </div>

        <div className="border-brand-green mt-16 border-t pt-8 lg:mt-20">
          <ul className="text-brand-green-deep flex flex-wrap gap-x-6 gap-y-2 text-base font-semibold">
            {base.map((v) => (
              <li key={v.nombre}>{v.nombre}</li>
            ))}
          </ul>
          <dl className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {vivos.map((v) => (
              <div key={v.nombre}>
                <dt className="font-display text-brand-green-deep text-3xl leading-[1.15]">
                  {v.nombre}
                </dt>
                <dd className="mt-2 text-lg leading-relaxed md:text-xl">
                  {stripTrailingPeriod(v.texto)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>

      <Section id="historia">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="text-brand-green-deep text-3xl leading-[1.12] md:text-4xl">
              {resenaHistorica.titulo}
            </h2>
            <div className="mt-6">
              <ActionLink to="/quienes-somos" hash="resena-historica">
                Conoce nuestra historia
              </ActionLink>
            </div>
          </div>
          <div className="space-y-4 text-lg leading-relaxed">
            {[
              resenaHistorica.parrafos[0],
              resenaHistorica.parrafos[1],
              resenaHistorica.parrafos.at(-1),
            ].map((p) => (
              <p key={p}>{p}</p>
            ))}
          </div>
        </div>
      </Section>
    </>
  );
}

export function Proyectos({ lineas }: { lineas: ProgramaSocial[] }) {
  return (
    <Section id="lineas" tone="surface">
      <h2 className="text-brand-green-deep text-4xl leading-[1.12] md:text-5xl">
        {proposito.titulo}
      </h2>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed">{proposito.intro}</p>
      <ul className="mt-12 grid gap-x-16 md:grid-cols-2">
        {lineas.map((l) => (
          <li key={l.nombre} className="border-brand-green-deep border-t py-5">
            <h3 className="text-2xl">{l.nombre}</h3>
            <p className="text-muted-foreground mt-1">{stripTrailingPeriod(l.texto)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <ActionLink to="/portal-informativo" hash="programas-sociales">
          Ver los proyectos
        </ActionLink>
      </div>
    </Section>
  );
}

const ruta = [
  { nombre: "Panamá", detalle: "Donde nació la fundación" },
  {
    nombre: "Colombia",
    detalle: "Sede principal en Cali, con presencia en el Atlántico y el Cesar",
    principal: true,
  },
  { nombre: "Estados Unidos", detalle: "Presencia de la fundación" },
  { nombre: "España", detalle: "En proyección", proyeccion: true },
];

export function CercaDeCasa() {
  return (
    <section id="donde-trabajamos" className="scroll-mt-28 overflow-hidden py-16 md:py-24">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-4 lg:gap-10">
          <img
            src="/images/sedes/panama.webp"
            alt="Ciudad de Panamá, donde nació la fundación"
            width={1400}
            height={1050}
            loading="lazy"
            className="hidden aspect-[7/5] w-full object-cover lg:block"
          />
          <img
            src="/images/sedes/cali.webp"
            alt="Iglesia de La Ermita en Cali, sede principal"
            width={1280}
            height={728}
            loading="lazy"
            className="hidden aspect-[7/5] w-full object-cover lg:block"
          />
          <div className="lg:col-span-2">
            <h2 className="text-brand-green-deep text-4xl leading-[1.12] md:text-5xl">
              {stripTrailingPeriod(alcance.destacado)}
            </h2>
            <p className="text-muted-foreground mt-5 text-lg leading-relaxed">
              Nacimos en Panamá con una visión internacional y desarrollamos nuestra misión en
              Colombia.
            </p>
          </div>
        </div>

        <ol className="relative mt-12 grid gap-8 lg:mt-14 lg:grid-cols-4 lg:gap-10">
          <span
            aria-hidden="true"
            className="bg-brand-green-deep absolute top-0 bottom-0 left-[9px] w-0.5 lg:top-[9px] lg:right-auto lg:bottom-auto lg:left-[-50vw] lg:h-0.5 lg:w-[calc(50vw+50%+1.875rem)]"
          />
          <span
            aria-hidden="true"
            className="border-brand-green absolute hidden border-t-2 border-dashed lg:top-[9px] lg:right-[-50vw] lg:left-[calc(50%+1.875rem)] lg:block"
          />
          {ruta.map((p) => (
            <li key={p.nombre} className="relative pl-10 lg:pt-10 lg:pl-0">
              <span
                aria-hidden="true"
                className={cn(
                  "absolute top-1 left-0 rounded-full lg:top-0",
                  p.principal
                    ? "bg-brand-green-deep size-5"
                    : "bg-brand-green-deep left-[3px] size-3.5 lg:top-[3px] lg:left-[3px]",
                  p.proyeccion && "border-brand-green bg-background border-2",
                )}
              />
              <h3 className="text-2xl">{p.nombre}</h3>
              <p className="text-muted-foreground mt-1">{p.detalle}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function hoyLocal() {
  const d = new Date();
  return new Date(d.getTime() - d.getTimezoneOffset() * 60_000).toISOString().slice(0, 10);
}

const fechaDeEvento = (fecha: string) => formatDateEs(`${fecha}T12:00:00`, "long");

export function Actualidad({ articulos }: { articulos: ArticuloBlog[] }) {
  const { principal, eventos, noticias } = seleccionarActualidad(articulos, hoyLocal());
  if (!principal) return null;
  const hayColumna = eventos.length > 0 || noticias.length > 0;
  const galeria = parseArticleBlocks(principal.contenido).find(
    (b) => b.type === "galeria" && b.imagenes.length > 1,
  ) as Extract<ArticleBlock, { type: "galeria" }> | undefined;

  return (
    <Section id="actualidad">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-brand-green-deep text-4xl leading-[1.12] md:text-5xl">Actualidad</h2>
        <ActionLink to="/blog">Ver todas las entradas</ActionLink>
      </div>

      <div className={cn("mt-10 grid gap-12", hayColumna && "lg:grid-cols-[7fr_5fr] lg:gap-14")}>
        <div className="self-start">
          {galeria ? (
            <Carrusel key={principal.id} imagenes={galeria.imagenes} className="mt-0 mb-5" />
          ) : principal.imagenPortada ? (
            <Link
              to="/blog/$slug"
              params={{ slug: principal.slug }}
              tabIndex={-1}
              aria-hidden="true"
            >
              <img
                src={principal.imagenPortada}
                alt=""
                loading="lazy"
                className="bg-surface mb-5 aspect-[4/3] w-full rounded-md object-contain"
              />
            </Link>
          ) : null}
          <Link to="/blog/$slug" params={{ slug: principal.slug }} className="group block">
            <p className="text-muted-foreground text-sm tabular-nums">
              {principal.fechaEvento
                ? [fechaDeEvento(principal.fechaEvento), principal.lugar]
                    .filter(Boolean)
                    .join(" · ")
                : `${principal.categoria} · ${formatDateEs(principal.fechaPublicacion, "long")}`}
            </p>
            <h3 className="text-brand-green-deep mt-2 text-3xl leading-[1.15] text-balance underline-offset-4 group-hover:underline md:text-4xl">
              {principal.titulo}
            </h3>
            <p className="mt-3 max-w-2xl text-lg leading-relaxed">{principal.resumen}</p>
          </Link>
        </div>

        {hayColumna ? (
          <div className="space-y-12">
            {eventos.length ? (
              <ListaActualidad titulo="Próximos eventos">
                {eventos.map((a) => (
                  <FilaActualidad
                    key={a.id}
                    articulo={a}
                    meta={[fechaDeEvento(a.fechaEvento!), a.lugar].filter(Boolean).join(" · ")}
                  />
                ))}
              </ListaActualidad>
            ) : null}
            {noticias.length ? (
              <ListaActualidad titulo="Lo más reciente">
                {noticias.map((a) => (
                  <FilaActualidad
                    key={a.id}
                    articulo={a}
                    meta={`${a.categoria} · ${formatDateEs(a.fechaPublicacion)}`}
                  />
                ))}
              </ListaActualidad>
            ) : null}
          </div>
        ) : null}
      </div>
    </Section>
  );
}

function ListaActualidad({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div>
      <h3 className="text-brand-green-deep text-2xl">{titulo}</h3>
      <ul className="border-brand-green-deep divide-input mt-4 divide-y border-t-2">{children}</ul>
    </div>
  );
}

function FilaActualidad({ articulo, meta }: { articulo: ArticuloBlog; meta: string }) {
  return (
    <li>
      <Link to="/blog/$slug" params={{ slug: articulo.slug }} className="group block py-4">
        <p className="text-muted-foreground text-sm tabular-nums">{meta}</p>
        <p className="font-display mt-1 text-xl leading-snug underline-offset-4 group-hover:underline">
          {articulo.titulo}
        </p>
      </Link>
    </li>
  );
}

const campo =
  "border-input bg-card text-foreground mt-2 h-12 w-full rounded-md border px-4 text-base focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2";

function FormularioBeca({
  categorias,
  telefono,
}: {
  categorias: CategoriaProgramas[];
  telefono: string;
}) {
  const [programa, setPrograma] = useState("");
  const [ciudad, setCiudad] = useState("");

  const enviar = (e: FormEvent) => {
    e.preventDefault();
    const mensaje = [
      "Hola FUNASF, quiero orientación para una beca.",
      programa ? `Programa: ${programa}.` : "Aún no sé qué estudiar.",
      ciudad ? `Ciudad o municipio: ${ciudad}.` : "",
    ]
      .filter(Boolean)
      .join(" ");
    window.open(toWhatsAppHref(telefono, mensaje), "_blank", "noopener");
  };

  return (
    <form onSubmit={enviar} className="mt-4">
      <p className="text-muted-foreground text-lg leading-relaxed">
        Cuéntanos qué quieres estudiar y desde dónde
      </p>
      <label className="mt-6 block text-sm font-semibold">
        Programa
        <span className="relative mt-2 block">
          <select
            value={programa}
            onChange={(e) => setPrograma(e.target.value)}
            className={cn(campo, "mt-0 appearance-none py-2 pr-10 leading-normal")}
          >
            <option value="">Aún no sé qué estudiar</option>
            {categorias
              .filter((c) => c.programas.length > 0)
              .map((c) => (
                <optgroup key={c.id} label={c.categoria}>
                  {c.programas.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </optgroup>
              ))}
          </select>
          <ChevronDown
            aria-hidden="true"
            strokeWidth={1.5}
            className="text-muted-foreground pointer-events-none absolute top-1/2 right-3.5 size-4 -translate-y-1/2"
          />
        </span>
      </label>
      <label className="mt-5 block text-sm font-semibold">
        Ciudad o municipio
        <input
          value={ciudad}
          onChange={(e) => setCiudad(e.target.value)}
          autoComplete="address-level2"
          placeholder="Escribe tu ciudad o municipio"
          className={cn(campo, "placeholder:text-muted-foreground")}
        />
      </label>
      <Button type="submit" variant="gold" size="lg" className="mt-6 h-12 w-full text-base">
        Continuar por WhatsApp
      </Button>
      <p className="text-muted-foreground mt-3 text-sm leading-relaxed">
        Al continuar se abre WhatsApp con tu mensaje listo. Te responde una persona de la fundación.
      </p>
    </form>
  );
}

function Ruta({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <li className="border-input border-t py-6">
      <h4 className="text-2xl">{titulo}</h4>
      <p className="text-muted-foreground mt-2 text-base leading-relaxed md:text-lg">{texto}</p>
      <div className="mt-3">{children}</div>
    </li>
  );
}

function Ayudar() {
  return (
    <>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">
        Puedes aportar dinero, abrir puertas desde tu organización o dar tu tiempo
      </p>
      <ul className="mt-6">
        <Ruta
          titulo="Donar"
          texto="Apadrina la matrícula o los materiales de un estudiante. Te contamos cómo hacer tu aporte."
        >
          <ActionLink to="/donar">Hacer una donación</ActionLink>
        </Ruta>
        <Ruta
          titulo="Ser aliado"
          texto={`${alianzas.tipos
            .slice(0, 4)
            .map((t, i) => (i ? t.toLowerCase() : t))
            .join(", ")}. ${alianzas.ctaTexto}`}
        >
          <ActionLink to="/portal-informativo" hash="alianzas">
            Proponer una alianza
          </ActionLink>
        </Ruta>
        <Ruta
          titulo="Ser voluntario"
          texto={`${voluntariado.aportes.join(" ")} ${voluntariado.destacado}`}
        >
          <ActionLink to="/portal-informativo" hash="voluntariado">
            Inscribirme como voluntario
          </ActionLink>
        </Ruta>
      </ul>
    </>
  );
}

const PREGUNTAS = [
  "¿La Fundación cobra matrícula?",
  "¿Quién entrega los títulos?",
  "¿Puedo estudiar virtualmente?",
  "¿Puedo estudiar sin salir de mi municipio?",
];

export function EstudiarOAyudar({
  becas,
  categorias,
  faq,
  org,
}: {
  becas: Beca;
  categorias: CategoriaProgramas[];
  faq: FAQ[];
  org: Organization;
}) {
  const { settings } = useSiteSettings();
  const telefono = settings.contacto.telefonoPrincipal;
  const [pestana, setPestana] = useState<"beca" | "ayudar">("beca");
  const preguntas = PREGUNTAS.map((q) => faq.find((f) => f.pregunta === q)).filter((f): f is FAQ =>
    Boolean(f),
  );

  return (
    <Section id="estudiar-o-ayudar" className="pt-0 md:pt-0">
      <h2 className="text-brand-green-deep text-4xl leading-[1.12] md:text-5xl">
        ¿Quieres estudiar o quieres ayudar?
      </h2>
      <p className="text-muted-foreground mt-4 text-xl">
        Lo que unos aportan, otros lo reciben como oportunidad
      </p>

      <div
        role="tablist"
        aria-label="Elige qué quieres hacer"
        className="border-input bg-card mt-10 grid grid-cols-2 rounded-md border p-1 lg:hidden"
      >
        {(
          [
            ["beca", "Pedir beca"],
            ["ayudar", "Ayudar"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={pestana === id}
            onClick={() => setPestana(id)}
            className={cn(
              "h-11 cursor-pointer rounded-sm text-sm font-semibold transition-colors",
              pestana === id ? "bg-brand-green-deep text-primary-foreground" : "text-foreground",
            )}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="mt-10 grid gap-16 lg:mt-14 lg:grid-cols-2 lg:gap-20">
        <div
          id="pedir-beca"
          className={cn("scroll-mt-28", pestana !== "beca" && "hidden lg:block")}
        >
          <h3 className="border-brand-green-deep text-brand-green-deep border-t-2 pt-6 text-3xl">
            Pedir una beca
          </h3>
          <FormularioBeca categorias={categorias} telefono={telefono} />
          <p className="text-muted-foreground mt-4 text-sm">
            {becas.porcentaje}. {becas.aclaracion}
          </p>
          <div className="mt-10">
            <span aria-hidden="true" className="bg-brand-green block h-0.5 w-12" />
            <p className="mt-5 text-xl leading-relaxed">
              {modeloAlianzas.responsabilidades.destacado}
            </p>
          </div>
        </div>

        <div id="ayudar" className={cn("scroll-mt-28", pestana !== "ayudar" && "hidden lg:block")}>
          <h3 className="border-brand-green-deep text-brand-green-deep border-t-2 pt-6 text-3xl">
            Ayudar a que otro estudie
          </h3>
          <Ayudar />
        </div>
      </div>

      {preguntas.length ? (
        <div className="border-brand-green-deep mt-20 grid gap-10 border-t-2 pt-8 lg:grid-cols-2 lg:gap-20">
          <div>
            <h3 className="text-brand-green-deep text-3xl">Antes de pedir tu beca</h3>
            <p className="text-muted-foreground mt-3 text-lg">
              Lo que más nos preguntan, respondido por la fundación
            </p>
            <div className="mt-4">
              <ActionLink to="/estudia">Ver todas las preguntas</ActionLink>
            </div>
          </div>
          <dl>
            {preguntas.map((f, i) => (
              <div key={f.pregunta} className={cn("py-5", i > 0 && "border-input border-t")}>
                <dt className="text-lg font-semibold">{f.pregunta}</dt>
                <dd className="text-muted-foreground mt-1 leading-relaxed">{f.respuesta}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <div className="border-brand-green-deep mt-20 grid gap-8 border-t-2 pt-12 lg:grid-cols-2 lg:gap-20">
        <h2 className="text-brand-green-deep text-4xl leading-[1.12] md:text-5xl">
          {stripTrailingPeriod(org.esloganSecundario)}
        </h2>
        <div>
          <p className="text-lg leading-relaxed">
            Escríbenos para orientarte en tu matrícula, postularte a una beca o sumarte como aliado.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Button
              asChild
              size="lg"
              className="bg-brand-green-deep hover:bg-brand-green h-12 px-8 text-base"
            >
              <a href={toWhatsAppHref(telefono)} target="_blank" rel="noreferrer">
                Escribir por WhatsApp
              </a>
            </Button>
            <a
              href={toTelHref(telefono)}
              className="text-foreground hover:text-brand-green-deep font-medium tabular-nums transition-colors"
            >
              {telefono}
            </a>
          </div>
        </div>
      </div>
    </Section>
  );
}
