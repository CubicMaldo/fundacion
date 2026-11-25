import { useState, type FormEvent, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ModalDonacion } from "@/components/site/ModalDonacion";
import {
  alcance,
  alianzas,
  modeloAlianzas,
  proposito,
  quienesSomos,
  resenaHistorica,
  telefonoPrincipal,
  valores,
  voluntariado,
  whatsappLink,
} from "@/data/funasf";
import { programasAcademicos } from "@/data/programas";
import type { Beca, CategoriaProgramas, FAQ, Organization, ProgramaSocial } from "@/models/schema";
import type { ArticuloBlog } from "@/services/api";
import { cn } from "@/lib/utils";

/*
 * Portada v3 (concepto F en FigCraft, .impeccable/mocks/figcraft-landing/conceptoF-v3.figcraft):
 * papel crema y papel cálido alternos, una sola banda verde profunda, serif en tipo oración,
 * miel solo para la acción, tierra en los bloques humanos y fotos en duotono.
 */

const sinPunto = (t: string) => t.replace(/\.$/, "");

/** Franja de la portada: fondo de borde a borde con el contenedor institucional dentro. */
function Franja({
  id,
  calida,
  className,
  children,
}: {
  id?: string;
  calida?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn("scroll-mt-28 py-20 md:py-24", calida && "bg-surface", className)}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}

function Enlace({ to, hash, children }: { to: string; hash?: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      className="text-brand-green-deep group inline-flex items-center gap-2 py-1 font-semibold underline-offset-4 hover:underline"
    >
      {children}
      <ArrowRight
        aria-hidden
        strokeWidth={1.5}
        className="size-4 transition-transform duration-150 group-hover:translate-x-0.5"
      />
    </Link>
  );
}

/* ------------------------------------------------------------------ */

const puertas = [
  {
    titulo: "Quiero estudiar con beca",
    detalle: "19 programas · becas de hasta el 90 %",
    hash: "pedir-beca",
  },
  {
    titulo: "Quiero donar o aliarme",
    detalle: "Donaciones · empresas · voluntariado",
    hash: "ayudar",
  },
];

export function Hero() {
  return (
    <section aria-labelledby="hero-titulo" className="bg-background">
      <div className="grid lg:min-h-[42rem] lg:grid-cols-[1fr_minmax(0,44%)]">
        {/* El texto respeta el margen del contenedor; la foto llega al borde derecho */}
        <div className="flex flex-col justify-center px-5 pt-12 pb-10 lg:py-20 lg:pr-16 lg:pl-[max(2rem,calc((100vw-80rem)/2+2rem))]">
          <h1
            id="hero-titulo"
            className="text-brand-green-deep text-[clamp(2.75rem,4.6vw,4.25rem)] leading-[1.05]"
          >
            Porque la educación <span className="lg:block">no tiene fronteras</span>
          </h1>
          <p className="mt-8 max-w-xl text-lg leading-relaxed md:text-[1.375rem]">
            Becas, formación técnica, salud y emprendimiento para quienes hoy no tienen
            oportunidades. Una fundación nacida en Panamá que trabaja en Colombia y Estados Unidos.
          </p>
        </div>
        <img
          src="/images/sedes/duotono-cali-paloma.webp"
          alt="Pancarta con una paloma de la paz en una calle de Cali"
          width={1400}
          height={937}
          className="hidden h-full w-full object-cover lg:block"
        />
      </div>

      {/* Dos puertas con el mismo peso; ninguna activa en reposo */}
      <nav aria-label="¿Qué quieres hacer?" className="border-brand-green-deep border-b">
        {puertas.map((p) => (
          <a
            key={p.hash}
            href={`#${p.hash}`}
            className="border-brand-green-deep group hover:bg-surface block border-t transition-colors duration-150"
          >
            <span className="container-page flex items-center gap-6 py-5">
              <span className="flex-1 md:grid md:grid-cols-[1fr_1fr] md:items-baseline">
                <span className="font-display text-brand-green-deep block text-2xl md:text-3xl">
                  {p.titulo}
                </span>
                <span className="text-foreground mt-1 block text-sm md:mt-0 md:text-base">
                  {p.detalle}
                </span>
              </span>
              <ArrowRight
                aria-hidden
                strokeWidth={1.5}
                className="text-brand-green-deep size-6 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
              />
            </span>
          </a>
        ))}
      </nav>
      {/* En móvil la foto va después de las puertas, para que la acción quede en la primera pantalla */}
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

/* ------------------------------------------------------------------ */

export function Hechos({ lineas }: { lineas: ProgramaSocial[] }) {
  const hechos = [
    ["Presencia", "Panamá, Colombia y Estados Unidos"],
    ["Formación", `${programasAcademicos.length} programas técnicos laborales`],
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
          <div key={k} className={cn("pr-6", i > 0 && "lg:border-l lg:border-brand-green lg:pl-6")}>
            <dt className="font-semibold">{k}</dt>
            <dd className="text-foliage-mist mt-1 text-sm md:text-base">{v}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/* ------------------------------------------------------------------ */

export function PorQueExistimos({ org }: { org: Organization }) {
  const base = valores.filter((v) => v.nombre !== "Amor" && v.nombre !== "Esperanza");
  const vivos = valores.filter((v) => v.nombre === "Amor" || v.nombre === "Esperanza");

  return (
    <>
      <Franja id="por-que-existimos" calida>
        <figure className="max-w-5xl">
          <blockquote className="font-display text-brand-green-deep relative text-[clamp(2rem,4vw,3rem)] leading-[1.2]">
            <span aria-hidden className="text-brand-brown absolute top-0 -left-[0.45em]">
              “
            </span>
            {sinPunto(org.frases[0] ?? "")}.”
          </blockquote>
          <figcaption className="text-muted-foreground mt-8 flex items-center gap-3">
            <span aria-hidden className="bg-brand-brown h-0.5 w-6" />
            Fundación Internacional Amigos Sin Fronteras
          </figcaption>
        </figure>

        <div className="mt-20 grid gap-8 lg:grid-cols-2 lg:gap-14">
          <p className="text-xl leading-relaxed md:text-[1.375rem]">{quienesSomos.parrafos[0]}</p>
          <p className="text-muted-foreground text-lg leading-relaxed">
            {quienesSomos.parrafos[1]}
          </p>
        </div>

        <div className="border-brand-brown mt-20 border-t pt-8">
          <p className="text-brand-green-deep font-semibold">
            {base.map((v) => v.nombre).join("  ·  ")}
          </p>
          <dl className="mt-10 grid gap-10 lg:grid-cols-2 lg:gap-14">
            {vivos.map((v) => (
              <div key={v.nombre}>
                <dt className="font-display text-brand-brown text-3xl">{v.nombre}</dt>
                <dd className="mt-2 text-xl leading-relaxed md:text-[1.375rem]">
                  {sinPunto(v.texto)}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Franja>

      <Franja id="historia">
        <div className="grid gap-10 lg:grid-cols-2 lg:gap-14">
          <div>
            <h2 className="text-brand-green-deep text-3xl md:text-[1.875rem]">
              {resenaHistorica.titulo}
            </h2>
            <div className="mt-6">
              <Enlace to="/quienes-somos" hash="resena-historica">
                Conoce nuestra historia
              </Enlace>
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
      </Franja>
    </>
  );
}

/* ------------------------------------------------------------------ */

export function Proyectos({ lineas }: { lineas: ProgramaSocial[] }) {
  return (
    <Franja id="lineas" calida>
      <h2 className="text-brand-green-deep text-4xl md:text-5xl">{proposito.titulo}</h2>
      <p className="mt-5 max-w-3xl text-lg leading-relaxed">{proposito.intro}</p>
      <ul className="mt-12 grid gap-x-16 md:grid-cols-2">
        {lineas.map((l) => (
          <li key={l.nombre} className="border-brand-green-deep border-t py-5">
            <h3 className="text-2xl">{l.nombre}</h3>
            <p className="text-muted-foreground mt-1">{sinPunto(l.texto)}</p>
          </li>
        ))}
      </ul>
      <div className="mt-6">
        <Enlace to="/portal-informativo" hash="programas-sociales">
          Ver los proyectos
        </Enlace>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

const ruta = [
  { nombre: "Panamá", detalle: "Donde nació la fundación" },
  { nombre: "Cali", detalle: "Sede principal · Valle del Cauca", principal: true },
  { nombre: "Costa Atlántica", detalle: "Soledad, Santo Tomás, Ponedera y Sabanalarga" },
  { nombre: "Valledupar", detalle: "En proyección, junto a nuevos territorios", proyeccion: true },
];

export function CercaDeCasa() {
  return (
    <section id="donde-trabajamos" className="scroll-mt-28 overflow-hidden py-20 md:py-24">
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
              {sinPunto(alcance.destacado)}
            </h2>
            <p className="text-muted-foreground mt-5 text-lg leading-relaxed">
              Nacimos en Panamá con una visión internacional y desarrollamos nuestra misión en
              Colombia
            </p>
          </div>
        </div>

        {/* La firma de la página: la ruta entra y sale por los bordes; punteada hacia lo que viene */}
        <ol className="relative mt-12 grid gap-8 lg:mt-14 lg:grid-cols-4 lg:gap-10">
          <span
            aria-hidden
            className="bg-brand-green-deep absolute top-0 bottom-0 left-[9px] w-0.5 lg:top-[9px] lg:right-auto lg:bottom-auto lg:left-[-50vw] lg:h-0.5 lg:w-[calc(50vw+50%+1.875rem)]"
          />
          {/* desde la Costa Atlántica (3.ª columna: 50 % + medio hueco + centro del punto) hacia la proyección */}
          <span
            aria-hidden
            className="border-brand-brown absolute hidden border-t-2 border-dashed lg:top-[9px] lg:right-[-50vw] lg:left-[calc(50%+1.875rem)] lg:block"
          />
          {ruta.map((p) => (
            <li key={p.nombre} className="relative pl-10 lg:pt-10 lg:pl-0">
              <span
                aria-hidden
                className={cn(
                  "absolute top-1 left-0 rounded-full lg:top-0",
                  p.principal
                    ? "bg-brand-green-deep size-5"
                    : "bg-brand-green-deep left-[3px] size-3.5 lg:left-[3px] lg:top-[3px]",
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

/* ------------------------------------------------------------------ */

function formatearFecha(iso: string) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleDateString("es-CO", { day: "numeric", month: "short", year: "numeric" });
}

export function DesdeElBlog({ articulos }: { articulos: ArticuloBlog[] }) {
  if (!articulos?.length) return null;
  const recientes = [...articulos]
    .sort((a, b) => b.fechaPublicacion.localeCompare(a.fechaPublicacion))
    .slice(0, 3);

  return (
    <Franja id="blog" calida>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-brand-green-deep text-4xl md:text-5xl">Desde el blog</h2>
        <Enlace to="/blog">Ver todas las entradas</Enlace>
      </div>
      <ol className="border-brand-green-deep mt-10 border-b">
        {recientes.map((a) => (
          <li key={a.id} className="border-brand-green-deep border-t">
            <Link
              to="/blog/$slug"
              params={{ slug: a.slug }}
              className="group grid gap-1 py-6 md:grid-cols-[12.5rem_1fr_auto] md:items-baseline md:gap-0"
            >
              <time
                dateTime={a.fechaPublicacion}
                className="text-muted-foreground text-sm tabular-nums"
              >
                {formatearFecha(a.fechaPublicacion)}
              </time>
              <span className="font-display group-hover:text-brand-green text-xl leading-snug transition-colors md:text-2xl">
                {a.titulo}
              </span>
              <ArrowRight
                aria-hidden
                strokeWidth={1.5}
                className="text-brand-green-deep hidden size-6 transition-transform duration-150 group-hover:translate-x-1 md:block"
              />
            </Link>
          </li>
        ))}
      </ol>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

const campo =
  "border-input bg-card text-foreground mt-2 h-12 w-full rounded-md border px-4 text-base focus-visible:ring-ring focus-visible:outline-none focus-visible:ring-2";

function FormularioBeca({ categorias }: { categorias: CategoriaProgramas[] }) {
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
    window.open(`${whatsappLink}?text=${encodeURIComponent(mensaje)}`, "_blank", "noopener");
  };

  return (
    <form onSubmit={enviar} className="mt-4">
      <p className="text-muted-foreground text-lg leading-relaxed">
        Cuéntanos qué quieres estudiar y desde dónde
      </p>
      <label className="mt-6 block text-sm font-semibold">
        Programa
        <select value={programa} onChange={(e) => setPrograma(e.target.value)} className={campo}>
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
      <Button type="submit" variant="gold" size="lg" className="mt-7 h-13 w-full text-base">
        Continuar por WhatsApp
      </Button>
      <p className="mt-3">
        Al continuar se abre WhatsApp con tu mensaje listo. Te responde una persona de la fundación
      </p>
    </form>
  );
}

function Ruta({ titulo, texto, children }: { titulo: string; texto: string; children: ReactNode }) {
  return (
    <li className="border-input border-t py-6">
      <h4 className="text-2xl">{titulo}</h4>
      <p className="text-muted-foreground mt-2 text-lg leading-relaxed">{texto}</p>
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
                Hacer una donación
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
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
          <Enlace to="/portal-informativo" hash="alianzas">
            Proponer una alianza
          </Enlace>
        </Ruta>
        <Ruta
          titulo="Ser voluntario"
          texto={`${voluntariado.aportes.join(" ")} ${voluntariado.destacado}`}
        >
          <Enlace to="/portal-informativo" hash="voluntariado">
            Inscribirme como voluntario
          </Enlace>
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
  const [pestana, setPestana] = useState<"beca" | "ayudar">("beca");
  const preguntas = PREGUNTAS.map((q) => faq.find((f) => f.pregunta === q)).filter((f): f is FAQ =>
    Boolean(f),
  );

  return (
    <Franja id="estudiar-o-ayudar">
      <h2 className="text-brand-green-deep text-4xl md:text-5xl">
        ¿Quieres estudiar o quieres ayudar?
      </h2>
      <p className="text-muted-foreground mt-4 text-xl">
        Lo que unos aportan, otros lo reciben como oportunidad
      </p>

      {/* En móvil, un panel a la vez */}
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
              "h-11 cursor-pointer rounded font-semibold transition-colors",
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
          <FormularioBeca categorias={categorias} />
          <p className="text-muted-foreground mt-4 text-sm">
            {becas.porcentaje}. {becas.aclaracion}
          </p>
          <div className="mt-12">
            <span aria-hidden className="bg-brand-brown block h-0.5 w-12" />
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
              <Enlace to="/estudia">Ver todas las preguntas</Enlace>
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
          {sinPunto(org.esloganSecundario)}
        </h2>
        <div>
          <p className="text-lg leading-relaxed">
            Escríbenos para orientarte en tu matrícula, postularte a una beca o sumarte como aliado
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-6">
            <Button
              asChild
              size="lg"
              className="bg-brand-green-deep h-13 px-8 text-base hover:bg-brand-green"
            >
              <a href={whatsappLink} target="_blank" rel="noreferrer">
                Escribir por WhatsApp
              </a>
            </Button>
            <a href={`tel:${telefonoPrincipal.replace(/\s/g, "")}`} className="tabular-nums">
              {telefonoPrincipal}
            </a>
          </div>
        </div>
      </div>
    </Franja>
  );
}
