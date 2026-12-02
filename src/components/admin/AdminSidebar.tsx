import { Link, useLocation } from "@tanstack/react-router";
import {
  BookOpen,
  ClipboardList,
  ExternalLink,
  GraduationCap,
  Image as ImageIcon,
  Inbox,
  LayoutDashboard,
  LogOut,
  Newspaper,
  Sliders,
  Users,
  X,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { EmblemSvg } from "@/components/site/Logo";

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

const navItems: NavItem[] = [
  { label: "Resumen", to: "/admin", icon: LayoutDashboard },
  { label: "Programas", to: "/admin/programas", icon: GraduationCap },
  { label: "Cursos y matrículas", to: "/admin/cursos", icon: BookOpen },
  { label: "Blog", to: "/admin/blog", icon: Newspaper },
  { label: "Galería", to: "/admin/galeria", icon: ImageIcon },
  { label: "Inscripciones", to: "/admin/inscripciones", icon: ClipboardList },
  { label: "Mensajes", to: "/admin/mensajes", icon: Inbox },
  { label: "Configuración", to: "/admin/configuracion", icon: Sliders },
  { label: "Usuarios", to: "/admin/usuarios", icon: Users, adminOnly: true },
];

export interface AdminSidebarProps {
  mobileOpen?: boolean | undefined;
  onCloseMobile?: (() => void) | undefined;
}

export function AdminSidebar({ mobileOpen = false, onCloseMobile }: AdminSidebarProps) {
  const { pathname } = useLocation();
  const { profile, role, isAdmin, signOut, isConfigured } = useAuth();

  const isCurrent = (to: string) => {
    if (to === "/admin") return pathname === "/admin";
    return pathname.startsWith(to);
  };

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          className="bg-foreground/40 fixed inset-0 z-40 md:hidden"
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "bg-sidebar text-sidebar-foreground border-border fixed inset-y-0 left-0 z-50 flex h-full w-64 flex-col border-r transition-transform duration-200 md:sticky md:top-0 md:h-screen md:shrink-0 md:translate-x-0",
          mobileOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
        {/* Cabecera Sidebar */}
        <div className="flex h-16 items-center justify-between border-b border-border px-4">
          <Link to="/admin" className="flex items-center gap-2.5">
            <span className="size-8 shrink-0">
              <EmblemSvg />
            </span>
            <span>
              <span className="font-display text-brand-green-deep block text-lg leading-tight">
                FUNASF
              </span>
              <span className="text-muted-foreground block text-xs">Panel administrativo</span>
            </span>
          </Link>
          {onCloseMobile && (
            <Button
              variant="ghost"
              size="icon"
              onClick={onCloseMobile}
              className="size-11 md:hidden"
              aria-label="Cerrar menú"
            >
              <X strokeWidth={1.5} className="size-5" />
            </Button>
          )}
        </div>

        <div className="border-border border-b px-4 py-4">
          <p className="truncate text-sm font-semibold">{profile?.nombre_completo || "Usuario"}</p>
          <p className="text-muted-foreground text-sm">
            {role === "admin" ? "Administrador" : "Editor"}
          </p>
          {!isConfigured && (
            <p className="text-warning-deep mt-2 text-sm">Modo local de demostración</p>
          )}
        </div>

        <nav className="flex-1 space-y-0.5 overflow-y-auto p-3" aria-label="Navegación del panel">
          {navItems
            .filter((item) => !item.adminOnly || isAdmin)
            .map((item) => {
              const active = isCurrent(item.to);
              const Icon = item.icon;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors",
                    active
                      ? "bg-background text-brand-green-deep font-semibold"
                      : "text-muted-foreground hover:bg-background/60 hover:text-foreground font-medium",
                  )}
                >
                  <Icon aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
        </nav>

        <div className="border-border space-y-0.5 border-t p-3">
          <a
            href="/"
            target="_blank"
            rel="noreferrer"
            className="text-muted-foreground hover:bg-background/60 hover:text-foreground flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors"
          >
            <ExternalLink aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
            Ver sitio web
          </a>
          <button
            type="button"
            onClick={() => signOut()}
            className="text-muted-foreground hover:bg-background/60 hover:text-destructive flex w-full items-center gap-3 rounded-md px-3 py-2.5 text-sm transition-colors"
          >
            <LogOut aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
            Cerrar sesión
          </button>
        </div>
      </aside>
    </>
  );
}
