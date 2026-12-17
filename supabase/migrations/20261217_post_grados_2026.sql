INSERT INTO public.articulos
  (slug, titulo, resumen, contenido, autor_nombre, categoria, imagen_portada, estado, fecha_publicacion)
VALUES (
  'grados-2026',
  'Grados 2026',
  'Nuestros graduandos de 2026 recibieron sus diplomas en Belleza Integral, Auxiliar en Enfermería y Bachillerato Académico.',
  $post$Así celebramos los grados de 2026 en FUNASF. Felicitamos a cada graduando y a las familias que acompañaron este logro.

![Graduandos de Bachillerato Académico con sus diplomas](/blog/grados-2026-2.jpg)
![Graduandas de Auxiliar en Enfermería con sus diplomas](/blog/grados-2026-3.jpg)
![Graduandas de Belleza Integral con sus diplomas](/blog/grados-2026-1.jpg)$post$,
  'Comunidad FUNASF',
  'Logros',
  '/blog/grados-2026-2.jpg',
  'publicado',
  '2026-12-16T12:00:00Z'
)
ON CONFLICT (slug) DO NOTHING;
