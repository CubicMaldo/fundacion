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
    <a
      href={waUrl}
      target="_blank"
      rel="noreferrer"
      aria-label="Escribir a FUNASF por WhatsApp"
      className="bg-brand-green-deep text-primary-foreground hover:bg-brand-green fixed right-6 bottom-6 z-40 hidden h-12 items-center gap-2 rounded-md px-4 text-sm font-semibold shadow-[var(--shadow-lift)] transition-[background-color,transform] duration-150 active:scale-[0.98] sm:inline-flex"
    >
      <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
      <span>WhatsApp</span>
    </a>
  );
}
