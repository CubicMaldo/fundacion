import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  useLocation,
  HeadContent,
  Scripts,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { SiteLayout } from "@/components/site/SiteLayout";
import { StudentPortalLayout } from "@/components/site/portal-estudiantil/StudentPortalLayout";
import { isStudentSubdomain } from "@/lib/subdomain";
import { AuthProvider } from "@/lib/auth-context";
import { SiteSettingsProvider } from "@/lib/site-settings-context";
import { Toaster } from "@/components/ui/sonner";
import { getOrganizationSchema, DEFAULT_OG_IMAGE, SITE_URL } from "@/lib/seo";

function NotFoundComponent() {
  return (
    <div className="bg-background flex min-h-[70dvh] items-center justify-center px-5 py-20">
      <div className="max-w-md text-center">
        <p className="text-brand-brown text-sm font-semibold tabular-nums">Error 404</p>
        <h1 className="text-brand-green-deep mt-2 text-4xl">Página no encontrada</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          La página que buscas no existe o fue movida.
        </p>
        <div className="mt-8">
          <Link
            to="/"
            className="bg-primary text-primary-foreground hover:bg-brand-green-deep inline-flex h-11 items-center justify-center rounded-md px-6 text-sm font-semibold transition-colors"
          >
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error, reset }: ErrorComponentProps) {
  console.error(error);
  useEffect(() => {
    reportLovableError(error, { source: "root error boundary" });
  }, [error]);

  return (
    <div className="bg-background flex min-h-[70dvh] items-center justify-center px-5 py-20">
      <div className="max-w-md text-center">
        <p className="text-destructive text-sm font-semibold">Error inesperado</p>
        <h1 className="text-brand-green-deep mt-2 text-4xl">No pudimos cargar esta sección</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          Ocurrió un problema al cargar el contenido. Intenta nuevamente o vuelve al inicio.
        </p>
        <div className="mt-8 flex justify-center gap-3">
          <button
            type="button"
            onClick={() => reset()}
            className="bg-primary text-primary-foreground hover:bg-brand-green-deep inline-flex h-11 cursor-pointer items-center justify-center rounded-md px-6 text-sm font-semibold transition-colors"
          >
            Reintentar
          </button>
          <Link
            to="/"
            className="border-primary/30 bg-background text-primary hover:bg-brand-green-soft inline-flex h-11 items-center justify-center rounded-md border px-6 text-sm font-semibold transition-colors"
          >
            Ir al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "FUNASF Colombia | Fundación Internacional Amigos Sin Fronteras" },
      {
        name: "description",
        content:
          "Fundación Internacional Amigos Sin Fronteras – FUNASF Colombia: educación, formación técnica laboral, becas de hasta el 90 %, emprendimiento y acción comunitaria.",
      },
      { name: "author", content: "FUNASF Colombia" },
      {
        property: "og:site_name",
        content: "FUNASF Colombia",
      },
      {
        property: "og:title",
        content: "FUNASF Colombia | Fundación Internacional Amigos Sin Fronteras",
      },
      {
        property: "og:description",
        content:
          "Portal oficial de FUNASF en Colombia. Programas de formación técnica y becas de hasta el 90 % en alianza con instituciones educativas.",
      },
      { property: "og:type", content: "website" },
      { property: "og:locale", content: "es_CO" },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: DEFAULT_OG_IMAGE },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "FUNASF — Porque la educación no tiene fronteras" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:image", content: DEFAULT_OG_IMAGE },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Karla:wght@400;500;600;700&family=Newsreader:ital,opsz,wght@0,6..72,400;0,6..72,500;0,6..72,600;0,6..72,700;1,6..72,400;1,6..72,600&display=swap",
      },
      { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" },
      { rel: "icon", href: "/favicon-32x32.png", type: "image/png", sizes: "32x32" },
      { rel: "icon", href: "/favicon-16x16.png", type: "image/png", sizes: "16x16" },
      { rel: "apple-touch-icon", href: "/apple-touch-icon.png", sizes: "180x180" },
      { rel: "shortcut icon", href: "/favicon.ico" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(getOrganizationSchema()),
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    if (typeof window !== "undefined" && "scrollRestoration" in window.history) {
      window.history.scrollRestoration = "manual";
    }
  }, []);

  useEffect(() => {
    if (hash) {
      const elementId = hash.replace(/^#/, "");
      const el = document.getElementById(elementId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth" });
      }
      return;
    }

    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [pathname, hash]);

  return null;
}

function serializeSearch(search: unknown): string {
  if (typeof search === "string") return search;
  if (search && typeof search === "object") {
    const params = new URLSearchParams();
    for (const [k, v] of Object.entries(search as Record<string, unknown>)) {
      if (v != null) params.set(k, String(v));
    }
    return params.toString();
  }
  return "";
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();
  const { pathname, search } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin") || pathname.startsWith("/docente");
  const [isStudentSub, setIsStudentSub] = useState(false);

  useEffect(() => {
    setIsStudentSub(isStudentSubdomain(undefined, serializeSearch(search)));
  }, [pathname, search]);

  const isStudentPortal = pathname.startsWith("/portal-estudiantil") || isStudentSub;

  return (
    <QueryClientProvider client={queryClient}>
      <SiteSettingsProvider>
        <AuthProvider>
          <ScrollToTop />
          <Toaster position="top-right" richColors />
          {isAdminRoute ? (
            <Outlet />
          ) : isStudentPortal ? (
            <StudentPortalLayout>
              {/* Dedicated Academic Intranet Layout */}
              <Outlet />
            </StudentPortalLayout>
          ) : (
            <SiteLayout>
              {/* Public Foundation Website Layout */}
              <Outlet />
            </SiteLayout>
          )}
        </AuthProvider>
      </SiteSettingsProvider>
    </QueryClientProvider>
  );
}
