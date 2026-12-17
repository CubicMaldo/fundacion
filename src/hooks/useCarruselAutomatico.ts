import { useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

export function useCarruselAutomatico(intervaloMs: number) {
  const [ref, api] = useEmblaCarousel({ loop: true });
  const [indice, setIndice] = useState(0);
  const [reproduciendo, setReproduciendo] = useState(false);

  useEffect(() => {
    setReproduciendo(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);

  useEffect(() => {
    if (!api) return;
    const alCambiar = () => setIndice(api.selectedScrollSnap());
    api.on("select", alCambiar);
    return () => {
      api.off("select", alCambiar);
    };
  }, [api]);

  useEffect(() => {
    if (!api || !reproduciendo) return;
    const espera = setTimeout(() => api.scrollNext(), intervaloMs);
    return () => clearTimeout(espera);
  }, [api, reproduciendo, indice, intervaloMs]);

  return { ref, api, indice, reproduciendo, setReproduciendo };
}
