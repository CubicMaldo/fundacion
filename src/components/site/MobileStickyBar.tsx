import { Link, useRouterState } from "@tanstack/react-router";
import { GraduationCap, MessageCircle } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toWhatsAppHref } from "@/lib/format";

export function MobileStickyBar() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const { settings } = useSiteSettings();

  if (
    pathname === "/inscripcion" ||
    pathname === "/contacto" ||
    pathname.startsWith("/donar") ||
    pathname.startsWith("/portal-estudiantil") ||
    pathname.startsWith("/docente") ||
    pathname.startsWith("/admin")
  ) {
    return null;
  }

  const isProgramaDetail = pathname.startsWith("/programas/") && pathname !== "/programas/";
  const programaSlug = isProgramaDetail
    ? pathname.replace("/programas/", "").split("/")[0]
    : undefined;

  const waHref = toWhatsAppHref(settings.contacto.telefonoPrincipal);

  return (
    <aside
      aria-label="Acciones rápidas para móvil"
      className="border-border bg-background fixed inset-x-0 bottom-0 z-40 block border-t px-3 py-2.5 sm:hidden"
    >
      <div className="flex items-center gap-2">
        <a
          href={waHref}
          target="_blank"
          rel="noreferrer"
          aria-label="Contactar por WhatsApp"
          className="border-input bg-card text-foreground active:bg-surface flex h-11 items-center justify-center gap-1.5 rounded-md border px-3.5 text-sm font-semibold transition-colors"
        >
          <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
          <span>WhatsApp</span>
        </a>

        <Link
          to="/inscripcion"
          {...(programaSlug ? { search: { programa: programaSlug } } : {})}
          className="bg-brand-green-deep text-primary-foreground active:bg-brand-green flex h-11 flex-1 items-center justify-center gap-2 rounded-md px-4 text-sm font-semibold transition-[background-color,transform] duration-150 active:scale-[0.98]"
        >
          <GraduationCap aria-hidden="true" strokeWidth={1.5} className="size-4" />
          <span>{programaSlug ? "Postularme a esta beca" : "Postularme a beca"}</span>
        </Link>
      </div>
    </aside>
  );
}
