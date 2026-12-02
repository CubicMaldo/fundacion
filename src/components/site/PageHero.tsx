import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";

export interface BreadcrumbItem {
  label: string;
  to?: string | undefined;
}

export interface PageHeroProps {
  eyebrow?: string | undefined;
  badge?: string | undefined;
  badgeIcon?: ReactNode | undefined;
  breadcrumbs?: BreadcrumbItem[] | undefined;
  title: string;
  description?: string | undefined;
  lead?: string | undefined;
  tone?: "paper" | "surface" | "deep";
  children?: ReactNode | undefined;
}

export function PageHero({
  eyebrow,
  badge,
  breadcrumbs,
  title,
  description,
  lead,
  tone = "paper",
  children,
}: PageHeroProps) {
  const contextLabel = badge || eyebrow;
  const displayDescription = lead || description;
  const isDeep = tone === "deep";

  return (
    <header
      className={cn(
        "border-b py-14 md:py-20",
        tone === "paper" && "border-brand-green-deep bg-background",
        tone === "surface" && "border-brand-green-deep bg-surface",
        isDeep && "border-brand-green bg-brand-green-deep text-primary-foreground",
      )}
    >
      <div className="container-page">
        <div className="max-w-3xl">
          {breadcrumbs?.length ? (
            <nav
              aria-label="Ruta de navegación"
              className={cn(
                "mb-6 flex flex-wrap items-center gap-2 text-sm",
                isDeep ? "text-foliage-mist" : "text-muted-foreground",
              )}
            >
              {breadcrumbs.map((crumb, idx) => (
                <span key={crumb.label} className="inline-flex items-center gap-2">
                  {idx > 0 && <span aria-hidden="true">/</span>}
                  {crumb.to ? (
                    <Link
                      to={crumb.to}
                      className={cn(
                        "transition-colors hover:underline underline-offset-4",
                        isDeep ? "hover:text-brand-gold-on-dark" : "hover:text-brand-green-deep",
                      )}
                    >
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={cn(
                        "font-medium",
                        isDeep ? "text-primary-foreground" : "text-foreground",
                      )}
                    >
                      {crumb.label}
                    </span>
                  )}
                </span>
              ))}
            </nav>
          ) : contextLabel ? (
            <p
              className={cn(
                "mb-4 text-sm font-semibold",
                isDeep
                  ? "text-brand-gold-on-dark"
                  : tone === "surface"
                    ? "text-brand-green-deep"
                    : "text-brand-green",
              )}
            >
              {contextLabel}
            </p>
          ) : null}

          <h1
            className={cn(
              "text-4xl leading-[1.1] md:text-5xl",
              isDeep ? "text-primary-foreground" : "text-brand-green-deep",
            )}
          >
            {title}
          </h1>

          {displayDescription ? (
            <p
              className={cn(
                "text-balance-pretty mt-5 max-w-[65ch] text-lg leading-relaxed md:text-xl",
                isDeep ? "text-foliage-mist" : "text-muted-foreground",
              )}
            >
              {displayDescription}
            </p>
          ) : null}

          {children ? (
            <div className="mt-8 flex flex-wrap items-center gap-4">{children}</div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
