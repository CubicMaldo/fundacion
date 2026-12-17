import { Fragment } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Carrusel } from "@/components/site/Carrusel";
import { PageHero } from "@/components/site/PageHero";
import { Section } from "@/components/site/Section";
import { Button } from "@/components/ui/button";
import { BlogContactoDirecto } from "@/components/site/BlogContactoDirecto";
import { formatDateEs, parseArticleBlocks } from "@/lib/format";
import { getArticuloBySlug, type ArticuloBlog } from "@/services/api";
import { createSeoMeta, DEFAULT_OG_IMAGE, getArticleSchema, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/blog/$slug")({
  loader: async ({ params }) => {
    return await getArticuloBySlug(params.slug);
  },
  head: ({ loaderData, params }) => {
    const articulo = loaderData as ArticuloBlog | null;
    if (!articulo) {
      return createSeoMeta({
        title: "Artículo no encontrado | Blog FUNASF",
        description: "El artículo solicitado no existe o ha sido despublicado.",
        canonicalPath: `/blog/${params.slug}`,
        noindex: true,
      });
    }

    return createSeoMeta({
      title: `${articulo.titulo} | Blog FUNASF`,
      description: articulo.resumen,
      canonicalPath: `/blog/${articulo.slug}`,
      ogType: "article",
      ogImage: articulo.imagenPortada || DEFAULT_OG_IMAGE,
      keywords: `${articulo.categoria}, noticias FUNASF, ${articulo.titulo}`,
      jsonLd: [
        getBreadcrumbSchema([
          { name: "Inicio", path: "/" },
          { name: "Blog", path: "/blog" },
          { name: articulo.titulo, path: `/blog/${articulo.slug}` },
        ]),
        getArticleSchema(articulo),
      ],
    });
  },
  component: ArticuloDetailPage,
});

function renderInlineText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={idx} className="text-foreground font-semibold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={idx}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={idx}>{part}</Fragment>;
  });
}

function renderContenido(contenido: string) {
  return parseArticleBlocks(contenido).map((block, idx) => {
    switch (block.type) {
      case "h2":
        return (
          <h2
            key={idx}
            className="font-display text-brand-green-deep mt-12 mb-4 text-2xl leading-[1.15] md:text-3xl"
          >
            {block.text}
          </h2>
        );
      case "h3":
        return (
          <h3
            key={idx}
            className="font-display text-brand-green-deep mt-10 mb-4 text-xl leading-snug md:text-2xl"
          >
            {block.text}
          </h3>
        );
      case "ul":
        return (
          <ul
            key={idx}
            className="text-foreground my-5 ml-6 list-disc space-y-2.5 text-base leading-relaxed md:text-lg"
          >
            {block.items.map((item, i) => (
              <li key={i}>{renderInlineText(item)}</li>
            ))}
          </ul>
        );
      case "ol":
        return (
          <ol
            key={idx}
            className="text-foreground my-5 ml-6 list-decimal space-y-2.5 text-base leading-relaxed md:text-lg"
          >
            {block.items.map((item, i) => (
              <li key={i}>{renderInlineText(item)}</li>
            ))}
          </ol>
        );
      case "galeria":
        return <Carrusel key={idx} imagenes={block.imagenes} />;
      case "p":
        return (
          <p key={idx} className="text-foreground mb-6 text-base leading-relaxed md:text-lg">
            {renderInlineText(block.text)}
          </p>
        );
    }
  });
}

function ArticuloDetailPage() {
  const articulo = Route.useLoaderData() as ArticuloBlog | null;

  if (!articulo) {
    return (
      <Section>
        <div className="mx-auto max-w-lg py-10 text-center">
          <h1 className="text-brand-green-deep text-3xl">Artículo no encontrado</h1>
          <p className="text-muted-foreground mt-3 text-base">
            El contenido que buscas no existe o fue retirado.
          </p>
          <Button asChild className="mt-8">
            <Link to="/blog">
              <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Volver al blog
            </Link>
          </Button>
        </div>
      </Section>
    );
  }

  return (
    <article>
      <PageHero
        breadcrumbs={[
          { label: "Inicio", to: "/" },
          { label: "Blog", to: "/blog" },
          { label: articulo.categoria || "Artículo" },
        ]}
        title={articulo.titulo}
        description={articulo.resumen}
      >
        <div className="text-muted-foreground flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
          <span className="text-foreground font-medium">Por {articulo.autorNombre}</span>
          <time dateTime={articulo.fechaPublicacion} className="tabular-nums">
            {formatDateEs(articulo.fechaPublicacion, "long")}
          </time>
        </div>
      </PageHero>

      <Section>
        <div className="mx-auto max-w-3xl">
          {articulo.imagenPortada && !articulo.contenido.includes(articulo.imagenPortada) ? (
            <div className="bg-surface border-border mb-10 flex justify-center overflow-hidden border p-3 sm:p-5">
              <picture>
                <source
                  srcSet={articulo.imagenPortada.replace(/\.jpeg$/i, ".webp")}
                  type="image/webp"
                />
                <img
                  src={articulo.imagenPortada}
                  alt={articulo.titulo}
                  className="max-h-[36rem] w-auto max-w-full object-contain"
                  decoding="async"
                  fetchPriority="high"
                />
              </picture>
            </div>
          ) : null}

          <div className="max-w-[65ch]">{renderContenido(articulo.contenido)}</div>

          <BlogContactoDirecto contacto={articulo.contactoDirecto} postTitulo={articulo.titulo} />

          <div className="border-brand-green-deep mt-12 flex flex-wrap items-center justify-between gap-4 border-t pt-8">
            <Button asChild variant="outline">
              <Link to="/blog">
                <ArrowLeft aria-hidden="true" strokeWidth={1.5} className="size-4" />
                Volver al blog
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: articulo.titulo,
                    text: articulo.resumen,
                    url: window.location.href,
                  });
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  toast.success("Enlace copiado al portapapeles");
                }
              }}
              className="text-muted-foreground hover:text-foreground"
            >
              <Share2 aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Compartir artículo
            </Button>
          </div>
        </div>
      </Section>
    </article>
  );
}
