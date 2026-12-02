import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  GraduationCap,
  LifeBuoy,
  Loader2,
  Lock,
  Shield,
  User,
  BookOpen,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useRedirectOnAuth } from "@/hooks/useRequireRole";
import { resolveLoginDestination } from "@/lib/login-redirect";
import { createSeoMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Logo } from "@/components/site/Logo";
import { whatsappLink } from "@/data/funasf";
import { getErrorMessage } from "@/lib/errors";

const ACCESOS = [
  {
    id: "estudiante",
    label: "Estudiantes",
    icon: GraduationCap,
    aviso:
      "Ingresa con tu usuario o correo registrado. Tu contraseña inicial es tu documento de identidad o la asignada por coordinación.",
  },
  {
    id: "docente",
    label: "Docentes",
    icon: BookOpen,
    aviso:
      "Acceso para docentes FUNASF: gestiona mallas de evaluación, asienta notas parciales y emite actas de cierre.",
  },
  {
    id: "admin",
    label: "Administrativo",
    icon: Shield,
    aviso:
      "Gestión de admisiones, matrículas, usuarios, cursos, artículos del blog y parámetros institucionales.",
  },
] as const;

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
  const { user, role, signIn, signOut, isLoading } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const destino =
    !isLoading && user && role ? resolveLoginDestination(role, search.redirect) : null;
  const destinoHref = destino?.kind === "go" ? destino.href : null;
  useRedirectOnAuth(destinoHref);

  if (destinoHref) {
    return null;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const result = await signIn(identifier, password, activeTab);
      if (result.error) {
        setErrorMessage(result.error);
      }
    } catch (err) {
      setErrorMessage(getErrorMessage(err, "Error al iniciar sesión"));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-background flex min-h-screen flex-col items-center justify-center px-4 py-10">
      <div className="w-full max-w-md">
        {/* Enlace para volver */}
        <div className="mb-5 flex items-center justify-between text-sm">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-muted-foreground hover:text-foreground transition-colors font-medium"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Volver al portal principal
          </Link>
          <span className="text-muted-foreground">Campus FUNASF</span>
        </div>

        {/* Tarjeta de Login */}
        <div className="overflow-hidden rounded-xl border border-border/90 bg-card">
          <div className="border-border border-b px-6 pt-8 pb-6 text-center sm:px-8">
            <Logo variant="vertical" size="md" showSubtitle className="mx-auto" />
            <p className="text-muted-foreground mt-2 text-sm">Intranet y servicios académicos</p>
          </div>

          <div
            role="tablist"
            aria-label="Tipo de acceso"
            className="border-border flex justify-center gap-6 border-b px-6 text-sm"
          >
            {ACCESOS.map((acceso) => (
              <button
                key={acceso.id}
                type="button"
                role="tab"
                aria-selected={activeTab === acceso.id}
                onClick={() => {
                  setActiveTab(acceso.id);
                  setErrorMessage(null);
                }}
                className={`-mb-px inline-flex items-center gap-1.5 border-b-2 py-3 font-medium transition-colors ${
                  activeTab === acceso.id
                    ? "border-brand-green-deep text-brand-green-deep"
                    : "text-muted-foreground hover:text-foreground border-transparent"
                }`}
              >
                <acceso.icon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                {acceso.label}
              </button>
            ))}
          </div>

          <div className="p-6 sm:p-8">
            <p className="text-muted-foreground mb-6 text-sm">
              {ACCESOS.find((acceso) => acceso.id === activeTab)?.aviso}
            </p>

            {/* Sesión ya activa con rol cruzado */}
            {user && (
              <div className="bg-surface mb-6 rounded-xl p-4 text-sm">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold text-foreground">Sesión activa ({user.email})</p>
                    <p className="text-sm text-muted-foreground">
                      Rol: <span className="font-semibold capitalize">{role || "Usuario"}</span>
                    </p>
                    {destino?.kind === "denied" && (
                      <p className="mt-2 text-sm">
                        Esta cuenta no tiene permiso para abrir <strong>{destino.href}</strong>.
                        Cambia de cuenta o{" "}
                        <Link
                          to={destino.home}
                          className="text-brand-green-deep font-semibold underline underline-offset-4"
                        >
                          ve a tu portal
                        </Link>
                        .
                      </p>
                    )}
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={async () => {
                      await signOut();
                    }}
                  >
                    Cambiar cuenta
                  </Button>
                </div>
              </div>
            )}

            {errorMessage && (
              <Alert variant="destructive" className="mb-6">
                <AlertDescription className="text-sm">{errorMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier" className="text-sm font-semibold text-foreground">
                  {activeTab === "estudiante"
                    ? "Usuario o correo de estudiante"
                    : activeTab === "docente"
                      ? "Usuario o correo docente"
                      : "Correo o usuario administrador"}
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
                    className="pl-9 h-11 text-sm"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="text-sm font-semibold text-foreground">
                    Contraseña
                  </Label>
                  {activeTab === "estudiante" && (
                    <span className="text-sm text-muted-foreground">
                      Por defecto, tu número de documento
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
                    className="pl-9 h-11 text-sm"
                    autoComplete="current-password"
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="w-full h-11 font-semibold text-sm mt-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin mr-2" />
                    Validando credenciales…
                  </>
                ) : activeTab === "estudiante" ? (
                  "Ingresar a mi expediente"
                ) : activeTab === "docente" ? (
                  "Ingresar al portal docente"
                ) : (
                  "Ingresar al panel administrativo"
                )}
              </Button>
            </form>

            {/* Ayuda y Soporte */}
            <div className="border-border mt-6 border-t pt-5 text-center">
              <p className="text-sm text-muted-foreground">
                ¿Problemas para acceder a tu cuenta o aula virtual?
              </p>
              <a
                href={`${whatsappLink}?text=Hola%20Mesa%20de%20Ayuda%20FUNASF,%20necesito%20soporte%20para%20ingresar%20a%20mi%20cuenta%20de%20${activeTab}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand-green-deep mt-2 inline-flex items-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <LifeBuoy aria-hidden="true" strokeWidth={1.5} className="size-4" />
                <span>Escribir a la mesa de ayuda por WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Pie */}
        <p className="mt-6 text-center text-sm text-muted-foreground">
          Fundación Internacional Amigos Sin Fronteras &copy; {new Date().getFullYear()} · Todos los
          derechos reservados
        </p>
      </div>
    </div>
  );
}
