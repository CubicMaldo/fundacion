import { useState, type ReactNode } from "react";
import { Link, useNavigate, type LinkProps } from "@tanstack/react-router";
import {
  BookOpen,
  LogOut,
  ShieldCheck,
  Menu,
  X,
  ExternalLink,
  ChevronRight,
  KeyRound,
  Save,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useRequireRole } from "@/hooks/useRequireRole";
import { Logo } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";

interface DocenteLayoutProps {
  children: ReactNode;
  title?: string;
  subtitle?: string;
  breadcrumbs?: Array<{ label: string; to?: LinkProps["to"] }>;
}

export function DocenteLayout({ children, title, subtitle, breadcrumbs }: DocenteLayoutProps) {
  const { user, profile, isDocente, isAdmin, signOut, isLoading, updateOwnAccount } = useAuth();
  const navigate = useNavigate();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [cuentaOpen, setCuentaOpen] = useState(false);
  const [nombreCuenta, setNombreCuenta] = useState("");
  const [telefonoCuenta, setTelefonoCuenta] = useState("");
  const [passwordCuenta, setPasswordCuenta] = useState("");
  const [guardandoCuenta, setGuardandoCuenta] = useState(false);

  const abrirModalCuenta = () => {
    setNombreCuenta(profile?.nombre_completo || "");
    setTelefonoCuenta(profile?.telefono || "");
    setPasswordCuenta("");
    setCuentaOpen(true);
  };

  const handleGuardarCuenta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordCuenta.trim() && passwordCuenta.trim().length < 6) {
      toast.error("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setGuardandoCuenta(true);
    const res = await updateOwnAccount({
      nombre_completo: nombreCuenta.trim() || undefined,
      telefono: telefonoCuenta.trim(),
      password: passwordCuenta.trim() || undefined,
    });
    setGuardandoCuenta(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Datos de cuenta docente actualizados correctamente.");
      setCuentaOpen(false);
      setPasswordCuenta("");
    }
  };

  useRequireRole("docente");

  if (isLoading) {
    return (
      <div
        role="status"
        className="bg-background text-muted-foreground flex min-h-screen items-center justify-center gap-3 text-sm"
      >
        <Loader2 aria-hidden="true" className="text-brand-green size-5 animate-spin" />
        Cargando el portal docente…
      </div>
    );
  }

  if (!user || (!isDocente && !isAdmin)) {
    return null;
  }

  const cerrarSesion = async () => {
    await signOut();
    navigate({ to: "/admin/login" });
  };

  return (
    <div className="bg-background text-foreground flex min-h-screen flex-col">
      <header className="bg-background border-border sticky top-0 z-30 border-b">
        <div className="container-page flex h-16 items-center justify-between gap-4">
          <Link
            to="/docente"
            aria-label="Portal docente FUNASF"
            className="flex items-center gap-3"
          >
            <Logo size="sm" showSubtitle={false} />
            <span aria-hidden="true" className="bg-border hidden h-6 w-px sm:block" />
            <span className="text-brand-green-deep hidden text-sm font-semibold sm:block">
              Portal docente
            </span>
          </Link>

          <nav aria-label="Cuenta docente" className="hidden items-center gap-1 md:flex">
            <Link
              to="/docente"
              className="hover:bg-surface rounded-md px-3 py-2 text-sm font-medium transition-colors"
            >
              Mis cursos
            </Link>
            {isAdmin && (
              <Link
                to="/admin"
                className="hover:bg-surface inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-sm font-medium transition-colors"
              >
                <ShieldCheck aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Panel administrativo
              </Link>
            )}
            <span aria-hidden="true" className="bg-border mx-2 h-6 w-px" />
            <button
              type="button"
              onClick={abrirModalCuenta}
              className="hover:bg-surface rounded-md px-3 py-1.5 text-left transition-colors"
              title="Configurar perfil y contraseña"
            >
              <span className="block text-sm leading-tight font-semibold">
                {profile?.nombre_completo || "Docente"}
              </span>
              <span className="text-muted-foreground block text-xs leading-tight">
                {profile?.usuario ? `@${profile.usuario}` : user.email}
              </span>
            </button>
            <Button variant="ghost" size="sm" onClick={cerrarSesion}>
              <LogOut aria-hidden="true" strokeWidth={1.5} />
              Salir
            </Button>
          </nav>

          <Button
            variant="ghost"
            size="icon"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="size-11 md:hidden"
            aria-label={mobileMenuOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? (
              <X strokeWidth={1.5} className="size-5" />
            ) : (
              <Menu strokeWidth={1.5} className="size-5" />
            )}
          </Button>
        </div>

        {mobileMenuOpen && (
          <div className="border-border bg-background border-t md:hidden">
            <div className="container-page space-y-1 py-4">
              <div className="border-border mb-2 border-b pb-3">
                <p className="text-sm font-semibold">{profile?.nombre_completo || "Docente"}</p>
                <p className="text-muted-foreground text-sm">{user.email}</p>
              </div>
              <Link
                to="/docente"
                onClick={() => setMobileMenuOpen(false)}
                className="hover:bg-surface flex items-center gap-2 rounded-md px-2 py-2.5 text-sm font-medium"
              >
                <BookOpen aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Mis cursos
              </Link>
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  abrirModalCuenta();
                }}
                className="hover:bg-surface flex w-full items-center gap-2 rounded-md px-2 py-2.5 text-left text-sm font-medium"
              >
                <KeyRound aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Mi cuenta y contraseña
              </button>
              {isAdmin && (
                <Link
                  to="/admin"
                  onClick={() => setMobileMenuOpen(false)}
                  className="hover:bg-surface flex items-center gap-2 rounded-md px-2 py-2.5 text-sm font-medium"
                >
                  <ShieldCheck aria-hidden="true" strokeWidth={1.5} className="size-4" />
                  Panel administrativo
                </Link>
              )}
              <Link
                to="/"
                onClick={() => setMobileMenuOpen(false)}
                className="text-muted-foreground hover:bg-surface flex items-center gap-2 rounded-md px-2 py-2.5 text-sm"
              >
                <ExternalLink aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Sitio web institucional
              </Link>
              <div className="border-border mt-2 border-t pt-3">
                <Button variant="outline" size="sm" onClick={cerrarSesion} className="w-full">
                  <LogOut aria-hidden="true" strokeWidth={1.5} />
                  Cerrar sesión
                </Button>
              </div>
            </div>
          </div>
        )}
      </header>

      {breadcrumbs && breadcrumbs.length > 0 && (
        <nav aria-label="Ruta" className="border-border text-muted-foreground border-b text-sm">
          <ol className="container-page flex items-center gap-1.5 overflow-x-auto py-2.5">
            <li>
              <Link to="/docente" className="hover:text-brand-green-deep">
                Docente
              </Link>
            </li>
            {breadcrumbs.map((crumb, idx) => (
              <li key={idx} className="flex shrink-0 items-center gap-1.5">
                <ChevronRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                {crumb.to ? (
                  <Link to={crumb.to} className="hover:text-brand-green-deep">
                    {crumb.label}
                  </Link>
                ) : (
                  <span aria-current="page" className="text-foreground font-medium">
                    {crumb.label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}

      <main className="container-page flex-1 py-8 md:py-12">
        {(title || subtitle) && (
          <div className="mb-8 md:mb-10">
            {title && <h1 className="text-brand-green-deep text-3xl md:text-4xl">{title}</h1>}
            {subtitle && <p className="text-muted-foreground mt-3 max-w-3xl">{subtitle}</p>}
          </div>
        )}
        {children}
      </main>

      <footer className="bg-surface border-border border-t py-6 text-sm">
        <div className="container-page text-muted-foreground flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>
            <span className="text-brand-green-deep font-semibold">FUNASF</span> · Gestión académica
          </span>
          <span>
            Soporte académico:{" "}
            <a
              href="mailto:academico@funasf.org"
              className="text-brand-green-deep underline underline-offset-4"
            >
              academico@funasf.org
            </a>
          </span>
        </div>
      </footer>

      {/* Modal Mi cuenta y contraseña */}
      <Dialog open={cuentaOpen} onOpenChange={setCuentaOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleGuardarCuenta} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Mi cuenta docente</DialogTitle>
              <DialogDescription>
                Actualiza tus datos de contacto o cambia tu contraseña de acceso al portal.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl bg-surface border border-border p-3 text-sm space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Usuario / Documento:</span>
                <span className="font-mono font-semibold text-foreground">
                  {profile?.usuario || profile?.documento || user.email}
                </span>
              </div>
              {profile?.documento && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Documento:</span>
                  <span className="font-mono text-foreground">{profile.documento}</span>
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Nombre completo</Label>
              <Input
                value={nombreCuenta}
                onChange={(e) => setNombreCuenta(e.target.value)}
                required
                className="text-sm"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Teléfono / WhatsApp</Label>
              <Input
                value={telefonoCuenta}
                onChange={(e) => setTelefonoCuenta(e.target.value)}
                placeholder="Ej. +57 300 000 0000"
                className="text-sm"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-surface-strong">
              <Label className="text-sm font-semibold flex items-center gap-1.5">
                <KeyRound className="size-3.5 text-warning-deep" />
                Nueva contraseña (opcional)
              </Label>
              <Input
                type="password"
                value={passwordCuenta}
                onChange={(e) => setPasswordCuenta(e.target.value)}
                placeholder="Dejar en blanco para mantener la actual"
                className="text-sm font-mono"
              />
              <p className="text-sm text-muted-foreground">
                Mínimo 6 caracteres. Si la cambias, úsala en tu próximo inicio de sesión.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCuentaOpen(false)}
                className="text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={guardandoCuenta}
                className="text-sm font-semibold"
              >
                {guardandoCuenta ? (
                  <Loader2 className="size-3.5 animate-spin mr-1" />
                ) : (
                  <Save className="size-3.5 mr-1" />
                )}
                Guardar cambios
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
