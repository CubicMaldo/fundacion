import { Link } from "@tanstack/react-router";
import { ExternalLink, Mail, MessageCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSiteSettings } from "@/lib/site-settings-context";
import { formatColPhoneDisplay, toTelHref, toWhatsAppHref } from "@/lib/format";
import type { InfoContactoPost } from "@/services/api";

export interface BlogContactoDirectoProps {
  contacto?: InfoContactoPost | null | undefined;
  postTitulo: string;
}

export function BlogContactoDirecto({ contacto, postTitulo }: BlogContactoDirectoProps) {
  const { settings } = useSiteSettings();

  if (contacto && contacto.activo === false) {
    return null;
  }

  const tituloBloque = contacto?.titulo || "Orientación y admisiones FUNASF";
  const descBloque =
    contacto?.descripcion ||
    "¿Te interesa este programa o deseas postularte a una beca? Nuestro equipo te acompaña en cada paso.";

  const waTelefono = contacto?.whatsapp || settings.contacto.telefonoPrincipal;
  const waMensaje =
    contacto?.mensajeWhatsapp ||
    `Hola FUNASF, estuve leyendo el artículo "${postTitulo}" y me gustaría recibir más información.`;
  const waHref = toWhatsAppHref(waTelefono, waMensaje);

  const telBloque = contacto?.telefono || settings.contacto.telefonoPrincipal;
  const correoBloque = contacto?.correo || settings.org.correo;
  const enlaceExterno = contacto?.enlacePostulacion;

  return (
    <section className="border-brand-green-deep bg-surface my-12 border-t-2 p-6 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="max-w-xl space-y-2">
          <p className="text-brand-green-deep text-sm font-semibold">Orientación directa</p>
          <h3 className="font-display text-brand-green-deep text-2xl">{tituloBloque}</h3>
          <p className="text-muted-foreground text-sm leading-relaxed">{descBloque}</p>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row lg:flex-col">
          <Button asChild variant="gold">
            <a href={waHref} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Escribir por WhatsApp
            </a>
          </Button>

          {enlaceExterno ? (
            <Button asChild variant="outline">
              <a href={enlaceExterno} target="_blank" rel="noreferrer">
                <ExternalLink aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Formulario externo
              </a>
            </Button>
          ) : (
            <Button asChild variant="outline">
              <Link to="/inscripcion">Postularme a beca</Link>
            </Button>
          )}
        </div>
      </div>

      <div className="border-border text-muted-foreground mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 border-t pt-5 text-sm">
        <a
          href={toTelHref(telBloque)}
          className="hover:text-brand-green-deep inline-flex items-center gap-2 tabular-nums transition-colors"
        >
          <Phone aria-hidden="true" strokeWidth={1.5} className="size-4" />
          <span>{formatColPhoneDisplay(telBloque)}</span>
        </a>
        <a
          href={`mailto:${correoBloque}`}
          className="hover:text-brand-green-deep inline-flex items-center gap-2 transition-colors"
        >
          <Mail aria-hidden="true" strokeWidth={1.5} className="size-4" />
          <span>{correoBloque}</span>
        </a>
      </div>
    </section>
  );
}
