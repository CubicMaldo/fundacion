import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Section({
  id,
  children,
  className,
  tone = "default",
}: {
  id?: string | undefined;
  children: ReactNode;
  className?: string | undefined;
  tone?: "default" | "surface" | "soft" | "deep";
}) {
  const isSurface = tone === "surface" || tone === "soft";
  return (
    <section
      id={id}
      className={cn(
        "scroll-mt-28 py-16 md:py-24",
        isSurface && "bg-surface",
        tone === "deep" && "bg-brand-green-deep text-primary-foreground",
        className,
      )}
    >
      <div className="container-page">{children}</div>
    </section>
  );
}

export function SectionHeading({
  title,
  description,
  align = "left",
  as: Tag = "h2",
  invert = false,
  className,
}: {
  title: string;
  description?: string | undefined;
  align?: "left" | "center";
  as?: "h1" | "h2" | "h3";
  invert?: boolean;
  className?: string | undefined;
}) {
  return (
    <div className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>
      <Tag
        className={cn(
          "text-3xl leading-[1.12] md:text-4xl",
          invert ? "text-primary-foreground" : "text-brand-green-deep",
        )}
      >
        {title}
      </Tag>
      {description ? (
        <p
          className={cn(
            "text-balance-pretty mt-4 max-w-2xl text-base leading-relaxed md:text-lg",
            align === "center" && "mx-auto",
            invert ? "text-foliage-mist" : "text-muted-foreground",
          )}
        >
          {description}
        </p>
      ) : null}
    </div>
  );
}

export function ActionLink({
  to,
  hash,
  children,
  invert = false,
  className,
}: {
  to: string;
  hash?: string | undefined;
  children: ReactNode;
  invert?: boolean;
  className?: string | undefined;
}) {
  return (
    <Link
      to={to}
      {...(hash ? { hash } : {})}
      className={cn(
        "group inline-flex items-center gap-2 py-1 text-base font-semibold underline-offset-4 hover:underline",
        invert ? "text-brand-gold-on-dark" : "text-brand-green-deep",
        className,
      )}
    >
      <span>{children}</span>
      <ArrowRight
        aria-hidden="true"
        strokeWidth={1.5}
        className="size-4 shrink-0 transition-transform duration-150 group-hover:translate-x-0.5"
      />
    </Link>
  );
}
