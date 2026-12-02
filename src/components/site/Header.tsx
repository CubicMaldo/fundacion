import { useCallback, useRef, useState, type PointerEvent } from "react";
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
import { useSiteSettings } from "@/lib/site-settings-context";
import { Logo } from "@/components/site/Logo";
import { toTelHref, toWhatsAppHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useDismissableLayer } from "@/hooks/useBrowserSubscriptions";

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
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const lastPointer = useRef("");

  const closeMenus = useCallback(() => {
    clearTimeout(hoverTimer.current);
    setOpenMenu(null);
  }, []);
  useDismissableLayer(navRef, Boolean(openMenu), closeMenus);

  const routeKey = `${pathname}${hash}`;
  const [prevRouteKey, setPrevRouteKey] = useState(routeKey);
  if (prevRouteKey !== routeKey) {
    setPrevRouteKey(routeKey);
    setMobileOpen(false);
    setOpenMenu(null);
  }

  const hoverMenu = (label: string | null) => {
    clearTimeout(hoverTimer.current);
    if (label && openMenu) {
      setOpenMenu(label);
      return;
    }
    hoverTimer.current = setTimeout(() => setOpenMenu(label), label ? 90 : 200);
  };

  const triggerProps = (label: string) => ({
    type: "button" as const,
    "aria-expanded": openMenu === label,
    "aria-haspopup": "true" as const,
    onPointerDown: (event: PointerEvent<HTMLButtonElement>) => {
      lastPointer.current = event.pointerType;
    },
    onClick: () => {
      clearTimeout(hoverTimer.current);
      const fromMouse = lastPointer.current === "mouse";
      lastPointer.current = "";
      setOpenMenu((cur) => (fromMouse || cur !== label ? label : null));
    },
  });

  const isChildActive = (child: { to: string; hash?: string }) =>
    child.to === pathname && (child.hash ? hash === child.hash : !hash);

  const activeSection = navegacion.find((item) =>
    isRouteActive(item.to, item.children, pathname),
  )?.label;

  return (
    <header className="border-border bg-background sticky top-0 z-50 w-full border-b">
      <div className="container-page flex h-18 items-center justify-between gap-6">
        <Link
          to="/"
          onClick={closeMenus}
          aria-label="FUNASF, ir al inicio"
          className="inline-flex shrink-0 items-center rounded-md py-1"
        >
          <Logo variant="horizontal" size="md" showSubtitle subtitleClassName="hidden sm:block" />
        </Link>

        <div ref={navRef} className="flex items-center gap-4 self-stretch lg:gap-6">
          <nav
            aria-label="Navegación principal"
            className="hidden lg:flex lg:items-stretch lg:gap-1 lg:self-stretch"
          >
            {navegacion.map((item) => {
              const active = item.label === activeSection;
              const isOpen = openMenu === item.label;
              const indicator = active ? (
                <span
                  aria-hidden="true"
                  className="bg-brand-green-deep absolute inset-x-3 -bottom-px h-0.5 rounded-full"
                />
              ) : null;

              if (!item.children) {
                return (
                  <div key={item.label} className="relative flex items-center">
                    <Link
                      to={item.to}
                      onClick={closeMenus}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "hover:bg-surface hover:text-brand-green-deep inline-flex h-10 items-center rounded-md px-3 text-sm font-medium whitespace-nowrap transition-colors",
                        active ? "text-brand-green-deep" : "text-foreground/85",
                      )}
                    >
                      {item.label}
                    </Link>
                    {indicator}
                  </div>
                );
              }

              return (
                <div
                  key={item.label}
                  className="relative flex items-center"
                  onMouseEnter={() => hoverMenu(item.label)}
                  onMouseLeave={() => hoverMenu(null)}
                >
                  <div
                    className={cn(
                      "group flex h-10 items-center rounded-md transition-colors",
                      isOpen ? "bg-surface" : "hover:bg-surface",
                    )}
                  >
                    <Link
                      to={item.to}
                      onClick={closeMenus}
                      aria-current={active ? "true" : undefined}
                      className={cn(
                        "group-hover:text-brand-green-deep inline-flex h-full items-center rounded-l-md pr-1 pl-3 text-sm font-medium whitespace-nowrap transition-colors",
                        active || isOpen ? "text-brand-green-deep" : "text-foreground/85",
                      )}
                    >
                      {item.label}
                    </Link>
                    <button
                      {...triggerProps(item.label)}
                      aria-label={`Ver secciones de ${item.label}`}
                      className="text-muted-foreground group-hover:text-brand-green-deep inline-flex h-full cursor-pointer items-center rounded-r-md pr-2.5 pl-1 transition-colors"
                    >
                      <ChevronDown
                        aria-hidden="true"
                        strokeWidth={1.5}
                        className={cn(
                          "size-4 transition-transform duration-200 ease-out",
                          isOpen && "rotate-180",
                        )}
                      />
                    </button>
                  </div>
                  {indicator}

                  {isOpen ? (
                    <div className="absolute top-full left-0 z-50 pt-2">
                      <div className="border-border bg-popover motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 w-76 rounded-xl border p-2 shadow-[var(--shadow-lift)] duration-150">
                        <Link
                          to={item.to}
                          onClick={closeMenus}
                          aria-current={pathname === item.to && !hash ? "page" : undefined}
                          className="group/all text-brand-green-deep hover:bg-surface flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold transition-colors"
                        >
                          <span>Ver todo en {item.label}</span>
                          <ArrowRight
                            aria-hidden="true"
                            strokeWidth={1.5}
                            className="size-4 transition-transform duration-200 ease-out group-hover/all:translate-x-0.5"
                          />
                        </Link>
                        <div aria-hidden="true" className="bg-border mx-3 my-1.5 h-px" />
                        <ul className="space-y-0.5">
                          {item.children.map((child) => {
                            const childActive = isChildActive(child);
                            return (
                              <li key={child.label}>
                                <Link
                                  to={child.to}
                                  {...(child.hash ? { hash: child.hash } : {})}
                                  onClick={closeMenus}
                                  aria-current={childActive ? "page" : undefined}
                                  className={cn(
                                    "group/child block rounded-md px-3 py-2 transition-colors",
                                    childActive ? "bg-surface" : "hover:bg-surface",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "block text-sm font-medium transition-colors",
                                      childActive
                                        ? "text-brand-green-deep"
                                        : "text-foreground group-hover/child:text-brand-green-deep",
                                    )}
                                  >
                                    {child.label}
                                  </span>
                                  {child.description ? (
                                    <span className="text-muted-foreground mt-0.5 block text-sm leading-snug">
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
              onMouseEnter={() => hoverMenu("Ingresar")}
              onMouseLeave={() => hoverMenu(null)}
            >
              <button
                {...triggerProps("Ingresar")}
                className={cn(
                  "text-foreground inline-flex h-10 cursor-pointer items-center gap-1.5 rounded-md px-3 text-sm font-medium transition-colors",
                  openMenu === "Ingresar" ? "bg-surface" : "hover:bg-surface",
                )}
              >
                <span>Ingresar</span>
                <ChevronDown
                  aria-hidden="true"
                  strokeWidth={1.5}
                  className={cn(
                    "text-muted-foreground size-4 transition-transform duration-200 ease-out",
                    openMenu === "Ingresar" && "rotate-180",
                  )}
                />
              </button>

              {openMenu === "Ingresar" ? (
                <div className="absolute top-full right-0 z-50 pt-2">
                  <ul className="border-border bg-popover motion-safe:animate-in motion-safe:fade-in-0 motion-safe:slide-in-from-top-1 w-52 rounded-xl border p-1.5 shadow-[var(--shadow-lift)] duration-150">
                    {accesos.map((a) => (
                      <li key={a.to}>
                        <Link
                          to={a.to}
                          onClick={closeMenus}
                          className="text-foreground hover:bg-surface hover:text-brand-green-deep block rounded-md px-3 py-2 text-sm font-medium transition-colors"
                        >
                          {a.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>

            <Button asChild variant="gold" className="h-10 px-5 text-sm">
              <Link to="/donar">Donar</Link>
            </Button>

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
                    <Button asChild variant="gold" size="sm" className="h-10 w-full">
                      <Link to="/donar" onClick={() => setMobileOpen(false)}>
                        Donar
                      </Link>
                    </Button>
                  </div>

                  <nav aria-label="Navegación móvil" className="px-4 py-2">
                    <Accordion
                      type="multiple"
                      defaultValue={activeSection ? [activeSection] : []}
                      className="w-full"
                    >
                      {navegacion.map((item) => {
                        const active = item.label === activeSection;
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
                                aria-current={pathname === item.to && !hash ? "page" : undefined}
                                className="text-brand-green-deep hover:bg-surface flex items-center justify-between rounded-md px-3 py-2.5 text-sm font-semibold"
                              >
                                <span>Ver todo en {item.label}</span>
                                <ArrowRight
                                  aria-hidden="true"
                                  strokeWidth={1.5}
                                  className="size-4"
                                />
                              </Link>
                              {item.children.map((child) => {
                                const childActive = isChildActive(child);
                                return (
                                  <Link
                                    key={child.label}
                                    to={child.to}
                                    {...(child.hash ? { hash: child.hash } : {})}
                                    onClick={() => setMobileOpen(false)}
                                    aria-current={childActive ? "page" : undefined}
                                    className={cn(
                                      "block rounded-md px-3 py-2.5 text-sm transition-colors",
                                      childActive
                                        ? "bg-surface text-brand-green-deep font-medium"
                                        : "text-foreground/85 hover:bg-surface",
                                    )}
                                  >
                                    {child.label}
                                  </Link>
                                );
                              })}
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
                    <p className="text-muted-foreground px-1 text-sm font-semibold">Ingresar</p>
                    <div className="flex flex-col gap-1.5">
                      {accesos.map((a) => (
                        <Link
                          key={a.to}
                          to={a.to}
                          onClick={() => setMobileOpen(false)}
                          className="border-border bg-card text-foreground hover:bg-background block rounded-md border px-3 py-2 text-sm font-medium transition-colors"
                        >
                          {a.label}
                        </Link>
                      ))}
                    </div>
                  </div>

                  <div className="text-muted-foreground flex items-center justify-between text-sm">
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
