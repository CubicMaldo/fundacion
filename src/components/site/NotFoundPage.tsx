import { Link } from "@tanstack/react-router";
import { buttonVariants } from "@/components/ui/button";

export function NotFoundPage() {
  return (
    <div className="bg-background flex min-h-[70dvh] items-center justify-center px-5 py-20">
      <div className="max-w-md text-center">
        <p className="text-brand-green-deep text-sm font-semibold tabular-nums">Error 404</p>
        <h1 className="text-brand-green-deep mt-2 text-4xl">Página no encontrada</h1>
        <p className="text-muted-foreground mt-3 text-base leading-relaxed">
          La página que buscas no existe o fue movida.
        </p>
        <div className="mt-8">
          <Link to="/" className={buttonVariants({ size: "lg" })}>
            Volver al inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
