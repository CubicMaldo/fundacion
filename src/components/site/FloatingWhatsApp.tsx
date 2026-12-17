import { useRouterState } from "@tanstack/react-router";
import { MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toWhatsAppHref } from "@/lib/format";

export function FloatingWhatsApp() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { settings } = useSiteSettings();

  if (
    pathname.startsWith("/admin") ||
    pathname.startsWith("/docente") ||
    pathname.startsWith("/portal-estudiantil") ||
    pathname === "/inscripcion"
  ) {
    return null;
  }

  const waUrl = toWhatsAppHref(
    settings.contacto.telefonoPrincipal,
    "Hola FUNASF, deseo recibir asesoría sobre las becas y los programas técnicos laborales.",
  );

  return (
    <div className="pointer-events-none sticky bottom-6 z-40 hidden h-0 justify-end px-6 sm:flex">
      <a
        href={waUrl}
        target="_blank"
        rel="noreferrer"
        aria-label="Escribir a FUNASF por WhatsApp"
        className="bg-brand-green-deep text-primary-foreground border-primary-foreground/20 hover:bg-brand-green focus-visible:ring-primary-foreground/80 pointer-events-auto inline-flex h-12 -translate-y-full items-center gap-2 rounded-md border px-4 text-sm font-semibold shadow-[var(--shadow-float)] transition-[background-color,box-shadow,transform] duration-150 ease-out focus-visible:ring-2 active:scale-[0.98]"
      >
        <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
        <span>WhatsApp</span>
      </a>
    </div>
  );
}
