---
version: 1
slug: "src-routes-index-tsx"
primary_target: "src/routes/index.tsx"
related_targets: []
---

# Surface brief: landing de la fundación (`/`)

Modo: Persuade. Públicos: aspirantes y familias, aliados y donantes, comunidades. Móvil primero.
Trabajo: en segundos, entender que FUNASF es una fundación profesional con ayuda real en Panamá, Colombia y Estados Unidos, con proyección global, y elegir una de dos puertas con el mismo peso: recibir una oportunidad (beca, formación, acompañamiento) o dar una oportunidad (donar, aliarse, voluntariado).
Salidas: página de donaciones (pago en línea, pasarela por definir), blog, portal estudiantil, portal docente y administración (estas tres bajo "Ingresar").
Prueba: hechos reales de `src/data/funasf.ts` (NIT, 19 programas, becas de hasta el 90 %, seis proyectos, sedes). Sin cifras de impacto, testimonios ni fotos de actividades inventadas; lo de Estados Unidos queda pendiente.
Diseño en iteración en FigCraft: `.impeccable/mocks/figcraft-landing/` (código aún no tocado).
Abierto: pasarela de pago, montos sugeridos, datos de Estados Unidos, fotos reales de actividades, versión multilingüe.

## Direction contract

THESIS: La landing es una funda de disco de sesión: un campo plano de color a sangre, una foto real en duotono recortada contra una esquina y titulares condensados enormes. Rechaza el hero dividido con fila de tarjetas y el crema con serif.
OWN-WORLD: Dorado FUNASF #E8A51E como campo dominante; tinta verde casi negra #10231A; cada país es una funda con su color plano (Panamá azul #2A6F97, Colombia dorado, Estados Unidos rojo #B3392F); fotos en duotono tinta más color de la funda; Barlow Condensed 600 en mayúsculas para titulares, Lato para texto; reglas de 2 px como única línea; sin sombras ni degradados.
STORY: El visitante lee el lema, ve los tres países y elige una de dos puertas del mismo peso; los formularios reales de beca y donación cierran la página; blog y portales quedan en Ingresar y en los créditos.
FIRST VIEWPORT: Campo dorado a sangre; foto duotono de Cali (la paloma) recortada contra la esquina superior derecha bajo la barra; lema en mayúsculas condensadas de unos 132 px a la izquierda; una frase debajo; a todo el ancho, dos líneas-título, "Quiero estudiar con beca" y "Quiero donar o aliarme", ninguna invertida en reposo (se invierten solo en hover y foco); Donar en la barra.
FORM: Funda de sesión (retador competitivo, posters-covers-sleeves-blue-note-session-sleeve) fusionada con la marca; seed:2338cd96ec2147e4. Interacción firma: al pasar de un país a otro la banda cambia de color y la foto se recorta de nuevo; las líneas-título se invierten en hover y foco.
FINISH: unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance
