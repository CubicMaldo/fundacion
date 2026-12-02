import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  BookOpen,
  Eye,
  EyeOff,
  GraduationCap,
  LifeBuoy,
  Loader2,
  Lock,
  Shield,
  User,
} from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useRedirectOnAuth } from "@/hooks/useRequireRole";
import { resolveLoginDestination } from "@/lib/login-redirect";
import { createSeoMeta } from "@/lib/seo";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { EmblemSvg } from "@/components/site/Logo";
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
  const [showPassword, setShowPassword] = useState(false);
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

  const activeAcceso = ACCESOS.find((acceso) => acceso.id === activeTab) ?? ACCESOS[2];

  return (
    <div className="bg-brand-sand flex min-h-screen flex-col items-center justify-center px-5 py-8 sm:px-8 sm:py-12">
      <div className="w-full max-w-[54rem]">
        {/* Navegación superior discreta */}
        <div className="mb-6 flex items-center justify-between text-sm">
          <Link
            to="/"
            className="text-muted-foreground hover:text-brand-green-deep inline-flex min-h-9 items-center gap-2 font-medium transition-colors"
          >
            <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Volver al portal principal
          </Link>
          <span className="text-muted-foreground hidden sm:inline">Campus FUNASF</span>
        </div>

        {/* Composición asimétrica escalonada: panel de marca a la izquierda + tarjeta elevada a la derecha */}
        <main className="flex flex-col md:flex-row md:items-center">
          {/* Panel de identidad (más compacto verticalmente en escritorio, anclado al borde izquierdo de la tarjeta) */}
          <aside className="bg-brand-green-deep text-primary-foreground flex flex-col items-center justify-center rounded-t-xl px-6 py-8 text-center md:w-[43%] md:shrink-0 md:rounded-l-xl md:rounded-tr-none md:px-10 md:py-20">
            <div className="size-20 sm:size-24 md:size-28">
              <EmblemSvg />
            </div>
            <span className="font-display text-primary-foreground mt-4 text-4xl leading-none font-semibold select-none md:text-5xl">
              FUNASF
            </span>
            <span className="text-brand-gold-on-dark mt-3 max-w-[22ch] text-base leading-snug font-medium select-none md:text-xl">
              Fundación Internacional Amigos Sin Fronteras
            </span>
          </aside>

          {/* Tarjeta principal de acceso (más alta y elevada sobre el eje horizontal) */}
          <section
            aria-labelledby="login-heading"
            className="border-border bg-card relative z-10 flex-1 rounded-b-xl border border-t-0 p-6 shadow-[var(--shadow-lift)] sm:p-8 md:rounded-xl md:border-t md:px-10 md:py-11"
          >
            <header className="text-center">
              <h1 id="login-heading" className="font-display text-foreground text-3xl font-medium">
                Iniciar sesión
              </h1>
              <p className="text-muted-foreground mt-2 text-sm">
                Intranet y portales académicos FUNASF
              </p>
            </header>

            <div
              role="tablist"
              aria-label="Tipo de acceso"
              className="border-border mt-6 flex flex-wrap justify-center gap-x-4 gap-y-1 border-b text-sm sm:gap-6"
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
                  className={`-mb-px inline-flex min-h-11 cursor-pointer items-center justify-center gap-1.5 border-b-2 px-2 py-2.5 font-medium transition-colors ${
                    activeTab === acceso.id
                      ? "border-brand-green-deep text-brand-green-deep font-semibold"
                      : "text-muted-foreground hover:text-foreground border-transparent"
                  }`}
                >
                  <acceso.icon
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="hidden size-4 shrink-0 sm:inline-block"
                  />
                  <span>{acceso.label}</span>
                </button>
              ))}
            </div>

            <p className="text-muted-foreground mt-5 text-center text-sm leading-relaxed">
              {activeAcceso.aviso}
            </p>

            {/* Sesión ya activa con rol cruzado */}
            {user && (
              <div className="bg-background border-border mt-5 rounded-md border p-4 text-sm">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-foreground truncate font-semibold">
                      Sesión activa ({user.email})
                    </p>
                    <p className="text-muted-foreground mt-0.5 text-sm">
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
                    className="shrink-0"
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
              <Alert variant="destructive" className="mt-5">
                <AlertDescription className="text-sm">{errorMessage}</AlertDescription>
              </Alert>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="identifier" className="text-foreground text-sm font-semibold">
                  {activeTab === "estudiante"
                    ? "Usuario o correo de estudiante"
                    : activeTab === "docente"
                      ? "Usuario o correo docente"
                      : "Correo o usuario administrador"}
                </Label>
                <div className="relative">
                  <User
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
                  />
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
                    className="h-11 pl-10 text-sm"
                    autoComplete="username"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <Label htmlFor="password" className="text-foreground text-sm font-semibold">
                    Contraseña
                  </Label>
                  {activeTab === "estudiante" && (
                    <span className="text-muted-foreground text-sm">Por defecto, tu documento</span>
                  )}
                </div>
                <div className="relative">
                  <Lock
                    aria-hidden="true"
                    strokeWidth={1.5}
                    className="text-muted-foreground pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2"
                  />
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="h-11 pr-11 pl-10 text-sm"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Ocultar clave" : "Mostrar clave"}
                    aria-pressed={showPassword}
                    className="text-muted-foreground hover:text-foreground absolute top-1/2 right-1.5 inline-flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md transition-colors"
                  >
                    {showPassword ? (
                      <EyeOff aria-hidden="true" strokeWidth={1.5} className="size-4" />
                    ) : (
                      <Eye aria-hidden="true" strokeWidth={1.5} className="size-4" />
                    )}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isSubmitting}
                className="mt-2 h-11 w-full text-sm font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 aria-hidden="true" className="mr-2 size-4 animate-spin" />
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

            {/* Enlace de soporte centrado debajo del CTA */}
            <div className="mt-6 text-center">
              <a
                href={`${whatsappLink}?text=Hola%20Mesa%20de%20Ayuda%20FUNASF,%20necesito%20soporte%20para%20ingresar%20a%20mi%20cuenta%20de%20${activeTab}`}
                target="_blank"
                rel="noreferrer"
                className="text-brand-green-deep inline-flex min-h-9 items-center justify-center gap-1.5 text-sm font-semibold underline-offset-4 hover:underline"
              >
                <LifeBuoy aria-hidden="true" strokeWidth={1.5} className="size-4 shrink-0" />
                <span>¿Problemas para acceder? Mesa de ayuda</span>
              </a>
            </div>
          </section>
        </main>

        {/* Pie institucional */}
        <p className="text-muted-foreground mt-8 text-center text-sm">
          Fundación Internacional Amigos Sin Fronteras &copy; {new Date().getFullYear()} · Todos los
          derechos reservados
        </p>
      </div>
    </div>
  );
}
