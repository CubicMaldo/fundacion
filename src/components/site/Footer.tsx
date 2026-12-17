import { Link } from "@tanstack/react-router";
import { Instagram, Lock, Mail, Phone } from "lucide-react";
import { useSiteSettings } from "@/lib/site-settings-context";
import { Logo } from "@/components/site/Logo";
import { formatColPhoneDisplay, toTelHref } from "@/lib/format";

const columnas = [
  {
    titulo: "FUNASF",
    enlaces: [
      { label: "Quiénes somos", to: "/quienes-somos", hash: undefined },
      { label: "Misión", to: "/quienes-somos", hash: "mision" },
      { label: "Visión", to: "/quienes-somos", hash: "vision" },
      { label: "Historia", to: "/quienes-somos", hash: "resena-historica" },
    ],
  },
  {
    titulo: "Estudia",
    enlaces: [
      { label: "Catálogo de programas", to: "/programas", hash: undefined },
      { label: "Formulario de inscripción", to: "/inscripcion", hash: undefined },
      { label: "Áreas académicas", to: "/estudia", hash: "programas" },
      { label: "Becas de hasta 90 %", to: "/estudia", hash: "becas" },
      { label: "Requisitos y matrícula", to: "/estudia", hash: "matriculas" },
      { label: "Portal estudiantil", to: "/portal-estudiantil", hash: undefined },
      { label: "Portal docente", to: "/docente", hash: undefined },
    ],
  },
  {
    titulo: "Comunidad",
    enlaces: [
      { label: "Blog", to: "/blog", hash: undefined },
      { label: "Galería", to: "/galeria", hash: undefined },
      { label: "Voluntariado", to: "/portal-informativo", hash: "voluntariado" },
      { label: "Trabaja con nosotros", to: "/trabaja-con-nosotros", hash: undefined },
      { label: "Alianzas", to: "/portal-informativo", hash: "alianzas" },
    ],
  },
  {
    titulo: "Legal",
    enlaces: [
      { label: "Política de privacidad", to: "/politica-privacidad", hash: undefined },
      { label: "Tratamiento de datos", to: "/tratamiento-datos", hash: undefined },
      { label: "Términos y condiciones", to: "/terminos-condiciones", hash: undefined },
      { label: "Acceso administrativo", to: "/admin/login", hash: undefined },
    ],
  },
] as const;

export function Footer() {
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;
  const phoneHref = toTelHref(contacto.telefonoPrincipal);

  return (
    <footer className="border-border bg-surface text-foreground border-t">
      <div className="container-page py-16">
        <h2 className="sr-only">Pie de página institucional y navegación secundaria</h2>
        <div className="grid gap-12 lg:grid-cols-[1.25fr_2fr]">
          <div>
            <Logo variant="horizontal" size="lg" showSubtitle className="mb-4" />
            <p className="text-brand-green-deep mt-1 text-sm font-semibold">{org.eslogan}</p>
            <p className="font-display text-brand-green-deep mt-5 max-w-sm text-xl leading-snug">
              {org.frases[0]}
            </p>

            <div className="mt-7 flex flex-wrap gap-5">
              <a
                href={phoneHref}
                className="hover:text-brand-green-deep inline-flex min-h-6 items-center gap-2 py-1 text-sm font-semibold transition-colors"
              >
                <Phone aria-hidden="true" strokeWidth={1.5} className="size-4" /> Llamar
              </a>
              <a
                href={`mailto:${org.correo}`}
                className="hover:text-brand-green-deep inline-flex min-h-6 items-center gap-2 py-1 text-sm font-semibold transition-colors"
              >
                <Mail aria-hidden="true" strokeWidth={1.5} className="size-4" /> Correo
              </a>
              <a
                href={org.instagramUrl}
                target="_blank"
                rel="noreferrer"
                className="hover:text-brand-green-deep inline-flex min-h-6 items-center gap-2 py-1 text-sm font-semibold transition-colors"
              >
                <Instagram aria-hidden="true" strokeWidth={1.5} className="size-4" /> Instagram
              </a>
            </div>
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {columnas.map((col) => (
              <nav key={col.titulo} aria-label={col.titulo}>
                <h3 className="font-display text-brand-green-deep text-lg">{col.titulo}</h3>
                <ul className="mt-3 space-y-1">
                  {col.enlaces.map((e) => (
                    <li key={e.label}>
                      <Link
                        to={e.to}
                        {...(e.hash ? { hash: e.hash } : {})}
                        className="text-foreground hover:text-brand-green-deep inline-block py-1 text-sm transition-colors"
                      >
                        {e.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            ))}

            <div className="sm:col-span-2 lg:col-span-4">
              <h3 className="font-display text-brand-green-deep text-lg">Contacto</h3>
              <div className="text-foreground mt-4 grid gap-2 text-sm sm:grid-cols-2 lg:grid-cols-4">
                {org.telefonos.map((t) => (
                  <a
                    key={t}
                    href={toTelHref(t)}
                    className="hover:text-brand-green-deep py-1 tabular-nums transition-colors"
                  >
                    {formatColPhoneDisplay(t)}
                  </a>
                ))}
                <a href={`mailto:${org.correo}`} className="hover:text-brand-green-deep py-1">
                  {org.correo}
                </a>
                <a
                  href={org.instagramUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-brand-green-deep py-1"
                >
                  {org.instagram}
                </a>
              </div>
            </div>
          </div>
        </div>

        <div className="border-brand-green-deep mt-12 border-t pt-8">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="space-y-1.5">
              <h3 className="font-display text-brand-green-deep text-lg">
                Información institucional
              </h3>
              <p className="text-muted-foreground max-w-3xl text-sm leading-relaxed tabular-nums">
                {org.razonSocial} ({org.sigla}), {org.tipoContribuyente.toLowerCase()}, NIT{" "}
                {org.nit}. Domicilio principal: {org.direccionPrincipal}, {org.ciudadPrincipal}.
              </p>
            </div>

            <Link
              to="/admin/login"
              className="hover:text-brand-green-deep inline-flex shrink-0 items-center gap-2 text-sm font-semibold transition-colors"
            >
              <Lock aria-hidden="true" strokeWidth={1.5} className="size-4" />
              <span>Panel administrativo</span>
            </Link>
          </div>

          <p className="text-muted-foreground mt-6 text-sm">
            © {new Date().getFullYear()} Fundación Internacional Amigos Sin Fronteras (FUNASF).
            Todos los derechos reservados.
          </p>
        </div>
      </div>
    </footer>
  );
}
