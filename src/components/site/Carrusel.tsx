import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCarruselAutomatico } from "@/hooks/useCarruselAutomatico";
import { cn } from "@/lib/utils";

export function Carrusel({
  imagenes,
  className,
}: {
  imagenes: { src: string; alt: string }[];
  className?: string;
}) {
  const { ref, api, indice, reproduciendo, setReproduciendo } = useCarruselAutomatico(5000);

  const controles = [
    { etiqueta: "Foto anterior", Icono: ChevronLeft, accion: () => api?.scrollPrev() },
    {
      etiqueta: reproduciendo ? "Pausar carrusel" : "Reproducir carrusel",
      Icono: reproduciendo ? Pause : Play,
      accion: () => setReproduciendo((v) => !v),
    },
    { etiqueta: "Foto siguiente", Icono: ChevronRight, accion: () => api?.scrollNext() },
  ];

  return (
    <figure aria-roledescription="carrusel" className={cn("my-8", className)}>
      <div ref={ref} className="bg-surface overflow-hidden rounded-md">
        <div className="flex">
          {imagenes.map((img, i) => (
            <img
              key={img.src}
              src={img.src}
              alt={img.alt}
              aria-hidden={i !== indice}
              loading={i === 0 ? "eager" : "lazy"}
              fetchPriority={i === 0 ? "high" : "auto"}
              className="aspect-[3/2] w-full shrink-0 object-contain"
            />
          ))}
        </div>
      </div>
      <figcaption className="mt-3 flex items-center justify-between gap-4">
        <span className="text-muted-foreground text-sm tabular-nums">
          {indice + 1} de {imagenes.length}
        </span>
        <span className="flex gap-2">
          {controles.map(({ etiqueta, Icono, accion }) => (
            <Button
              key={etiqueta}
              type="button"
              variant="outline"
              size="icon"
              aria-label={etiqueta}
              onClick={accion}
            >
              <Icono aria-hidden="true" strokeWidth={1.5} className="size-4" />
            </Button>
          ))}
        </span>
      </figcaption>
    </figure>
  );
}
