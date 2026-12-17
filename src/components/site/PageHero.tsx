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
  aside?: ReactNode | undefined;
  children?: ReactNode | undefined;
}

export function HeroFacts({ facts }: { facts: readonly (readonly [string, ReactNode])[] }) {
  return (
    <dl className="border-brand-green-deep divide-border divide-y border-t-2 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="flex items-baseline justify-between gap-6 py-3">
          <dt className="text-muted-foreground">{label}</dt>
          <dd className="text-foreground text-right font-semibold tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

export function PageHero({
  eyebrow,
  badge,
  breadcrumbs,
  title,
  description,
  lead,
  tone = "paper",
  aside,
  children,
}: PageHeroProps) {
  const contextLabel = badge || eyebrow;
  const displayDescription = lead || description;
  const isDeep = tone === "deep";

  return (
    <header
      className={cn(
        "pt-10 pb-8 md:pt-14 md:pb-10",
        tone === "paper" && "bg-background",
        tone === "surface" && "bg-surface",
        isDeep && "bg-brand-green-deep text-primary-foreground",
      )}
    >
      <div
        className={cn(
          "container-page",
          aside && "grid gap-10 lg:grid-cols-12 lg:items-start lg:gap-16",
        )}
      >
        <div className={cn("max-w-3xl", aside && "lg:col-span-7")}>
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
        {aside ? <div className="lg:col-span-5">{aside}</div> : null}
      </div>
    </header>
  );
}
