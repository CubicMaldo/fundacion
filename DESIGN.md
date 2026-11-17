---
name: FUNASF
description: Sistema visual institucional de la Fundación Internacional Amigos Sin Fronteras: verde follaje, dorado miel y papel cálido, con serif editorial.
colors:
  foliage: "#285d3d"
  foliage-deep: "#193f28"
  foliage-soft: "#eaf2ec"
  honey: "#d69d30"
  honey-light: "#e3b14d"
  honey-on-dark: "#fad074"
  earth: "#854d0e"
  cream: "#fbf5ea"
  accent-ink: "#152b1d"
  warm-paper: "oklch(0.988 0.006 95)"
  paper-surface: "oklch(0.976 0.011 92)"
  sand: "oklch(0.962 0.022 86)"
  card: "oklch(1 0 0)"
  ink: "oklch(0.225 0.028 148)"
  muted-ink: "oklch(0.43 0.025 125)"
  hairline: "oklch(0.885 0.02 91)"
  on-foliage: "oklch(0.985 0.01 95)"
  alert: "oklch(0.55 0.2 27)"
  border-strong: "oklch(0.8 0.025 90)"
  foliage-mist: "#d3e0d6"
  success: "oklch(0.45 0.09 155)"
  success-soft: "#eaf2ec"
  success-border: "oklch(0.82 0.05 155)"
  success-deep: "#193f28"
  warning: "oklch(0.62 0.13 75)"
  warning-soft: "oklch(0.965 0.04 85)"
  warning-border: "oklch(0.85 0.09 85)"
  warning-deep: "#854d0e"
  danger-soft: "oklch(0.965 0.025 25)"
  danger-border: "oklch(0.85 0.07 25)"
  danger-deep: "oklch(0.4 0.14 27)"
  info: "oklch(0.5 0.1 245)"
  info-soft: "oklch(0.965 0.02 240)"
  info-border: "oklch(0.85 0.05 240)"
  info-deep: "oklch(0.38 0.09 245)"
typography:
  display:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.75rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 600
    lineHeight: 1.11
    letterSpacing: "-0.015em"
  title:
    fontFamily: "Newsreader, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Karla, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-lead:
    fontFamily: "Karla, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Karla, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: "0.06em"
  button:
    fontFamily: "Karla, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
rounded:
  sm: "4px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  2xl: "16px"
  3xl: "20px"
spacing:
  gutter: "20px"
  gutter-lg: "32px"
  stack-sm: "12px"
  stack-md: "24px"
  card-padding: "24px"
  section: "64px"
  section-lg: "96px"
  container-max: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.foliage}"
    textColor: "{colors.on-foliage}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-primary-hover:
    backgroundColor: "{colors.foliage-deep}"
  button-gold:
    backgroundColor: "{colors.honey}"
    textColor: "{colors.foliage-deep}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 28px"
    height: "44px"
  button-gold-hover:
    backgroundColor: "{colors.honey-light}"
  button-outline:
    backgroundColor: "{colors.warm-paper}"
    textColor: "{colors.foliage}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-outline-hover:
    backgroundColor: "{colors.foliage-soft}"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
    height: "36px"
  card-institucional:
    backgroundColor: "{colors.card}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
  topbar:
    backgroundColor: "{colors.foliage-deep}"
    textColor: "{colors.on-foliage}"
    typography: "{typography.label}"
  footer:
    backgroundColor: "{colors.foliage-deep}"
    textColor: "{colors.on-foliage}"
---

# Design System: FUNASF

## Overview

**Creative North Star: "La casa abierta"**

FUNASF se presenta como una casa de puertas abiertas: un lugar firme, cálido y verificable donde cada país y cada proyecto es una habitación de la misma casa. El sistema combina un verde follaje profundo con un dorado miel de uso escaso, sobre un papel cálido (nunca blanco puro), y una serif editorial para los titulares. La estructura es la de un informe de campo bien cuidado más que la de un folleto: texto, listas y espacio hacen el trabajo, y las cajas solo aparecen cuando agrupan algo que de verdad es una unidad.

El tono es **institucional y confiable, editorial y sobrio, esperanzador y cercano**. Debe poder sostener una página de beca, la ficha de un proyecto en Panamá y el informe de una comunidad con el mismo lenguaje. La confianza viene de lo real: fotografía de personas y lugares verdaderos, datos con fuente, cifras que se pueden comprobar. Lo que aún no existe se marca como pendiente en vez de maquillarse.

Rechazos confirmados: el aspecto de plantilla genérica de IA (rejillas de tarjetas idénticas, íconos en cuadritos, píldoras decorativas, brillos y gradientes difusos, hover en todo) y la fotografía de stock o ilustración plana sin contexto.

**Key Characteristics:**
- Papel cálido, verde follaje como voz principal, dorado miel como señal de acción.
- Serif editorial (Newsreader) para titulares, sans humanista (Karla) para el resto.
- Plano por defecto: borde fino y fondo tonal en vez de sombra; la profundidad responde a un estado.
- Componentes firmes y sobrios: esquinas moderadas, un botón dominante por vista.
- Fotografía real y datos verificables antes que adorno.

## Colors

Paleta de follaje, miel y papel: verdes desaturados de tono bosque, un dorado cálido y neutros crema con un matiz verde-amarillo apenas perceptible. Todos los colores viven como variables semánticas en `src/styles.css` (valores en `oklch` salvo los de marca, en hex).

### Primary
- **Verde follaje** (`#285d3d`): la voz de la fundación. Botón principal sobre fondos claros, enlaces, foco, íconos de marca y fondos de bandas institucionales.
- **Verde follaje profundo** (`#193f28`): hover del botón principal, barra superior, pie de página y la base de los fondos oscuros.
- **Verde follaje suave** (`#eaf2ec`): fondo de hover en botones de contorno, estados seleccionados y zonas de apoyo.

### Secondary
- **Dorado miel** (`#d69d30`): acción dominante sobre fondo oscuro (hero) y acentos. Texto encima: verde profundo.
- **Dorado miel claro** (`#e3b14d`): hover del dorado.
- **Dorado miel sobre oscuro** (`#fad074`): texto y detalles dorados sobre verde profundo (lema, etiquetas, foco en pie de página).

### Tertiary
- **Marrón tierra** (`#854d0e`): etiquetas pequeñas (eyebrow) y texto de apoyo cálido sobre papel claro. Es el mismo valor que usa el dorado oscuro.
- **Crema** (`#fbf5ea`): fondos de bloques cálidos.
- **Tinta verde** (`#152b1d`): texto sobre dorado.

### Neutral
- **Papel cálido** (`oklch(0.988 0.006 95)`): fondo de página.
- **Superficie papel** (`oklch(0.976 0.011 92)`): bandas alternas de sección.
- **Arena** (`oklch(0.962 0.022 86)`): fondo secundario y tarjetas apagadas.
- **Tarjeta** (`oklch(1 0 0)`): único blanco puro, reservado a superficies de tarjeta.
- **Tinta** (`oklch(0.225 0.028 148)`): texto principal.
- **Tinta apagada** (`oklch(0.43 0.025 125)`): texto secundario.
- **Filete** (`oklch(0.885 0.02 91)`): bordes y divisores.
- **Sobre follaje** (`oklch(0.985 0.01 95)`): texto sobre verde.
- **Alerta** (`oklch(0.55 0.2 27)`): errores y acciones destructivas.
- **Filete fuerte** (`oklch(0.8 0.025 90)`): bordes de campos y divisores que deben verse más.
- **Niebla de follaje** (`#d3e0d6`): texto secundario sobre verde profundo.

### Estados
Cuatro tonos para estados del sistema (éxito, aviso, peligro, información), derivados de la paleta de marca y no de los colores por defecto de Tailwind. Cada tono trae **suave** (fondo), **borde**, **base** (íconos y rellenos) y **profundo** (texto). El texto de un estado va siempre en su tono profundo sobre su fondo suave; el tono base solo se usa en íconos y rellenos, porque el aviso base sobre blanco queda en 3.7:1.

| Estado | Fondo suave | Texto profundo | Contraste |
| :--- | :--- | :--- | :--- |
| Éxito | `#eaf2ec` | `#193f28` | 10.3:1 |
| Aviso | `oklch(0.965 0.04 85)` | `#854d0e` | 6.2:1 |
| Peligro | `oklch(0.965 0.025 25)` | `oklch(0.4 0.14 27)` | 8.8:1 |
| Información | `oklch(0.965 0.02 240)` | `oklch(0.38 0.09 245)` | 9.0:1 |

### Named Rules
**The No Default Palette Rule.** Prohibido usar slate, gray, emerald, red, amber o blue de Tailwind: los neutros son los tonos cálidos de arriba y los estados son los tokens de estado. El gris frío no combina con el papel cálido.
**The One Voice Rule.** El verde follaje es la identidad; el dorado miel es una señal, no un fondo. El dorado aparece en una sola acción dominante por pantalla y en detalles puntuales; si todo es dorado, nada lo es.
**The Warm Paper Rule.** El fondo de página nunca es blanco puro ni negro; el blanco solo existe como superficie de tarjeta.
**The Token Only Rule.** Ningún color fuera de las variables de marca (sin verdes de la paleta de Tailwind, sin gradientes morados o azules). Un color nuevo se agrega primero como token.

## Typography

**Display Font:** Newsreader (con Georgia, serif de respaldo)
**Body Font:** Karla (con ui-sans-serif, system-ui, sans-serif de respaldo)

**Character:** Una serif editorial de contraste suave para dar voz humana y credibilidad de publicación, emparejada con un sans humanista de lectura clara. Los titulares usan `text-wrap: balance` y los párrafos `text-wrap: pretty`.

### Hierarchy
- **Display** (700, `clamp(2.75rem, 7vw, 6rem)`, 0.98): titular del hero de la portada, con tope de 6rem y tracking de -0.025em.
- **Headline** (600, 2.25rem desde `md`, 1.875 rem en móvil, ~1.1): encabezado de sección (`SectionHeading`) y titular de páginas internas.
- **Title** (700, 1.25rem, 1.4): título de tarjeta o bloque dentro de una sección.
- **Body** (400, 1rem, 1.625): texto corrido; ancho de línea de 65 a 75 caracteres.
- **Body lead** (400, 1.125rem, 1.625): introducción bajo el titular.
- **Label** (600, 0.75rem, tracking 0.06em, mayúsculas): etiqueta superior de sección (eyebrow); discreta, en marrón tierra sobre claro y dorado miel sobre oscuro.
- **Button** (600, 0.875rem): texto de botones.

### Named Rules
**The Smallest Readable Rule.** Ningún texto de lectura baja de 0.875rem; 0.75rem solo para etiquetas cortas y metadatos. Nada de 9 a 11 px en paneles ni en tarjetas.
**The Tabular Numbers Rule.** Cifras, teléfonos y fechas usan `tabular-nums`.

## Layout

Contenedor institucional (`container-page`): ancho completo hasta 80rem (1280px) centrado, con gutter de 20px en móvil y 32px desde 1024px. Las secciones respiran con 64px de padding vertical (96px desde `lg`) y alternan fondo papel, superficie y banda profunda para dar ritmo sin recurrir a cajas.

El espaciado es una escala de múltiplos de 4: separaciones de 12px entre elementos de lista, 24px entre bloques y 24px de padding interno uniforme en tarjetas (mismo valor en los cuatro lados). La rejilla es de 1, 2 o 3 columnas según el contenido y colapsa a una columna en móvil con barra fija inferior de acción. Los encabezados de sección se alinean a la izquierda salvo bloques de portada de una sola idea.

## Elevation & Depth

**Plano por defecto.** Las superficies se separan con borde fino (filete) y fondo tonal (papel, superficie, arena). La sombra aparece solo en elementos flotantes (menús, diálogos). Ya está aplicado en el código: las tarjetas y los botones no llevan sombra en reposo, `card-institucional` es plana y solo cambia el color del borde cuando es un enlace, y se eliminaron el levantar 2px y el zoom de imagen al pasar el cursor.

### Shadow Vocabulary
- **Soft** (`box-shadow: 0 1px 3px 0 oklch(0.2 0.03 148 / 0.05), 0 1px 2px -1px oklch(0.2 0.03 148 / 0.04)`): apenas perceptible; separación mínima en superficies que ya tienen borde.
- **Lift** (`box-shadow: 0 4px 12px -2px oklch(0.2 0.03 148 / 0.08), 0 2px 4px -2px oklch(0.2 0.03 148 / 0.04)`): solo para elementos flotantes (menús, popovers, diálogos) y estados de foco en botones.

### Named Rules
**The Flat-By-Default Rule.** Una superficie en reposo no lleva sombra. Si necesitas jerarquía, usa fondo y borde, no elevación.

## Shapes

Esquinas moderadas y consistentes, con una escala de solo tres valores: 6px (`rounded-md`) en botones, campos y etiquetas; 12px (`rounded-xl`) en tarjetas y contenedores; círculo completo solo para avatares e indicadores. Ya no se usan `rounded-lg`, `rounded-2xl` ni `rounded-3xl` fuera de los componentes base de `ui/`. Bordes de 1px en filete; sin trazos gruesos ni siluetas decorativas. Las imágenes llevan un contorno interior casi invisible (1px a 8% de negro) para asentarlas sobre el papel.

Decisión de coherencia: el botón base usa 6px, pero varios CTAs de portada lo sobrescriben a 12px; el sistema fija un solo radio por tipo de componente y no mezcla ambos en una misma vista.

## Components

Firmes y sobrios: un botón dominante por vista, etiquetas claras en español, objetivos táctiles cómodos.

### Buttons
- **Shape:** esquina moderada (6px), altura de 40px por defecto, 44px en tamaño grande, 36px en pequeño.
- **Primary:** relleno verde follaje, texto sobre follaje, hover a verde profundo. Es la acción principal sobre fondo claro.
- **Gold:** relleno dorado miel con texto verde profundo, hover a dorado claro. Es la acción dominante sobre fondo oscuro; una por vista.
- **Outline / Secondary:** fondo papel, texto y borde verde al 30%, hover a verde suave. Variante invertida para fondos oscuros (borde y texto sobre follaje, hover con velo del 10%).
- **Hover / Focus:** transición de 150ms `ease-out`; en pulsación escala a 0.98; foco visible con anillo de 2px verde (dorado sobre fondos oscuros).

### Badges de estado
Componente `Badge` (`src/components/ui/badge.tsx`) con variantes `success`, `warning`, `danger`, `info` y `neutral` que usan los tokens de estado: fondo suave, texto profundo y borde del tono. Para elementos que no son `Badge` existe el mapa `tonoEstado` con las mismas clases. No se escriben combinaciones de color de estado a mano.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** tarjeta blanca sobre papel o superficie.
- **Shadow Strategy:** ninguna en reposo (ver Elevación).
- **Border:** filete de 1px.
- **Internal Padding:** 24px uniforme.
- **Regla:** solo cuando agrupa una unidad real (un proyecto, una sede, un programa). No se trocea todo en tarjetas.

### Inputs / Fields
- **Style:** borde de filete de 1px, esquina de 6px, fondo transparente, altura de 36px (40px recomendado en formularios largos).
- **Focus:** anillo de 1px verde, sin brillo.
- **Error / Disabled:** texto y borde en alerta con mensaje en español junto al campo; deshabilitado al 50% de opacidad.

### Navigation
- **Style:** barra superior verde profundo (solo desde `lg`) con teléfono, correo y accesos a portales (texto de 12px, punto dorado como marca), y barra principal fija de 80px sobre papel cálido, con filete inferior, sombra mínima al hacer scroll, logo, menús desplegables y un botón verde de postulación.
- **Mobile treatment:** menú lateral deslizante de 22rem máximo, botón de menú de 44px y barra de acción fija en el borde inferior con WhatsApp y postulación.

### Hero y bandas profundas
Bloque de titular con fondo de degradado verde (de `#173b24` a `#285d3d`) y texto sobre follaje. Se usa con mesura: portada y cabeceras de página interna. Etiqueta superior en dorado miel sobre oscuro.

## Do's and Don'ts

### Do:
- **Do** usar solo tokens de color de marca; un color nuevo se declara primero como variable.
- **Do** dejar un único botón dorado o primario dominante por vista.
- **Do** usar fotografía real de actividades, personas y sedes; si falta, marcar como pendiente y no rellenar con stock.
- **Do** variar la estructura entre secciones: listas abiertas, texto editorial, filetes y bandas de fondo, no solo rejillas de tarjetas.
- **Do** anclar cada cifra a una fuente y a un contexto concreto, y mostrar el NIT como dato legal en el pie, no como métrica.
- **Do** mantener `text-wrap: balance` en titulares, `tabular-nums` en cifras y foco visible en todo elemento interactivo.
- **Do** dimensionar y comprimir imágenes (WebP, tamaños acordes al contenedor) y cargarlas de forma diferida salvo la principal.

### Don't:
- **Don't** repetir tarjetas idénticas con borde y sombra para todo el contenido (*card spam*).
- **Don't** poner un ícono dentro de un cuadrito tintado al inicio de cada tarjeta.
- **Don't** añadir píldoras o insignias decorativas ("Convocatoria 2026", "Comunidad activa") sin función informativa o de navegación; el ícono `Sparkles` queda fuera.
- **Don't** usar gradientes morados, azules o difusos, ni brillos o halos de fondo.
- **Don't** aplicar elevación o zoom de imagen al pasar el cursor como reflejo general; el hover se reserva a elementos interactivos y es un solo gesto coherente.
- **Don't** escribir texto de lectura menor a 0.875rem ni usar tamaños de 9 a 11 px.
- **Don't** introducir colores fuera de la paleta ni blanco puro como fondo de página; las paletas por defecto de Tailwind (slate, gray, emerald, red, amber, blue) están prohibidas: usa neutros cálidos y tokens de estado.
- **Don't** escribir a mano el trío fondo, texto y borde de un estado: usa `Badge` o `tonoEstado`.
- **Don't** dejar componentes de librería sin uso en `src/components/ui`: se agrega cuando se necesita.
- **Don't** usar fotos de stock, ilustraciones planas genéricas ni imágenes escaneadas de baja calidad como protagonistas.
- **Don't** mezclar radios de esquina distintos para el mismo tipo de componente en una misma vista.
