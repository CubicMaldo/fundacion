import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  GraduationCap,
  LifeBuoy,
  Loader2,
  Lock,
  Mail,
  Shield,
  User,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { useAuth, type UserRole } from "@/lib/auth-context";
import { createSeoMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Logo } from "@/components/site/Logo";
import { whatsappLink } from "@/data/funasf";

export interface AdminLoginSearch {
  portal?: string;
  redirect?: string;
  reason?: string;
}

export const Route = createFileRoute("/admin/login")({
  validateSearch: (search: Record<string, unknown>): AdminLoginSearch => {
    const res: AdminLoginSearch = {};
    if (typeof search["portal"] === "string") res.portal = search["portal"];
    if (typeof search["redirect"] === "string") res.redirect = search["redirect"];
    if (typeof search["reason"] === "string") res.reason = search["reason"];
    return res;
  },
  head: () =>
    createSeoMeta({
      title: "Acceso al Sistema y Portales Académicos | FUNASF",
      noindex: true,
      canonicalPath: "/admin/login",
    }),
  component: AdminLogin,
});

function AdminLogin() {
  const search = Route.useSearch();
  const initialPortal =
    search.portal === "docente" || search.redirect?.startsWith("/docente")
      ? "docente"
      : search.portal === "estudiante" || search.redirect === "/portal-estudiantil"
        ? "estudiante"
        : "admin";

  const [activeTab, setActiveTab] = useState<"estudiante" | "docente" | "admin">(initialPortal);
  const { user, role, signIn, signOut, isLoading, isConfigured } = useAuth();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Redirección inteligente según el rol autenticado
  useEffect(() => {
    if (!isLoading && user && role) {
      if (search.redirect && search.redirect !== "/admin/login") {
        navigate({ to: search.redirect as any });
        return;
      }

      if (role === "docente") {
        navigate({ to: "/docente" });
      } else if (role === "estudiante") {
        navigate({ to: "/portal-estudiantil" });
      } else if (role === "admin" || role === "editor") {
        navigate({ to: "/admin" });
      }
    }
  }, [user, role, isLoading, navigate, search.redirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await signIn(identifier, password, activeTab);
      if (result.error) {
        setErrorMessage(result.error);
      }
      // La redirección ocurrirá reactivamente en el useEffect una vez cargado el perfil
    } catch (err) {
      setErrorMessage((err as Error).message || "Error al iniciar sesión");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-surface-strong/60 px-4 py-10">
      <div className="w-full max-w-md">
        {/* Enlace para volver */}
        <div className="mb-5 flex items-center justify-between text-xs">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            <ArrowLeft className="size-3.5" />
            Volver al portal principal
          </Link>
          <span className="text-muted-foreground">Campus FUNASF</span>
        </div>

        {/* Tarjeta de Login */}
        <div className="overflow-hidden rounded-xl border border-border/90 bg-white shadow-xl">
          {/* Encabezado contextual */}
          <div className="border-b border-success-deep/20 bg-linear-to-br from-success-deep via-success-deep to-success-deep p-6 sm:p-7 text-center text-white">
            <Logo variant="vertical" invert size="md" showSubtitle className="mx-auto" />
            <p className="mt-2 text-xs text-success-border/90 font-medium">
              Intranet & Servicios Académicos Oficiales
            </p>
          </div>

          {/* Selector de Pestaña de Acceso (Estudiante / Docente / Admin) */}
          <div className="grid grid-cols-3 border-b border-border bg-surface/70 p-1.5 gap-1 text-xs">
            <button
              type="button"
              onClick={() => {
                setActiveTab("estudiante");
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl font-bold transition-all ${
                activeTab === "estudiante"
                  ? "bg-white text-success-deep border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <GraduationCap className="size-3.5 text-success" />
              <span>Estudiantes</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("docente");
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl font-bold transition-all ${
                activeTab === "docente"
                  ? "bg-white text-success-deep border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <BookOpen className="size-3.5 text-success" />
              <span>Docentes</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab("admin");
                setErrorMessage(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2 px-1 rounded-xl font-bold transition-all ${
                activeTab === "admin"
                  ? "bg-white text-success-deep border border-border/80"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Shield className="size-3.5 text-success" />
              <span>Administrativo</span>
            </button>
          </div>

          {/* Formulario */}
          <div className="p-6 sm:p-8">
            {/* Aviso Contextual por Tipo de Portal */}
            {activeTab === "estudiante" && (
              <div className="mb-5 rounded-xl border border-success-border bg-success-soft/70 p-3.5 text-xs text-success-deep leading-relaxed">
                <p className="font-bold text-success-deep flex items-center gap-1.5">
                  <GraduationCap className="size-3.5 text-success" />
                  Portal Estudiantil
                </p>
                <p className="mt-1 text-success-deep">
                  Ingresa con tu <strong>usuario</strong> o <strong>correo registrado</strong>. Tu
                  contraseña inicial corresponde a tu documento de identidad (o la asignada por
                  coordinación).
                </p>
              </div>
            )}

            {activeTab === "docente" && (
              <div className="mb-5 rounded-xl border border-info-border bg-info-soft/70 p-3.5 text-xs text-info-deep leading-relaxed">
                <p className="font-bold text-info-deep flex items-center gap-1.5">
                  <BookOpen className="size-3.5 text-info" />
                  Módulo Docente
                </p>
                <p className="mt-1 text-info-deep">
                  Acceso exclusivo para docentes FUNASF: gestiona mallas de evaluación, asienta
                  notas parciales y emite actas de cierre.
                </p>
              </div>
            )}

            {activeTab === "admin" && (
              <div className="mb-5 rounded-xl border border-warning-border bg-warning-soft/70 p-3.5 text-xs text-warning-deep leading-relaxed">
                <p className="font-bold text-warning-deep flex items-center gap-1.5">
                  <Shield className="size-3.5 text-warning-deep" />
                  Panel Administrativo y CMS
                </p>
                <p className="mt-1 text-warning-deep">
                  Gestión integral de admisiones, matrículas, usuarios, cursos, artículos de blog y
                  parámetros institucionales.
                </p>
              </div>
            )}

            {/* Sesión ya activa con rol cruzado */}
            {user && (
              <div className="mb-5 rounded-xl border border-border bg-surface p-3.5 text-xs text-foreground">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">Sesión activa ({user.email})</p>
                    <p className="text-xs text-muted-foreground">
                      Rol:{" "}
                      <span className="capitalize font-bold text-success">{role || "Usuario"}</span>
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await signOut();
                    }}
                    className="h-7 text-xs font-semibold"
                  >
                    Cambiar Cuenta
                  </Button>
                </div>
              </div>
            )}

            {errorMessage && (
              <Alert variant="destructive" className="mb-5 rounded-xl">
                <AlertDescription className="text-xs">{errorMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier" className="text-xs font-semibold text-foreground">
                  {activeTab === "estudiante"
                    ? "Usuario o Correo de Estudiante"
                    : activeTab === "docente"
                      ? "Usuario o Correo Docente"
                      : "Correo o Usuario Administrador"}
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="identifier"
                    type="text"
                    placeholder={
                      activeTab === "estudiante"
                        ? "estudiante.camila o correo@..."
                        : activeTab === "docente"
                          ? "docente.carlos o correo@..."
                          : "admin@funasf.org"
                    }
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    required
                    className="pl-9 h-11 text-xs"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-xs font-semibold text-foreground">
                    Contraseña
                  </Label>
                  {activeTab === "estudiante" && (
                    <span className="text-xs text-muted-foreground">
                      (N° Documento por defecto)
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="pl-9 h-11 text-xs"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 bg-brand-green hover:bg-brand-green-deep text-white font-semibold text-xs mt-2 "
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Validando credenciales...
                  </>
                ) : activeTab === "estudiante" ? (
                  "Ingresar a mi Expediente Estudiantil"
                ) : activeTab === "docente" ? (
                  "Ingresar al Portal Docente"
                ) : (
                  "Ingresar al Panel Administrativo"
                )}
              </Button>
            </form>

            {/* Ayuda y Soporte */}
            <div className="mt-6 pt-5 border-t border-surface-strong text-center">
              <p className="text-xs text-muted-foreground">
                ¿Problemas para acceder a tu cuenta o aula virtual?
              </p>
              <a
                href={`${whatsappLink}&text=Hola%20Mesa%20de%20Ayuda%20FUNASF,%20necesito%20soporte%20para%20ingresar%20a%20mi%20cuenta%20de%20${activeTab}`}
                target="_blank"
                rel="noreferrer"
                className="mt-2 inline-flex items-center gap-1.5 text-xs font-semibold text-brand-green hover:text-brand-green-deep hover:underline"
              >
                <LifeBuoy className="size-3.5" />
                <span>Contactar a Mesa de Ayuda por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Pie */}
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Fundación Internacional Amigos Sin Fronteras &copy; {new Date().getFullYear()} · Todos los
          derechos reservados
        </p>
      </div>
    </div>
  );
}
