import type { ReactNode } from "react";
import { useRouterState } from "@tanstack/react-router";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { MobileStickyBar } from "./MobileStickyBar";
import { FloatingWhatsApp } from "./FloatingWhatsApp";
import { cn } from "@/lib/utils";

export function SiteLayout({ children }: { children: ReactNode }) {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const hasMobileStickyBar =
    pathname !== "/inscripcion" &&
    pathname !== "/contacto" &&
    !pathname.startsWith("/portal-estudiantil") &&
    !pathname.startsWith("/docente") &&
    !pathname.startsWith("/admin");

  return (
    <div className={cn("flex min-h-screen flex-col", hasMobileStickyBar && "pb-14 sm:pb-0")}>
      <a
        href="#contenido"
        className="bg-primary text-primary-foreground sr-only rounded-md px-4 py-2 focus:not-sr-only focus:m-3 focus:self-start"
      >
        Ir al contenido principal
      </a>
      <Header />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <FloatingWhatsApp />
      <Footer />
      <MobileStickyBar />
    </div>
  );
}
