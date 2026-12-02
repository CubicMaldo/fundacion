import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Calendar,
  FileText,
  GraduationCap,
  Laptop,
  Lock,
  LogOut,
  Mail,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/site/Logo";
import { org } from "@/data/funasf";
import { useAuth } from "@/lib/auth-context";
import { useLocationHash } from "@/hooks/useBrowserSubscriptions";
import { cn } from "@/lib/utils";

const PORTAL_TABS = [
  { hash: "#expediente", label: "Registro de notas", icon: GraduationCap },
  { hash: "#plataformas", label: "Aulas virtuales", icon: Laptop },
  { hash: "#tramites", label: "Trámites y certificados", icon: FileText },
  { hash: "#calendario", label: "Calendario académico", icon: Calendar },
] as const;

export function StudentPortalLayout({ children }: { children: React.ReactNode }) {
  const activeHash = useLocationHash("#expediente");
  const { user, profile, signOut } = useAuth();

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <header className="bg-background border-border sticky top-0 z-40 border-b">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link
            to="/portal-estudiantil"
            aria-label="Portal estudiantil FUNASF"
            className="flex items-center gap-3"
          >
            <Logo size="sm" showSubtitle={false} />
            <span aria-hidden="true" className="bg-border hidden h-6 w-px sm:block" />
            <span className="text-brand-green-deep hidden text-sm font-semibold sm:block">
              Portal estudiantil
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <a
              href="/"
              className="text-muted-foreground hover:text-brand-green-deep hidden items-center gap-1.5 text-sm font-medium transition-colors lg:inline-flex"
            >
              <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Volver a FUNASF
            </a>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden text-right sm:block">
                  <p className="text-sm leading-tight font-semibold">
                    {profile?.nombre_completo || "Estudiante"}
                  </p>
                  <p className="text-muted-foreground text-xs leading-tight">{user.email}</p>
                </div>
                <Button variant="outline" size="sm" onClick={() => signOut()}>
                  <LogOut aria-hidden="true" strokeWidth={1.5} />
                  <span className="hidden sm:inline">Cerrar sesión</span>
                  <span className="sr-only sm:hidden">Cerrar sesión</span>
                </Button>
              </div>
            ) : (
              <Button asChild size="sm">
                <Link
                  to="/admin/login"
                  search={{ portal: "estudiante", redirect: "/portal-estudiantil" }}
                >
                  Ingresar
                </Link>
              </Button>
            )}
          </div>
        </div>
      </header>

      <nav
        aria-label="Secciones del portal estudiantil"
        className="bg-background sticky top-16 z-30"
      >
        <div className="container-page flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none]">
          {PORTAL_TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeHash === tab.hash;
            return (
              <a
                key={tab.hash}
                href={tab.hash}
                aria-current={isActive ? "location" : undefined}
                className={cn(
                  "inline-flex shrink-0 items-center gap-2 border-b-2 py-3 text-sm font-medium transition-colors",
                  isActive
                    ? "border-brand-green-deep text-brand-green-deep"
                    : "text-muted-foreground hover:text-foreground border-transparent",
                )}
              >
                <Icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                {tab.label}
              </a>
            );
          })}
        </div>
      </nav>

      <main className="flex-1">{children}</main>

      <footer className="bg-surface border-border border-t py-8 text-sm">
        <div className="container-page flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-muted-foreground">
            <span className="text-brand-green-deep font-semibold">FUNASF</span> · Campus virtual y
            secretaría académica
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a
              href={`mailto:${org.correo}`}
              className="hover:text-brand-green-deep inline-flex items-center gap-1.5 font-medium transition-colors"
            >
              <Mail aria-hidden="true" strokeWidth={1.5} className="size-4" /> Soporte
            </a>
            <a
              href={`https://wa.me/57${org.telefonos[0]?.replace(/\D/g, "")}`}
              target="_blank"
              rel="noreferrer"
              className="hover:text-brand-green-deep inline-flex items-center gap-1.5 font-medium transition-colors"
            >
              <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" /> WhatsApp
            </a>
            <Link
              to="/admin/login"
              className="text-muted-foreground hover:text-brand-green-deep inline-flex items-center gap-1.5 transition-colors"
            >
              <Lock aria-hidden="true" strokeWidth={1.5} className="size-4" /> Panel administrativo
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
