import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { Section } from "@/components/site/Section";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatCop, formatDateEs } from "@/lib/format";
import { createSeoMeta } from "@/lib/seo";

export const Route = createFileRoute("/donar/resultado")({
  validateSearch: (search: Record<string, unknown>) => ({
    id: typeof search["id"] === "string" ? search["id"] : "",
  }),
  head: () =>
    createSeoMeta({
      title: "Resultado de tu donación | FUNASF Colombia",
      canonicalPath: "/donar/resultado",
      noindex: true,
    }),
  component: ResultadoDonacion,
});

interface Transaccion {
  id: string;
  estado: "APPROVED" | "PENDING" | "DECLINED" | "VOIDED" | "ERROR";
  montoEnCentavos: number;
  referencia: string;
  metodo: string;
  fecha: string;
}

async function consultarTransaccion(id: string): Promise<Transaccion> {
  const respuesta = await fetch(`/api/wompi.php?accion=transaccion&id=${encodeURIComponent(id)}`);
  const datos = (await respuesta.json().catch(() => null)) as
    (Transaccion & { error?: string }) | null;
  if (!respuesta.ok || !datos) {
    throw new Error(datos?.error ?? "No pudimos consultar el estado de tu donación.");
  }
  return datos;
}

const ESTADOS = {
  APPROVED: {
    badge: "success",
    etiqueta: "Aprobada",
    titulo: "Gracias, tu donación fue aprobada",
    texto:
      "Tu aporte ya llegó a FUNASF. Wompi te envió el comprobante al correo que registraste al pagar.",
  },
  PENDING: {
    badge: "warning",
    etiqueta: "En proceso",
    titulo: "Tu pago está en proceso",
    texto:
      "Algunos medios, como PSE, tardan unos minutos en confirmar. Esta página se actualiza sola.",
  },
  DECLINED: {
    badge: "danger",
    etiqueta: "Rechazada",
    titulo: "El pago no fue aprobado",
    texto:
      "Tu entidad no aprobó la transacción y no se hizo ningún cobro. Puedes intentarlo de nuevo.",
  },
  VOIDED: {
    badge: "danger",
    etiqueta: "Anulada",
    titulo: "La transacción fue anulada",
    texto: "No se hizo ningún cobro. Puedes intentarlo de nuevo.",
  },
  ERROR: {
    badge: "danger",
    etiqueta: "Error",
    titulo: "Hubo un error con el pago",
    texto: "La pasarela no pudo procesar la transacción y no se hizo ningún cobro.",
  },
} as const;

function ResultadoDonacion() {
  const { id } = Route.useSearch();
  const consulta = useQuery({
    queryKey: ["donacion", id],
    queryFn: () => consultarTransaccion(id),
    enabled: id !== "",
    retry: 1,
    refetchInterval: (query) => (query.state.data?.estado === "PENDING" ? 5000 : false),
  });

  return (
    <Section>
      <div className="mx-auto max-w-xl">
        {id === "" ? (
          <Mensaje
            titulo="No encontramos tu donación"
            texto="El enlace no trae el identificador de la transacción de Wompi."
          />
        ) : consulta.isPending ? (
          <p className="text-muted-foreground flex items-center gap-3 py-16 text-base">
            <Loader2 aria-hidden="true" strokeWidth={1.5} className="size-5 animate-spin" />
            Consultando el estado de tu donación…
          </p>
        ) : consulta.isError ? (
          <Mensaje titulo="No pudimos confirmar tu donación" texto={consulta.error.message} />
        ) : (
          <Recibo transaccion={consulta.data} />
        )}
      </div>
    </Section>
  );
}

function Recibo({ transaccion }: { transaccion: Transaccion }) {
  const estado = ESTADOS[transaccion.estado] ?? ESTADOS.ERROR;
  const filas = [
    ["Monto", formatCop(transaccion.montoEnCentavos / 100)],
    ["Referencia", transaccion.referencia],
    ["Medio de pago", transaccion.metodo || "—"],
    ["Fecha", transaccion.fecha ? formatDateEs(transaccion.fecha, "long") : "—"],
    ["Transacción Wompi", transaccion.id],
  ] as const;

  return (
    <div aria-live="polite">
      <Badge variant={estado.badge}>{estado.etiqueta}</Badge>
      <h1 className="text-brand-green-deep mt-4 text-4xl leading-[1.08] text-balance">
        {estado.titulo}
      </h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">{estado.texto}</p>

      <dl className="border-brand-green-deep mt-8 border-t">
        {filas.map(([etiqueta, valor]) => (
          <div
            key={etiqueta}
            className="border-border flex justify-between gap-4 border-b py-3 text-sm"
          >
            <dt className="text-muted-foreground shrink-0">{etiqueta}</dt>
            <dd className="text-foreground text-right font-medium break-all tabular-nums">
              {valor}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap gap-3">
        {transaccion.estado === "APPROVED" || transaccion.estado === "PENDING" ? (
          <Button asChild size="lg">
            <Link to="/">Volver al inicio</Link>
          </Button>
        ) : (
          <>
            <Button asChild variant="gold" size="lg">
              <Link to="/donar">Intentar de nuevo</Link>
            </Button>
            <Button asChild variant="outline" size="lg">
              <Link to="/">Volver al inicio</Link>
            </Button>
          </>
        )}
      </div>
    </div>
  );
}

function Mensaje({ titulo, texto }: { titulo: string; texto: string }) {
  return (
    <div>
      <h1 className="text-brand-green-deep text-4xl leading-[1.08] text-balance">{titulo}</h1>
      <p className="text-muted-foreground mt-4 text-lg leading-relaxed">{texto}</p>
      <div className="mt-8 flex flex-wrap gap-3">
        <Button asChild variant="gold" size="lg">
          <Link to="/donar">Volver a donar</Link>
        </Button>
        <Button asChild variant="outline" size="lg">
          <Link to="/contacto">Contactar a FUNASF</Link>
        </Button>
      </div>
    </div>
  );
}
