import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalDonacion } from "@/components/site/ModalDonacion";
import { ActionLink, Section } from "@/components/site/Section";
import { useSiteSettings } from "@/lib/site-settings-context";
import { formatDateEs, stripTrailingPeriod, toTelHref, toWhatsAppHref } from "@/lib/format";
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
import { cn } from "@/lib/utils";

export function Hero({ totalProgramas }: { totalProgramas: number }) {
  const puertas = [
    {
      titulo: "Quiero estudiar con beca",
      detalle: `${totalProgramas} programas técnicos, becas de hasta el 90 %`,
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
        <div className="flex flex-col justify-center px-5 pt-12 pb-10 lg:py-16 lg:pr-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <h1
            id="hero-titulo"
            className="text-brand-green-deep text-[clamp(2.5rem,4.5vw,4.25rem)] leading-[1.05]"
          >
            Porque la educación <span className="lg:block">no tiene fronteras</span>
          </h1>
          <p className="text-foreground mt-6 max-w-xl text-lg leading-relaxed md:text-[1.3125rem]">
            Becas, formación técnica, salud y emprendimiento para quienes hoy no tienen
            oportunidades. Una fundación nacida en Panamá que trabaja en Colombia y Estados Unidos.
          </p>
        </div>
        <img
          src="/images/sedes/duotono-cali-paloma.webp"
          alt="Pancarta con una paloma de la paz en una calle de Cali"
          width={1400}
          height={937}
          fetchPriority="high"
          className="hidden h-full w-full object-cover lg:block"
        />
      </div>

      <nav aria-label="¿Qué quieres hacer?" className="border-brand-green-deep border-b">
        {puertas.map((p) => (
          <a
            key={p.hash}
            href={`#${p.hash}`}
            className="border-brand-green-deep group hover:bg-surface block border-t transition-colors duration-150"
          >
            <span className="container-page flex items-center gap-6 py-5">
              <span className="flex-1 md:grid md:grid-cols-2 md:items-baseline md:gap-6">
                <span className="font-display text-brand-green-deep block text-2xl md:text-3xl">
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

      <img
        src="/images/sedes/duotono-cali-paloma.webp"
        alt=""
        width={1400}
        height={937}
        className="h-64 w-full object-cover sm:h-80 lg:hidden"
      />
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
          <blockquote className="font-display text-brand-green-deep relative text-[clamp(2rem,4vw,3rem)] leading-[1.2]">
            <span aria-hidden="true" className="text-brand-brown absolute top-0 -left-[0.45em]">
              “
            </span>
            {stripTrailingPeriod(org.frases[0] ?? "")}.”
          </blockquote>
          <figcaption className="text-muted-foreground mt-8 flex items-center gap-3 text-sm md:text-base">
            <span aria-hidden="true" className="bg-brand-brown h-0.5 w-6" />
            Fundación Internacional Amigos Sin Fronteras
          </figcaption>
        </figure>

        <div className="mt-16 grid gap-8 lg:mt-20 lg:grid-cols-2 lg:gap-14">
          <p className="text-xl leading-relaxed md:text-[1.375rem]">{quienesSomos.parrafos[0]}</p>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {quienesSomos.parrafos[1]}
          </p>
        </div>

        <div className="border-brand-brown mt-16 border-t pt-8 lg:mt-20">
          <ul className="text-brand-green-deep flex flex-wrap gap-x-6 gap-y-2 text-base font-semibold">
            {base.map((v) => (
              <li key={v.nombre}>{v.nombre}</li>
            ))}
          </ul>
          <dl className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {vivos.map((v) => (
              <div key={v.nombre}>
                <dt className="font-display text-brand-brown text-3xl">{v.nombre}</dt>
                <dd className="mt-2 text-xl leading-relaxed md:text-[1.375rem]">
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
            <h2 className="text-brand-green-deep text-3xl md:text-4xl">{resenaHistorica.titulo}</h2>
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
      <h2 className="text-brand-green-deep text-4xl md:text-5xl">{proposito.titulo}</h2>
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
  { nombre: "Cali", detalle: "Sede principal, Valle del Cauca", principal: true },
  { nombre: "Costa Atlántica", detalle: "Soledad, Santo Tomás, Ponedera y Sabanalarga" },
  { nombre: "Valledupar", detalle: "En proyección, junto a nuevos territorios", proyeccion: true },
];

export function CercaDeCasa() {
  return (
    <section id="donde-trabajamos" className="scroll-mt-28 overflow-hidden py-16 md:py-24">
      <div className="container-page">
        <div className="grid gap-10 lg:grid-cols-4 lg:gap-10">
          <img
            src="/images/sedes/duotono-panama.webp"
            alt="Ciudad de Panamá, donde nació la fundación"
            width={900}
            height={675}
            loading="lazy"
            className="hidden aspect-[7/5] w-full object-cover lg:block"
          />
          <img
            src="/images/sedes/duotono-cali.webp"
            alt="Iglesia de La Ermita en Cali, sede principal"
            width={900}
            height={512}
            loading="lazy"
            className="hidden aspect-[7/5] w-full object-cover lg:block"
          />
          <div className="lg:col-span-2">
            <h2 className="text-brand-green-deep text-4xl md:text-5xl">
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
            className="border-brand-brown absolute hidden border-t-2 border-dashed lg:top-[9px] lg:right-[-50vw] lg:left-[calc(50%+1.875rem)] lg:block"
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
                  p.proyeccion && "border-brand-brown bg-background border-2",
                )}
              />
              <h3 className="text-2xl">{p.nombre}</h3>
              <p className="text-muted-foreground mt-1">{p.detalle}</p>
            </li>
          ))}
        </ol>
        <p className="text-muted-foreground mt-10 text-sm">
          También tenemos presencia en Estados Unidos.
        </p>
      </div>
    </section>
  );
}

export function DesdeElBlog({ articulos }: { articulos: ArticuloBlog[] }) {
  if (!articulos?.length) return null;
  const recientes = [...articulos]
    .sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion))
    .slice(0, 3);

  return (
    <Section id="blog" tone="surface">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-brand-green-deep text-4xl md:text-5xl">Desde el blog</h2>
        <ActionLink to="/blog">Ver todas las entradas</ActionLink>
      </div>
      <ol className="border-brand-green-deep mt-10 border-b">
        {recientes.map((a) => (
          <li key={a.id} className="border-brand-green-deep border-t">
            <Link
              to="/blog/$slug"
              params={{ slug: a.slug }}
              className="group grid gap-1 py-6 md:grid-cols-[12.5rem_1fr_auto] md:items-baseline md:gap-4"
            >
              <time
                dateTime={a.fechaPublicacion}
                className="text-muted-foreground text-sm tabular-nums"
              >
                {formatDateEs(a.fechaPublicacion)}
              </time>
              <span className="font-display group-hover:text-brand-green text-xl leading-snug transition-colors md:text-2xl">
                {a.titulo}
              </span>
              <ArrowRight
                aria-hidden="true"
                strokeWidth={1.5}
                className="text-brand-green-deep hidden size-5 transition-transform duration-150 group-hover:translate-x-1 md:block"
              />
            </Link>
          </li>
        ))}
      </ol>
    </Section>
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
          <ModalDonacion
            triggerButton={
              <button
                type="button"
                className="text-brand-green-deep group inline-flex cursor-pointer items-center gap-2 py-1 font-semibold underline-offset-4 hover:underline"
              >
                <span>Hacer una donación</span>
                <ArrowRight
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
                />
              </button>
            }
          />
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
    <Section id="estudiar-o-ayudar">
      <h2 className="text-brand-green-deep text-4xl md:text-5xl">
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
            <span aria-hidden="true" className="bg-brand-brown block h-0.5 w-12" />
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
        <h2 className="text-brand-green-deep text-4xl md:text-5xl">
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
