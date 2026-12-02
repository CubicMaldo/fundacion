import type { ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { PageHero } from "./PageHero";
import { Section } from "./Section";
import { Button } from "@/components/ui/button";

export function LegalDocument({
  title,
  description,
  introTitle,
  intro,
  secondaryAction,
  children,
}: {
  title: string;
  description: string;
  introTitle: string;
  intro: ReactNode;
  secondaryAction: { label: string; to: string; hash?: string };
  children: ReactNode;
}) {
  return (
    <>
      <PageHero
        breadcrumbs={[{ label: "Inicio", to: "/" }, { label: title }]}
        title={title}
        description={description}
      />

      <Section>
        <div className="mx-auto max-w-[65ch] space-y-12">
          <div className="border-brand-green-deep bg-surface border-t-2 p-6 md:p-8">
            <h2 className="text-brand-green-deep text-xl">{introTitle}</h2>
            <p className="text-foreground mt-3 text-base leading-relaxed">{intro}</p>
          </div>

          <div className="space-y-10 text-base leading-relaxed md:text-lg">{children}</div>

          <div className="border-brand-green-deep flex flex-wrap items-center justify-between gap-4 border-t pt-8">
            <Button asChild variant="outline">
              <Link to="/">
                <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Volver al inicio
              </Link>
            </Button>
            <Button asChild>
              <Link
                to={secondaryAction.to}
                {...(secondaryAction.hash ? { hash: secondaryAction.hash } : {})}
              >
                {secondaryAction.label}
              </Link>
            </Button>
          </div>
        </div>
      </Section>
    </>
  );
}

export function LegalClause({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="border-border space-y-3 border-t pt-8 first:border-t-0 first:pt-0">
      <h2 className="text-brand-green-deep text-2xl">{title}</h2>
      <div className="text-muted-foreground space-y-3">{children}</div>
    </section>
  );
}
