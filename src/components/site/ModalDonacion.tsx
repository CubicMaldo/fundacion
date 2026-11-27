import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { Heart, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toWhatsAppHref } from "@/lib/format";

interface ModalDonacionProps {
  triggerButton?: ReactNode;
}

export function ModalDonacion({ triggerButton }: ModalDonacionProps) {
  const [open, setOpen] = useState(false);
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;

  const waUrl = toWhatsAppHref(
    contacto.telefonoPrincipal,
    "Hola FUNASF, deseo recibir información oficial para realizar un aporte o donación institucional.",
  );

  const datosRUT = [
    ["Razón social", org.razonSocial],
    ["Sigla", org.sigla],
    ["NIT", org.nit],
    ["Domicilio", `${org.direccionPrincipal}, ${org.ciudadPrincipal}`],
    ["Correo oficial", org.correo],
  ] as const;

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {triggerButton || (
          <Button variant="gold">
            <Heart aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Donar
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="bg-background sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-display text-brand-green-deep text-2xl font-medium">
            Haz un aporte a FUNASF
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-sm leading-relaxed">
            Los aportes solidarios se gestionan directamente con la coordinación de la fundación
            bajo personería jurídica registrada en Colombia.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 pt-2">
          <dl className="border-brand-green-deep border-t">
            {datosRUT.map(([etiqueta, valor]) => (
              <div
                key={etiqueta}
                className="border-border flex justify-between gap-4 border-b py-2.5 text-sm"
              >
                <dt className="text-muted-foreground shrink-0">{etiqueta}</dt>
                <dd className="text-foreground text-right font-medium tabular-nums">{valor}</dd>
              </div>
            ))}
          </dl>

          <p className="text-muted-foreground text-sm leading-relaxed">
            Escríbenos por WhatsApp para recibir orientación sobre aportes solidarios,
            apadrinamiento de becas, donaciones en especie o convenios institucionales.
          </p>

          <div className="space-y-2.5">
            <Button asChild variant="gold" size="lg" className="w-full">
              <a href={waUrl} target="_blank" rel="noopener noreferrer">
                <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Coordinar aporte por WhatsApp
              </a>
            </Button>
            <Button variant="outline" asChild className="w-full" onClick={() => setOpen(false)}>
              <Link to="/portal-informativo" hash="alianzas">
                Ver opciones de alianzas y voluntariado
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
