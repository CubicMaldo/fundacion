import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { ArrowRight, ChevronDown, Menu, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { accesos, navegacion } from "./nav";
import { ModalDonacion } from "@/components/site/ModalDonacion";
import { useSiteSettings } from "@/lib/site-settings-context";
import { Logo } from "@/components/site/Logo";
import { toTelHref, toWhatsAppHref } from "@/lib/format";
import { cn } from "@/lib/utils";

function isRouteActive(
  itemTo: string,
  children: { to: string }[] | undefined,
  currentPath: string,
): boolean {
  if (currentPath === itemTo) return true;
  if (itemTo !== "/" && currentPath.startsWith(itemTo)) return true;
  return Boolean(
    children?.some(
      (child) => child.to === currentPath || (child.to !== "/" && currentPath.startsWith(child.to)),
    ),
  );
}

export function Header() {
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;
  const phoneHref = toTelHref(contacto.telefonoPrincipal);
  const waHref = toWhatsAppHref(contacto.telefonoPrincipal);

  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const hash = useRouterState({ select: (s) => s.location.hash });

  const [mobileOpen, setMobileOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement | null>(null);

  const closeMenus = () => setOpenMenu(null);

  useEffect(() => {
    setMobileOpen(false);
    setOpenMenu(null);
  }, [pathname, hash]);

  useEffect(() => {
    if (!openMenu) return;

    const onPointerDown = (event: MouseEvent | TouchEvent) => {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpenMenu(null);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openMenu]);

  return (
    <header className="border-border bg-background sticky top-0 z-50 w-full border-b">
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link to="/" onClick={closeMenus} aria-label="FUNASF, ir al inicio" className="shrink-0">
          <Logo variant="horizontal" size="md" showSubtitle subtitleClassName="hidden sm:block" />
        </Link>

        <div ref={navRef} className="flex items-center gap-4 lg:gap-6">
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex lg:items-center lg:gap-1"
          >
            {navegacion.map((item) => {
              const active = isRouteActive(item.to, item.children, pathname);
              const isOpen = openMenu === item.label;

              if (!item.children) {
                return (
                  <Link
                    key={item.label}
                    to={item.to}
                    onClick={closeMenus}
                    className={cn(
                      "inline-flex h-10 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
                      active
                        ? "bg-surface text-brand-green-deep"
                        : "text-foreground/85 hover:bg-surface hover:text-brand-green-deep",
                    )}
                  >
                    {item.label}
                  </Link>
                );
              }

              return (
                <div
                  key={item.label}
                  className="relative"
                  onMouseEnter={() => setOpenMenu(item.label)}
                  onMouseLeave={() => setOpenMenu((cur) => (cur === item.label ? null : cur))}
                >
                  <button
                    type="button"
                    onClick={() => setOpenMenu((cur) => (cur === item.label ? null : item.label))}
                    aria-expanded={isOpen}
                    aria-haspopup="true"
                    className={cn(
                      "inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
                      active || isOpen
                        ? "bg-surface text-brand-green-deep"
                        : "text-foreground/85 hover:bg-surface hover:text-brand-green-deep",
                    )}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      aria-hidden="true"
                      strokeWidth={1.5}
                      className={cn(
                        "size-4 transition-transform duration-150",
                        isOpen && "rotate-180",
                      )}
                    />
                  </button>

                  {isOpen ? (
                    <div className="absolute top-full left-0 z-50 pt-1">
                      <div className="border-border bg-popover w-72 rounded-xl border p-2 shadow-[var(--shadow-lift)]">
                        <Link
                          to={item.to}
                          onClick={closeMenus}
                          className="border-border text-brand-green-deep mb-1 flex items-center justify-between border-b px-3 py-2 text-xs font-semibold hover:underline"
                        >
                          <span>Ver todo en {item.label}</span>
                          <ArrowRight aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                        </Link>
                        <ul className="space-y-0.5">
                          {item.children.map((child) => {
                            const isChildActive =
                              child.to === pathname && (child.hash ? hash === child.hash : !hash);
                            return (
                              <li key={child.label}>
                                <Link
                                  to={child.to}
                                  {...(child.hash ? { hash: child.hash } : {})}
                                  onClick={closeMenus}
                                  className={cn(
                                    "block rounded-md px-3 py-2 transition-colors",
                                    isChildActive
                                      ? "bg-surface text-brand-green-deep"
                                      : "hover:bg-surface/70",
                                  )}
                                >
                                  <span className="text-foreground block text-sm font-medium">
                                    {child.label}
                                  </span>
                                  {child.description ? (
                                    <span className="text-muted-foreground mt-0.5 block text-xs leading-snug">
                                      {child.description}
                                    </span>
                                  ) : null}
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <div
              className="relative hidden lg:block"
              onMouseEnter={() => setOpenMenu("Ingresar")}
              onMouseLeave={() => setOpenMenu((cur) => (cur === "Ingresar" ? null : cur))}
            >
              <button
                type="button"
                onClick={() => setOpenMenu((cur) => (cur === "Ingresar" ? null : "Ingresar"))}
                aria-expanded={openMenu === "Ingresar"}
                aria-haspopup="true"
                className="text-foreground hover:bg-surface inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors"
              >
                <span>Ingresar</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={cn(
                    "text-muted-foreground size-4 transition-transform duration-150",
                    openMenu === "Ingresar" && "rotate-180",
                  )}
                />
              </button>

              {openMenu === "Ingresar" ? (
                <div className="absolute top-full right-0 z-50 pt-1">
                  <ul className="border-border bg-popover w-52 rounded-xl border p-1.5 shadow-[var(--shadow-lift)]">
                    {accesos.map((a) => (
                      <li key={a.to}>
                        <Link
                          to={a.to}
                          onClick={closeMenus}
                          className="text-foreground hover:bg-surface block rounded-md px-3 py-2 text-sm font-medium transition-colors"
                        >
                          {a.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <ModalDonacion
              triggerButton={
                <Button variant="gold" className="h-10 px-5 text-sm">
                  Donar
                </Button>
              }
            />

            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-foreground hover:bg-surface size-11 rounded-md lg:hidden"
                  aria-label="Abrir menú de navegación"
                >
                  <Menu strokeWidth={1.5} className="size-5" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent
                side="right"
                className="bg-background flex w-[min(22rem,88vw)] flex-col justify-between overflow-y-auto p-0"
              >
                <div>
                  <div className="border-border flex items-center justify-between border-b px-5 py-4">
                    <SheetTitle className="sr-only">Menú de navegación FUNASF</SheetTitle>
                    <Logo variant="horizontal" size="sm" showSubtitle />
                  </div>

                  <div className="border-border bg-surface grid grid-cols-2 gap-2 border-b p-4">
                    <Button asChild size="sm" className="h-10 w-full">
                      <Link to="/inscripcion" onClick={() => setMobileOpen(false)}>
                        Pedir beca
                      </Link>
                    </Button>
                    <ModalDonacion
                      triggerButton={
                        <Button variant="gold" size="sm" className="h-10 w-full">
                          Donar
                        </Button>
                      }
                    />
                  </div>

                  <nav aria-label="Navegación móvil" className="px-4 py-2">
                    <Accordion type="multiple" className="w-full">
                      {navegacion.map((item) => {
                        const active = isRouteActive(item.to, item.children, pathname);
                        return item.children ? (
                          <AccordionItem
                            key={item.label}
                            value={item.label}
                            className="border-border border-b"
                          >
                            <AccordionTrigger
                              className={cn(
                                "px-2 py-3.5 text-sm font-semibold hover:no-underline",
                                active ? "text-brand-green-deep" : "text-foreground",
                              )}
                            >
                              {item.label}
                            </AccordionTrigger>
                            <AccordionContent className="space-y-1 pt-0 pb-3 pl-2">
                              <Link
                                to={item.to}
                                onClick={() => setMobileOpen(false)}
                                className="text-brand-green-deep block rounded-md px-3 py-2 text-sm font-semibold hover:bg-surface"
                              >
                                Ver todo en {item.label}
                              </Link>
                              {item.children.map((child) => (
                                <Link
                                  key={child.label}
                                  to={child.to}
                                  {...(child.hash ? { hash: child.hash } : {})}
                                  onClick={() => setMobileOpen(false)}
                                  className="text-foreground/85 hover:bg-surface block rounded-md px-3 py-2 text-sm transition-colors"
                                >
                                  {child.label}
                                </Link>
                              ))}
                            </AccordionContent>
                          </AccordionItem>
                        ) : (
                          <div key={item.label} className="border-border border-b">
                            <Link
                              to={item.to}
                              onClick={() => setMobileOpen(false)}
                              className="text-foreground block px-2 py-3.5 text-sm font-semibold"
                            >
                              {item.label}
                            </Link>
                          </div>
                        );
                      })}
                    </Accordion>
                  </nav>
                </div>

                <div className="border-border bg-surface space-y-4 border-t p-4">
                  <div className="space-y-2">
                    <p className="text-muted-foreground px-1 text-xs font-semibold">Ingresar</p>
                    <div className="flex flex-col gap-1.5">
                      {accesos.map((a) => (
                        <Link
                          key={a.to}
                          to={a.to}
                          onClick={() => setMobileOpen(false)}
                          className="border-border bg-card text-foreground hover:bg-background block rounded-md border px-3 py-2 text-xs font-medium transition-colors"
                        >
                          {a.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="text-muted-foreground flex items-center justify-between text-xs">
                    <a
                      href={phoneHref}
                      className="hover:text-brand-green-deep inline-flex items-center gap-1.5 tabular-nums"
                    >
                      <Phone aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                      {org.telefonos[0]}
                    </a>
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noreferrer"
                      className="text-brand-green-deep font-semibold hover:underline"
                    >
                      WhatsApp
                    </a>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
