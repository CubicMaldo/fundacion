import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Lock } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { programasSociales } from "@/data/funasf";
import { useSiteSettings } from "@/lib/site-settings-context";
import { formatCop, toWhatsAppHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/donar/")({
  head: () =>
    createSeoMeta({
      title: "Donar | FUNASF Colombia — Apoya la educación y la solidaridad",
      description:
        "Haz una donación en línea a la Fundación Internacional Amigos Sin Fronteras (FUNASF). Pago seguro con Wompi: tarjeta, PSE o Nequi, en pesos colombianos.",
      canonicalPath: "/donar",
      keywords:
        "donar FUNASF, donación fundación Colombia, apadrinar estudiante, donar en línea Wompi, FUNASF Colombia",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Donar", path: "/donar" },
      ]),
    }),
  component: Donar,
});

const MONTOS_SUGERIDOS = [20000, 50000, 100000, 200000];
const MONTO_MINIMO = 5000;
const MONTO_MAXIMO = 20000000;

function Donar() {
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;
  const [seleccion, setSeleccion] = useState<number | "otro">(50000);
  const [otroMonto, setOtroMonto] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monto = seleccion === "otro" ? Number(otroMonto.replace(/\D/g, "")) : seleccion;
  const montoValido = monto >= MONTO_MINIMO && monto <= MONTO_MAXIMO;

  const datosFundacion = [
    ["Razón social", org.razonSocial],
    ["NIT", org.nit],
    ["Domicilio", org.direccionPrincipal],
    ["Correo", org.correo],
  ] as const;

  const iniciarPago = async (e: FormEvent) => {
    e.preventDefault();
    if (!montoValido) return;
    setEnviando(true);
    setError(null);
    const respuesta = await fetch("/api/wompi.php?accion=checkout", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ monto }),
    }).catch(() => null);
    const datos = (await respuesta?.json().catch(() => null)) as {
      url?: string;
      error?: string;
    } | null;
    if (respuesta?.ok && datos?.url) {
      window.location.assign(datos.url);
      return;
    }
    setError(
      datos?.error ??
        "No pudimos conectar con la pasarela de pago. Intenta de nuevo o escríbenos por WhatsApp.",
    );
    setEnviando(false);
  };

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Donar" }]}
        title="Tu aporte abre una oportunidad"
        description="Apadrina la matrícula o los materiales de un estudiante y sostén los programas de educación, salud y solidaridad de FUNASF."
      />

      <Section>
        <div className="grid items-start gap-12 lg:grid-cols-[minmax(0,1fr)_22rem] lg:gap-16">
          <form
            onSubmit={iniciarPago}
            className="border-border bg-card rounded-xl border p-6 md:p-8"
            noValidate
          >
            <fieldset>
              <legend className="font-display text-brand-green-deep text-2xl">
                Elige cuánto quieres donar
              </legend>
              <p className="text-muted-foreground mt-2 text-sm">
                Montos en pesos colombianos. Puedes escribir el valor que prefieras.
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {MONTOS_SUGERIDOS.map((valor) => (
                  <label
                    key={valor}
                    className={cn(
                      "border-input text-foreground hover:border-brand-green-deep flex h-14 cursor-pointer items-center justify-center rounded-md border text-base font-semibold tabular-nums transition-colors",
                      "has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2",
                      seleccion === valor &&
                        "border-brand-green-deep bg-brand-green-soft text-brand-green-deep",
                    )}
                  >
                    <input
                      type="radio"
                      name="monto"
                      value={valor}
                      checked={seleccion === valor}
                      onChange={() => setSeleccion(valor)}
                      className="sr-only"
                    />
                    {formatCop(valor)}
                  </label>
                ))}
              </div>

              <label
                className={cn(
                  "border-input mt-3 flex cursor-pointer items-center gap-3 rounded-md border px-4 py-3 transition-colors",
                  "has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-offset-2",
                  seleccion === "otro" && "border-brand-green-deep bg-brand-green-soft",
                )}
              >
                <input
                  type="radio"
                  name="monto"
                  value="otro"
                  checked={seleccion === "otro"}
                  onChange={() => setSeleccion("otro")}
                  className="accent-brand-green-deep size-4"
                />
                <span className="text-foreground text-sm font-semibold">Otro monto</span>
              </label>
            </fieldset>

            {seleccion === "otro" ? (
              <div className="mt-4 space-y-2">
                <Label htmlFor="otro-monto">Valor de tu donación (COP)</Label>
                <Input
                  id="otro-monto"
                  inputMode="numeric"
                  autoComplete="off"
                  placeholder="Ej. 35000"
                  value={otroMonto}
                  onChange={(e) => setOtroMonto(e.target.value)}
                  aria-invalid={otroMonto !== "" && !montoValido}
                  aria-describedby="otro-monto-ayuda"
                  className="h-11 text-base tabular-nums md:text-base"
                  autoFocus
                />
                <p
                  id="otro-monto-ayuda"
                  className={cn(
                    "text-sm",
                    otroMonto !== "" && !montoValido ? "text-destructive" : "text-muted-foreground",
                  )}
                >
                  Entre {formatCop(MONTO_MINIMO)} y {formatCop(MONTO_MAXIMO)}.
                </p>
              </div>
            ) : null}

            <div className="border-brand-green-deep mt-8 flex items-baseline justify-between gap-4 border-t pt-5">
              <span className="text-muted-foreground text-sm font-semibold">Total a donar</span>
              <span className="font-display text-brand-green-deep text-3xl tabular-nums">
                {montoValido ? formatCop(monto) : "—"}
              </span>
            </div>

            {error ? (
              <p
                role="alert"
                className="border-danger-border bg-danger-soft text-danger-deep mt-5 rounded-md border px-4 py-3 text-sm"
              >
                {error}
              </p>
            ) : null}

            <Button
              type="submit"
              variant="gold"
              size="lg"
              className="mt-6 h-12 w-full text-base"
              disabled={!montoValido || enviando}
            >
              {enviando ? (
                <Loader2 aria-hidden="true" strokeWidth={1.5} className="size-4 animate-spin" />
              ) : (
                <Lock aria-hidden="true" strokeWidth={1.5} className="size-4" />
              )}
              {enviando ? "Conectando con Wompi…" : "Donar con Wompi"}
            </Button>

            <p className="text-muted-foreground mt-4 text-sm leading-relaxed">
              Completarás el pago en Wompi, la pasarela de Bancolombia, con tarjeta, PSE o Nequi.
              FUNASF no ve ni guarda los datos de tu medio de pago.
            </p>
          </form>

          <aside className="space-y-10">
            <div>
              <h2 className="text-brand-green-deep text-xl">A dónde llega tu aporte</h2>
              <ul className="divide-border border-border mt-4 divide-y border-y">
                {programasSociales.map((programa) => (
                  <li key={programa.nombre} className="py-3">
                    <p className="text-foreground text-sm font-semibold">{programa.nombre}</p>
                    <p className="text-muted-foreground mt-0.5 text-sm">{programa.texto}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="text-brand-green-deep text-xl">Datos de la fundación</h2>
              <dl className="border-brand-green-deep mt-4 border-t">
                {datosFundacion.map(([etiqueta, valor]) => (
                  <div
                    key={etiqueta}
                    className="border-border flex justify-between gap-4 border-b py-2.5 text-sm"
                  >
                    <dt className="text-muted-foreground shrink-0">{etiqueta}</dt>
                    <dd className="text-foreground text-right font-medium tabular-nums">{valor}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div>
              <h2 className="text-brand-green-deep text-xl">Otras formas de aportar</h2>
              <p className="text-muted-foreground mt-2 text-sm leading-relaxed">
                Donaciones en especie, apadrinamiento de becas o convenios institucionales se
                coordinan directamente con la fundación.
              </p>
              <div className="mt-4 flex flex-col items-start gap-2">
                <a
                  href={toWhatsAppHref(
                    contacto.telefonoPrincipal,
                    "Hola FUNASF, quiero coordinar un aporte o donación.",
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-green-deep text-sm font-semibold underline-offset-4 hover:underline"
                >
                  Escribir por WhatsApp
                </a>
                <Link
                  to="/portal-informativo"
                  hash="alianzas"
                  className="text-brand-green-deep text-sm font-semibold underline-offset-4 hover:underline"
                >
                  Ver alianzas y voluntariado
                </Link>
              </div>
            </div>
          </aside>
        </div>
      </Section>
    </>
  );
}
