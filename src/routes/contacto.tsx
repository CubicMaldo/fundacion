import { useState, type FormEvent } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { CheckCircle2, Loader2 } from "lucide-react";
import { PageHero } from "@/components/site/PageHero";
import { Section, SectionHeading } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSiteSettings } from "@/lib/site-settings-context";
import { formatColPhoneDisplay, toTelHref, toWhatsAppHref } from "@/lib/format";
import { enviarMensajeContacto } from "@/services/api";
import { createSeoMeta, getBreadcrumbSchema, SITE_URL } from "@/lib/seo";

export const Route = createFileRoute("/contacto")({
  head: () =>
    createSeoMeta({
      title: "Contacto | FUNASF Colombia — Líneas de Orientación y Sede Cali",
      description:
        "Canales oficiales de FUNASF Colombia. Comunícate por WhatsApp (+57 313 577 9384), correo o en nuestra sede en Cali para orientación sobre programas técnicos, becas de hasta 90 % y alianzas.",
      canonicalPath: "/contacto",
      keywords:
        "Contacto FUNASF, FUNASF Colombia, teléfono FUNASF +57 313 577 9384, sede FUNASF Cali, orientación becas FUNASF Colombia",
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Contacto", path: "/contacto" },
        ]),
        {
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Canales de Contacto Oficial, FUNASF",
          url: `${SITE_URL}/contacto`,
          description:
            "Líneas de atención telefónica, WhatsApp, correo electrónico y formulario de inscripción de la Fundación Internacional Amigos Sin Fronteras.",
        },
      ],
    }),
  component: Contacto,
});

function Contacto() {
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;
  const telefonoPrincipal = contacto.telefonoPrincipal;
  const waHref = toWhatsAppHref(telefonoPrincipal);

  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState("");
  const [asunto, setAsunto] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [websiteEmpresa, setWebsiteEmpresa] = useState("");
  const [aceptaHabeasData, setAceptaHabeasData] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviadoExito, setEnviadoExito] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!aceptaHabeasData) {
      setErrorMsg(
        "Debes autorizar el tratamiento de datos personales conforme a la Ley 1581 de 2012 para enviar tu consulta.",
      );
      return;
    }

    setEnviando(true);
    setErrorMsg(null);

    const res = await enviarMensajeContacto({
      nombre,
      correo,
      telefono: telefono || undefined,
      asunto,
      mensaje,
      website_empresa: websiteEmpresa || undefined,
    });

    setEnviando(false);
    if (res.ok) {
      setEnviadoExito(true);
      setNombre("");
      setCorreo("");
      setTelefono("");
      setAsunto("");
      setMensaje("");
      setWebsiteEmpresa("");
      setAceptaHabeasData(false);
    } else {
      setErrorMsg(res.error || "No se pudo enviar el mensaje. Intenta comunicarte por WhatsApp.");
    }
  };

  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: "Contacto" }]}
        title="Una oportunidad puede comenzar con una conversación"
        description="Estamos para orientarte sobre nuestros programas, becas, voluntariado y alianzas."
      />

      <Section>
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.35fr] lg:gap-16">
          <SectionHeading
            title="Canales de atención"
            description="Elige el canal que te resulte más cómodo para comunicarte con la Fundación."
          />

          <dl className="grid gap-x-10 sm:grid-cols-2">
            <div className="border-brand-green-deep border-t py-6">
              <dt className="font-display text-brand-green-deep text-2xl">WhatsApp</dt>
              <dd className="mt-2">
                <a
                  href={waHref}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground hover:text-brand-green-deep text-base font-medium tabular-nums underline-offset-4 hover:underline"
                >
                  {formatColPhoneDisplay(telefonoPrincipal)}
                </a>
                <p className="text-muted-foreground mt-1 text-sm">
                  Orientación directa de admisiones y becas.
                </p>
              </dd>
            </div>

            <div className="border-brand-green-deep border-t py-6">
              <dt className="font-display text-brand-green-deep text-2xl">Correo electrónico</dt>
              <dd className="mt-2">
                <a
                  href={`mailto:${org.correo}`}
                  className="text-foreground hover:text-brand-green-deep text-base font-medium underline-offset-4 hover:underline"
                >
                  {org.correo}
                </a>
                <p className="text-muted-foreground mt-1 text-sm">
                  Convenios, donaciones, voluntariado y consultas formales.
                </p>
              </dd>
            </div>

            <div className="border-brand-green-deep border-t py-6">
              <dt className="font-display text-brand-green-deep text-2xl">Líneas telefónicas</dt>
              <dd className="mt-2 space-y-1.5">
                {org.telefonos.map((t) => (
                  <a
                    key={t}
                    href={toTelHref(t)}
                    className="text-foreground hover:text-brand-green-deep block text-sm font-medium tabular-nums underline-offset-4 hover:underline"
                  >
                    {formatColPhoneDisplay(t)}
                  </a>
                ))}
              </dd>
            </div>

            <div className="border-brand-green-deep border-t py-6">
              <dt className="font-display text-brand-green-deep text-2xl">Instagram</dt>
              <dd className="mt-2">
                <a
                  href={org.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-foreground hover:text-brand-green-deep text-base font-medium underline-offset-4 hover:underline"
                >
                  {org.instagram}
                </a>
                <p className="text-muted-foreground mt-1 text-sm">
                  Novedades, convocatorias y jornadas comunitarias.
                </p>
              </dd>
            </div>
          </dl>
        </div>
      </Section>

      <Section tone="surface">
        <div className="grid gap-12 lg:grid-cols-[0.85fr_1.35fr] lg:gap-16">
          <SectionHeading
            title="Envíanos un mensaje"
            description="Déjanos tu consulta y nuestro equipo se pondrá en contacto contigo."
          />

          <div className="border-brand-green-deep border-t-2 pt-6">
            {enviadoExito ? (
              <div className="space-y-4 py-6">
                <div className="text-brand-green-deep inline-flex items-center gap-2 text-sm font-semibold">
                  <CheckCircle2 aria-hidden="true" strokeWidth={1.5} className="size-5" />
                  <span>Mensaje recibido</span>
                </div>
                <h3 className="font-display text-brand-green-deep text-3xl">
                  Tu mensaje fue enviado
                </h3>
                <p className="text-muted-foreground max-w-md text-base leading-relaxed">
                  Gracias por escribirnos. Tu consulta ingresó al buzón institucional y te
                  responderemos pronto.
                </p>
                <Button variant="outline" onClick={() => setEnviadoExito(false)} className="mt-2">
                  Enviar otro mensaje
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div className="hidden" aria-hidden="true">
                  <input
                    type="text"
                    name="website_empresa"
                    tabIndex={-1}
                    autoComplete="off"
                    value={websiteEmpresa}
                    onChange={(e) => setWebsiteEmpresa(e.target.value)}
                  />
                </div>

                {errorMsg ? (
                  <div
                    role="alert"
                    className="border-danger-border bg-danger-soft text-danger-deep rounded-md border p-3.5 text-sm"
                  >
                    {errorMsg}
                  </div>
                ) : null}

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="form-nombre" className="text-sm font-semibold">
                      Nombre completo <span aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="form-nombre"
                      value={nombre}
                      onChange={(e) => setNombre(e.target.value)}
                      placeholder="Tu nombre y apellidos"
                      required
                      className="bg-card h-11"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="form-correo" className="text-sm font-semibold">
                      Correo electrónico <span aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="form-correo"
                      type="email"
                      value={correo}
                      onChange={(e) => setCorreo(e.target.value)}
                      placeholder="nombre@correo.com"
                      required
                      className="bg-card h-11"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="form-telefono" className="text-sm font-semibold">
                      Teléfono o WhatsApp (opcional)
                    </Label>
                    <Input
                      id="form-telefono"
                      type="tel"
                      value={telefono}
                      onChange={(e) => setTelefono(e.target.value)}
                      placeholder="Ej. +57 313 577 9384"
                      className="bg-card h-11 tabular-nums"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="form-asunto" className="text-sm font-semibold">
                      Asunto <span aria-hidden="true">*</span>
                    </Label>
                    <Input
                      id="form-asunto"
                      value={asunto}
                      onChange={(e) => setAsunto(e.target.value)}
                      placeholder="Consulta sobre becas, programas o alianzas"
                      required
                      className="bg-card h-11"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="form-mensaje" className="text-sm font-semibold">
                    Mensaje <span aria-hidden="true">*</span>
                  </Label>
                  <Textarea
                    id="form-mensaje"
                    value={mensaje}
                    onChange={(e) => setMensaje(e.target.value)}
                    placeholder="Cuéntanos en qué podemos orientarte"
                    rows={4}
                    required
                    className="bg-card"
                  />
                </div>

                <div className="flex items-start gap-3 pt-1">
                  <Checkbox
                    id="habeas-data-contacto"
                    checked={aceptaHabeasData}
                    onCheckedChange={(checked) => setAceptaHabeasData(checked === true)}
                    className="mt-0.5"
                  />
                  <label
                    htmlFor="habeas-data-contacto"
                    className="text-muted-foreground cursor-pointer text-sm leading-snug select-none"
                  >
                    Autorizo a FUNASF el tratamiento de mis datos personales para responder mi
                    consulta conforme a la{" "}
                    <Link
                      to="/tratamiento-datos"
                      target="_blank"
                      className="text-brand-green-deep font-semibold underline underline-offset-4"
                    >
                      Ley 1581 de 2012 y la Política de Privacidad
                    </Link>
                    . *
                  </label>
                </div>

                <div className="pt-2">
                  <Button type="submit" disabled={enviando} size="lg" className="h-12 px-8">
                    {enviando ? (
                      <>
                        <Loader2 aria-hidden="true" className="size-4 animate-spin" />
                        Enviando...
                      </>
                    ) : (
                      "Enviar mensaje"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      </Section>

      <Section>
        <div className="border-brand-green-deep flex flex-col gap-6 border-t-2 pt-10 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-brand-green text-sm font-semibold">Sede principal</p>
            <h2 className="text-brand-green-deep mt-1 text-3xl">Cali, Valle del Cauca</h2>
            <p className="text-muted-foreground mt-2 text-base">{org.direccionPrincipal}</p>
          </div>
          <Button asChild size="lg" variant="gold">
            <Link to="/inscripcion">Postularme a beca</Link>
          </Button>
        </div>
      </Section>
    </>
  );
}
