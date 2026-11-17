import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Parada = {
  nombre: string;
  detalle: string;
  href: string;
  principal?: boolean;
};

type Tramo = { pais: string; paradas: Parada[]; proyeccion?: boolean };

/**
 * Ruta real de la fundación según `src/data/funasf.ts`:
 * nace en Panamá, sede principal en Cali, programas en la Costa Atlántica
 * y Valledupar como proyección.
 */
const ruta: Tramo[] = [
  {
    pais: "Panamá",
    paradas: [{ nombre: "Ciudad de Panamá", detalle: "Donde nació la fundación", href: "#panama" }],
  },
  {
    pais: "Colombia",
    paradas: [
      {
        nombre: "Cali",
        detalle: "Sede principal · Valle del Cauca",
        href: "#colombia",
        principal: true,
      },
      {
        nombre: "Costa Atlántica",
        detalle: "Soledad, Santo Tomás, Ponedera y Sabanalarga",
        href: "#colombia",
      },
    ],
  },
  {
    pais: "Próximamente",
    proyeccion: true,
    paradas: [{ nombre: "Valledupar", detalle: "Y nuevos territorios", href: "#colombia" }],
  },
];

const senales = [
  {
    titulo: "Estudia con beca de hasta el 90 %",
    detalle: "Carreras técnicas laborales",
    to: "/programas",
    hash: undefined,
    principal: true,
  },
  {
    titulo: "Apoya o alíate",
    detalle: "Alianzas, voluntariado y donaciones",
    to: "/",
    hash: "apoya",
    principal: false,
  },
  {
    titulo: "Conoce los proyectos",
    detalle: "Nuestras líneas de trabajo",
    to: "/",
    hash: "lineas",
    principal: false,
  },
];

/** Segmento de la ruta: vertical en móvil, horizontal desde `lg`. */
function Segmento({
  proyeccion,
  retardo,
  soloMovil,
  inicio,
  fin,
}: {
  proyeccion?: boolean | undefined;
  retardo: number;
  soloMovil?: boolean;
  inicio?: boolean;
  fin?: boolean;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "ruta-tramo absolute top-0 bottom-0 left-[15px]",
        soloMovil ? "lg:hidden" : "lg:top-[39px] lg:right-0 lg:bottom-auto lg:left-0",
        // En escritorio la ruta entra y sale por los bordes de la pantalla
        inicio && "lg:left-[-50vw]",
        fin && "lg:right-[-50vw]",
        proyeccion
          ? "border-brand-gold-on-dark/55 ml-px border-l-[3px] border-dashed lg:ml-0 lg:border-t-[3px] lg:border-l-0"
          : "bg-brand-gold w-1.5 lg:h-1.5 lg:w-auto",
      )}
      style={{ animationDelay: `${retardo}ms` }}
    />
  );
}

export function RutaHero() {
  let paso = 0;

  return (
    <section
      aria-labelledby="ruta-titulo"
      className="bg-brand-green-deep text-primary-foreground relative overflow-hidden"
    >
      <div className="container-page pt-12 pb-16 md:pt-16 lg:pb-20">
        <h1
          id="ruta-titulo"
          className="max-w-6xl text-[clamp(2.75rem,7vw,6rem)] leading-[0.98] font-bold tracking-[-0.025em]"
        >
          La educación <span className="text-brand-gold-on-dark whitespace-nowrap">no tiene</span>{" "}
          fronteras.
        </h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-foliage-mist md:text-xl">
          La Fundación Internacional Amigos Sin Fronteras nació en Panamá y trabaja en Colombia con
          educación, salud, emprendimiento y apoyo social.
        </p>

        {/* En móvil las señales van antes de la ruta para que la acción quede en la primera pantalla */}
        <div className="flex flex-col">
          <nav aria-label="Dónde trabajamos" className="order-2 mt-10 lg:order-1 lg:mt-12">
            <ol className="flex flex-col lg:flex-row">
              {ruta.map((tramo, iTramo) => (
                <li
                  key={tramo.pais}
                  className="lg:min-w-0 lg:basis-0"
                  style={{ flexGrow: tramo.paradas.length }}
                >
                  <p
                    className={cn(
                      "text-brand-gold-on-dark relative pt-2 pl-14 text-lg font-semibold lg:mr-6 lg:border-b lg:border-current/35 lg:pt-0 lg:pb-2 lg:pl-0",
                      tramo.proyeccion && "italic",
                    )}
                  >
                    <Segmento proyeccion={tramo.proyeccion} retardo={paso * 160} soloMovil />
                    {tramo.pais}
                  </p>
                  <ol className="flex flex-col lg:flex-row">
                    {tramo.paradas.map((parada, iParada) => {
                      const retardo = paso++ * 160;
                      return (
                        <li key={parada.nombre} className="relative lg:flex-1">
                          <Segmento
                            proyeccion={tramo.proyeccion}
                            retardo={retardo}
                            inicio={iTramo === 0 && iParada === 0}
                            fin={iTramo === ruta.length - 1 && iParada === tramo.paradas.length - 1}
                          />
                          <a
                            href={parada.href}
                            className="group relative flex items-start gap-5 py-2.5 outline-offset-4 lg:flex-col lg:gap-4 lg:py-0 lg:pt-5 lg:pr-6"
                          >
                            <span
                              aria-hidden
                              className={cn(
                                "relative z-10 size-9 shrink-0 rounded-full border-[5px] transition-[background-color,border-color,transform] duration-200 group-hover:scale-110 group-focus-visible:scale-110 lg:size-11",
                                tramo.proyeccion
                                  ? "border-brand-gold-on-dark/55 bg-brand-green-deep group-hover:border-brand-gold-on-dark group-focus-visible:border-brand-gold-on-dark border-dashed group-hover:border-solid group-focus-visible:border-solid"
                                  : parada.principal
                                    ? "border-brand-gold bg-brand-gold group-hover:border-brand-gold-on-dark group-focus-visible:border-brand-gold-on-dark"
                                    : "border-brand-gold bg-brand-green-deep group-hover:bg-brand-gold group-focus-visible:bg-brand-gold",
                              )}
                            />
                            <span>
                              <span className="font-display group-hover:text-brand-gold-on-dark group-focus-visible:text-brand-gold-on-dark block text-2xl leading-tight font-bold transition-colors">
                                {parada.nombre}
                              </span>
                              <span className="mt-1 block text-sm text-foliage-mist">
                                {parada.detalle}
                              </span>
                            </span>
                          </a>
                        </li>
                      );
                    })}
                  </ol>
                </li>
              ))}
            </ol>
          </nav>

          <ul className="order-1 mt-8 grid gap-3 md:grid-cols-[1.3fr_1fr_1fr] md:gap-4 lg:order-2 lg:mt-12">
            {senales.map((s) => (
              <li key={s.titulo}>
                <Link
                  to={s.to}
                  {...(s.hash ? { hash: s.hash } : {})}
                  className={cn(
                    "group flex h-full min-h-24 items-center justify-between gap-4 rounded-md border px-6 py-5 transition-colors duration-150",
                    s.principal
                      ? "bg-brand-gold border-brand-gold text-brand-green-deep hover:bg-brand-gold-light"
                      : "border-brand-gold-on-dark/35 hover:border-brand-gold-on-dark hover:bg-white/5",
                  )}
                >
                  <span>
                    <span className="font-display block text-2xl leading-tight font-bold">
                      {s.titulo}
                    </span>
                    <span
                      className={cn(
                        "mt-1 block text-sm",
                        s.principal ? "text-brand-green-deep" : "text-foliage-mist",
                      )}
                    >
                      {s.detalle}
                    </span>
                  </span>
                  <ArrowRight
                    aria-hidden
                    className="size-5 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
                  />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
