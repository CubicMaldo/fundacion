import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  alcance,
  alianzas,
  resenaHistorica,
  sedes,
  voluntariado,
  whatsappLink,
} from "@/data/funasf";
import type { Beca, CategoriaProgramas, Organization, ProgramaSocial } from "@/models/schema";
import type { ArticuloBlog } from "@/services/api";
import { cn } from "@/lib/utils";

/** Franja horizontal de la portada. Cada sección es una franja con su propio fondo. */
function Franja({
  id,
  tono = "papel",
  className,
  children,
}: {
  id?: string;
  tono?: "papel" | "superficie" | "follaje" | "profundo";
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 overflow-hidden py-16 md:py-24",
        tono === "superficie" && "bg-surface",
        tono === "follaje" && "bg-brand-green text-primary-foreground",
        tono === "profundo" && "bg-brand-green-deep text-primary-foreground",
        className,
      )}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}

function EnlaceFlecha({
  to,
  hash,
  children,
  claro,
}: {
  to: string;
  hash?: string;
  children: React.ReactNode;
  claro?: boolean;
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      className={cn(
        "group inline-flex items-center gap-2 py-2 font-bold underline-offset-4 hover:underline",
        claro ? "text-brand-gold-on-dark" : "text-brand-green",
      )}
    >
      {children}
      <ArrowRight
        aria-hidden
        className="size-4 transition-transform duration-150 group-hover:translate-x-1"
      />
    </Link>
  );
}

/* ------------------------------------------------------------------ */

export function DondeTrabajamos() {
  const colombia = sedes.filter((s) => s.pais === "Colombia");
  const panama = sedes.find((s) => s.pais === "Panamá");

  return (
    <Franja id="donde-trabajamos">
      <h2 className="max-w-3xl text-4xl md:text-5xl">Dónde trabajamos</h2>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg">
        Una sola fundación: nació en Panamá y tiene su sede principal en Cali.
      </p>

      {/* La misma ruta del hero, ahora como eje de los dos países */}
      <div className="relative mt-14">
        <span
          aria-hidden
          className="bg-brand-gold absolute top-[11px] right-[12%] left-[-50vw] hidden h-1.5 lg:block"
        />
        <span
          aria-hidden
          className="border-brand-gold/70 absolute top-[12px] right-[-50vw] hidden border-t-[3px] border-dashed lg:block"
          style={{ width: "calc(12% + 50vw)" }}
        />
        <div className="grid gap-12 lg:grid-cols-[1fr_1.6fr] lg:gap-0">
          {panama ? (
            <article id="panama" className="scroll-mt-28 lg:pr-12">
              <span
                aria-hidden
                className="border-brand-gold bg-background relative z-10 block size-7 rounded-full border-[5px]"
              />
              <h3 className="text-brand-brown mt-6 text-5xl md:text-6xl">Panamá</h3>
              <div className="mt-8 border-t border-border pt-5">
                <h4 className="text-2xl">{panama.direccion}</h4>
                <p className="text-muted-foreground mt-2">{panama.descripcion}</p>
                <p className="text-muted-foreground mt-1 text-sm">{panama.modalidad}</p>
              </div>
            </article>
          ) : null}

          <article id="colombia" className="scroll-mt-28 lg:pl-12">
            <span
              aria-hidden
              className="border-brand-gold bg-brand-gold relative z-10 block size-7 rounded-full border-[5px]"
            />
            <h3 className="text-brand-green mt-6 text-5xl md:text-6xl">Colombia</h3>
            <div className="mt-8 grid gap-8 sm:grid-cols-2">
              {colombia.map((sede) => (
                <div key={sede.ciudad} className="border-t border-border pt-5">
                  <h4 className="text-2xl">{sede.ciudad}</h4>
                  <p className="text-muted-foreground mt-2">{sede.descripcion}</p>
                  {/\d/.test(sede.direccion) ? (
                    <p className="mt-3 text-sm font-semibold">{sede.direccion}</p>
                  ) : null}
                  {sede.telefono ? (
                    <p className="text-muted-foreground mt-1 text-sm tabular-nums">
                      {sede.telefono}
                    </p>
                  ) : null}
                </div>
              ))}
            </div>
            <p className="mt-8 border-t border-dashed border-border pt-5">
              <span className="font-bold">Próximamente: </span>
              <span className="text-muted-foreground">{alcance.proyeccion.join(" · ")}</span>
            </p>
          </article>
        </div>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

export function LineasTrabajo({ lineas }: { lineas: ProgramaSocial[] }) {
  return (
    <Franja id="lineas" tono="follaje">
      <div className="grid gap-10 lg:grid-cols-[1fr_2fr] lg:gap-16">
        <div>
          <h2 className="text-primary-foreground text-4xl md:text-5xl">Líneas de trabajo</h2>
          <p className="mt-4 max-w-md text-lg text-foliage-mist">
            Los proyectos de la fundación se organizan en estas líneas de trabajo.
          </p>
          <div className="mt-6">
            <EnlaceFlecha to="/portal-informativo" hash="programas-sociales" claro>
              Ver programas sociales
            </EnlaceFlecha>
          </div>
        </div>
        <ul className="grid gap-x-12 sm:grid-cols-2">
          {lineas.map((linea) => (
            <li key={linea.nombre} className="border-t border-white/20 py-6">
              <h3 className="text-primary-foreground text-2xl md:text-3xl">{linea.nombre}</h3>
              <p className="mt-2 text-foliage-mist">{linea.texto}</p>
            </li>
          ))}
        </ul>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

export function EstudiaBecas({
  becas,
  categorias,
}: {
  becas: Beca;
  categorias: CategoriaProgramas[];
}) {
  const conProgramas = categorias.filter((c) => c.programas.length > 0);

  return (
    <Franja id="estudia">
      <div className="grid gap-12 lg:grid-cols-2 lg:gap-20">
        <div>
          <h2 className="text-4xl md:text-5xl">
            Estudia una carrera técnica con beca de hasta el 90 %
          </h2>
          <p className="text-muted-foreground mt-5 max-w-xl text-lg">{becas.intro}</p>
          <ul className="mt-8 grid gap-x-8 sm:grid-cols-2">
            {becas.beneficios
              .filter((b) => !/^becas de hasta/i.test(b))
              .map((b) => (
                <li key={b} className="border-t border-border py-3 font-semibold">
                  {b.replace(/\.$/, "")}
                </li>
              ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild size="lg">
              <Link to="/inscripcion">Postularme a una beca</Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <Link to="/programas">Ver todos los programas</Link>
            </Button>
          </div>
        </div>

        <div>
          <h3 className="text-2xl">Áreas de formación</h3>
          <dl className="mt-4">
            {conProgramas.map((c) => (
              <div
                key={c.id}
                className="grid gap-1 border-t border-border py-4 sm:grid-cols-[1fr_2fr] sm:gap-6"
              >
                <dt className="font-bold">{c.categoria}</dt>
                <dd className="text-muted-foreground">{c.programas.join(" · ")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

export function ApoyaSection() {
  return (
    <Franja id="apoya" tono="superficie">
      <h2 className="max-w-3xl text-4xl md:text-5xl">{alianzas.cta}</h2>
      <p className="text-muted-foreground mt-4 max-w-2xl text-lg">{alianzas.ctaTexto}</p>

      <div className="mt-12 grid gap-12 lg:grid-cols-2 lg:gap-0 lg:divide-x lg:divide-border">
        <div className="lg:pr-12">
          <h3 className="text-3xl">Alianzas y donaciones</h3>
          <p className="text-muted-foreground mt-3">{alianzas.intro}</p>
          <p className="mt-4 leading-relaxed font-semibold">{alianzas.tipos.join(" · ")}</p>
          <div className="mt-6">
            <Button asChild size="lg">
              <Link to="/contacto">Escribir para aliarnos</Link>
            </Button>
          </div>
        </div>
        <div className="lg:pl-12">
          <h3 className="text-3xl">Voluntariado</h3>
          <p className="text-muted-foreground mt-3">
            {voluntariado.intro} {voluntariado.destacado}
          </p>
          <p className="mt-4 leading-relaxed font-semibold">{voluntariado.areas.join(" · ")}</p>
          <div className="mt-6">
            <Button asChild size="lg" variant="outline">
              <Link to="/portal-informativo" hash="voluntariado">
                Quiero ser voluntario
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

function formatearFecha(iso: string) {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return iso;
  return fecha.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
}

export function Bitacora({ articulos }: { articulos: ArticuloBlog[] }) {
  if (!articulos?.length) return null;

  return (
    <Franja id="bitacora">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h2 className="text-4xl md:text-5xl">Bitácora</h2>
        <EnlaceFlecha to="/blog">Ver todas las publicaciones</EnlaceFlecha>
      </div>
      <ol className="mt-10">
        {articulos.slice(0, 4).map((a) => (
          <li key={a.id} className="border-t border-border last:border-b">
            <Link
              to="/blog/$slug"
              params={{ slug: a.slug }}
              className="group grid gap-1 py-6 md:grid-cols-[10rem_1fr_auto] md:items-baseline md:gap-8"
            >
              <time
                dateTime={a.fechaPublicacion}
                className="text-brand-brown text-sm font-bold tabular-nums"
              >
                {formatearFecha(a.fechaPublicacion)}
              </time>
              <span>
                <span className="font-display group-hover:text-brand-green block text-2xl leading-snug font-bold transition-colors">
                  {a.titulo}
                </span>
                <span className="text-muted-foreground mt-1 line-clamp-2 block">{a.resumen}</span>
              </span>
              <span className="text-muted-foreground text-sm font-semibold">{a.categoria}</span>
            </Link>
          </li>
        ))}
      </ol>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

export function HistoriaBreve() {
  return (
    <Franja id="historia" tono="profundo">
      <div className="grid gap-10 lg:grid-cols-[1.4fr_1fr] lg:items-end lg:gap-16">
        <div>
          <h2 className="text-primary-foreground text-4xl md:text-5xl">{resenaHistorica.titulo}</h2>
          {/* La historia es la ruta: Panamá → Colombia → lo que sigue */}
          <div className="mt-10 grid max-w-lg grid-cols-[auto_1fr_auto_5rem] items-center gap-y-3">
            <span
              aria-hidden
              className="border-brand-gold bg-brand-green-deep size-7 rounded-full border-[5px]"
            />
            <span aria-hidden className="bg-brand-gold h-1.5" />
            <span
              aria-hidden
              className="border-brand-gold bg-brand-gold size-7 rounded-full border-[5px]"
            />
            <span
              aria-hidden
              className="border-brand-gold-on-dark/55 border-t-[3px] border-dashed"
            />
            <span className="text-brand-gold-on-dark text-sm font-semibold">Panamá</span>
            <span />
            <span className="text-brand-gold-on-dark text-sm font-semibold">Colombia</span>
            <span />
          </div>
          <p className="font-display text-brand-gold-on-dark mt-8 text-2xl leading-snug md:text-3xl">
            {resenaHistorica.destacados[1]}
          </p>
        </div>
        <div>
          <p className="text-lg text-foliage-mist">{resenaHistorica.parrafos[0]}</p>
          <div className="mt-6">
            <EnlaceFlecha to="/quienes-somos" hash="resena-historica" claro>
              Conoce nuestra historia
            </EnlaceFlecha>
          </div>
        </div>
      </div>
    </Franja>
  );
}

/* ------------------------------------------------------------------ */

export function Cierre({ org }: { org: Organization }) {
  return (
    <Franja id="contacto-cta" tono="follaje">
      <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <h2 className="text-primary-foreground max-w-3xl text-4xl md:text-5xl">
            {org.esloganSecundario}
          </h2>
          <p className="mt-4 max-w-xl text-lg text-foliage-mist">
            Escríbenos para orientarte en tu matrícula, postularte a una beca o sumarte como aliado.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="lg" variant="gold">
            <a href={whatsappLink} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden />
              Escribir por WhatsApp
            </a>
          </Button>
          <Button asChild size="lg" variant="outlineInvert">
            <Link to="/contacto">Otros canales de contacto</Link>
          </Button>
        </div>
      </div>
    </Franja>
  );
}
