import type { ArticuloBlog } from "@/services/api";

export function seleccionarActualidad(articulos: ArticuloBlog[], hoy: string) {
  const recientes = [...articulos].sort((a, b) =>
    b.fechaPublicacion.localeCompare(a.fechaPublicacion),
  );
  const principal = recientes.find((a) => a.destacado) ?? recientes[0];
  const resto = recientes.filter((a) => a !== principal);
  const eventos = resto
    .filter((a) => a.fechaEvento && a.fechaEvento >= hoy)
    .sort((a, b) => a.fechaEvento!.localeCompare(b.fechaEvento!))
    .slice(0, 3);
  const noticias = resto.filter((a) => !eventos.includes(a)).slice(0, 3);

  return { principal, eventos, noticias };
}
