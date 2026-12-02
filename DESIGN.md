---
name: FUNASF
description: Sistema visual institucional de la Fundación Internacional Amigos Sin Fronteras. Dark Spruce sobre Warm Ivory, dorado reservado a las oportunidades y serif editorial.
colors:
  dark-spruce: "#064e3b"
  warm-ivory: "#faf8f3"
  forest-green: "#087f5b"
  honey-gold: "#d9a02e"
  warm-sand: "#e8e5dc"
  muted-sage: "#718477"
  charcoal: "#252c29"
  sage-deep: "#56665b"
  forest-soft: "#e4f0ea"
  honey-light: "#e3b350"
  honey-on-dark: "#f2c46a"
  honey-deep: "#854d0e"
  card: "#ffffff"
  hairline: "#dbd7cb"
  alert: "oklch(0.55 0.2 27)"
  success-border: "#9fc8b6"
  warning: "oklch(0.62 0.13 75)"
  warning-soft: "oklch(0.965 0.04 85)"
  warning-border: "oklch(0.85 0.09 85)"
  danger-soft: "oklch(0.965 0.025 25)"
  danger-border: "oklch(0.85 0.07 25)"
  danger-deep: "oklch(0.4 0.14 27)"
  info: "oklch(0.5 0.1 245)"
  info-soft: "oklch(0.965 0.02 240)"
  info-border: "oklch(0.85 0.05 240)"
  info-deep: "oklch(0.38 0.09 245)"
typography:
  display:
    fontFamily: "Newsreader, Newsreader Fallback, Georgia, serif"
    fontSize: "4.25rem"
    fontWeight: 500
    lineHeight: 1.08
    letterSpacing: "-0.01em"
  headline:
    fontFamily: "Newsreader, Newsreader Fallback, Georgia, serif"
    fontSize: "2.25rem"
    fontWeight: 500
    lineHeight: 1.12
    letterSpacing: "-0.01em"
  title:
    fontFamily: "Newsreader, Newsreader Fallback, Georgia, serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.375
    letterSpacing: "-0.01em"
  body:
    fontFamily: "Karla, Karla Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.625
  body-lead:
    fontFamily: "Karla, Karla Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.625
  label:
    fontFamily: "Karla, Karla Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
  button:
    fontFamily: "Karla, Karla Fallback, ui-sans-serif, system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 600
    lineHeight: 1.43
rounded:
  sm: "4px"
  md: "6px"
  xl: "12px"
spacing:
  gutter: "20px"
  gutter-lg: "32px"
  stack-sm: "12px"
  stack-md: "24px"
  card-padding: "24px"
  section: "64px"
  section-lg: "96px"
  header: "72px"
  container-max: "1280px"
components:
  button-primary:
    backgroundColor: "{colors.dark-spruce}"
    textColor: "{colors.warm-ivory}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-gold:
    backgroundColor: "{colors.honey-gold}"
    textColor: "{colors.charcoal}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 20px"
    height: "40px"
  button-gold-hover:
    backgroundColor: "{colors.honey-light}"
  button-forest:
    backgroundColor: "{colors.forest-green}"
    textColor: "{colors.warm-ivory}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-forest-hover:
    backgroundColor: "{colors.dark-spruce}"
  button-outline:
    backgroundColor: "{colors.warm-ivory}"
    textColor: "{colors.dark-spruce}"
    typography: "{typography.button}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-outline-hover:
    backgroundColor: "{colors.forest-soft}"
  button-ghost-hover:
    backgroundColor: "{colors.warm-sand}"
    textColor: "{colors.dark-spruce}"
  input:
    backgroundColor: "transparent"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
    height: "36px"
  card:
    backgroundColor: "{colors.card}"
    textColor: "{colors.charcoal}"
    rounded: "{rounded.xl}"
    padding: "{spacing.card-padding}"
  header:
    backgroundColor: "{colors.warm-ivory}"
    textColor: "{colors.charcoal}"
    height: "{spacing.header}"
  band-deep:
    backgroundColor: "{colors.dark-spruce}"
    textColor: "{colors.warm-ivory}"
  footer:
    backgroundColor: "{colors.warm-sand}"
    textColor: "{colors.charcoal}"
---

# Design System: FUNASF

<!-- impeccable:design-map -->
Name: FUNASF
Colors: primary: dark-spruce #064e3b; secondary: forest-green #087f5b; tertiary: honey-gold #d9a02e; neutral: warm-ivory #faf8f3; neutral: warm-sand #e8e5dc; neutral: muted-sage #718477 (+1 more in the sidecar)
Fonts: Newsreader (display, headline, title); Karla (body, body-lead, label, button)
Spacing: gutter 20px, gutter-lg 32px, stack-sm 12px, stack-md 24px, card-padding 24px, section 64px, section-lg 96px, header 72px, container-max 1280px
Radius: sm 4px, md 6px, xl 12px
North Star: "El informe de campo"
Rules:
- The Single Gold Rule. El dorado no se convierte en un segundo color primario.
- The Forest On Sand Rule. Forest Green como texto solo va sobre Warm Ivory o blanco.
- The Recognizable Rule. Pocos colores y siempre los mismos, para que FUNASF se reconozca en cualquier recorte de la página.
- The No Default Palette Rule. Prohibido usar slate, gray, emerald, red, amber o blue de Tailwind; los neutros son los de arriba y los estados son los tokens de estado.
- (+4 more)
Elevation:
- Lift: 0 4px 12px -2px oklch(0.2 0.03 148 / 0.08), 0 2px 4px -2px oklch(0.2 0.03 148 / 0.04)
- Float: 0 14px 28px -6px oklch(0.08 0.025 155 / 0.44), 0 6px 12px -3px oklch(0.1 0.025 155 / 0.34), 0 2px 4px 0 oklch(0.08 0.025 155 / 0.24), inset 0 1px 0 oklch(0.98 0.01 85 / 0.14)
Don't:
- Don't usar el dorado como fondo de secciones, en hovers genéricos ni en más de una acción por vista.
- Don't usar Muted Sage para texto de lectura: queda en 3.76:1; usa Sage profundo.
- Don't repetir tarjetas idénticas con borde y sombra para todo el contenido (*card spam*).
- Don't poner un ícono dentro de un cuadrito tintado al inicio de cada tarjeta.
- Don't añadir píldoras o insignias decorativas sin función informativa o de navegación.
- Don't usar gradientes, brillos ni halos de fondo.
- Don't aplicar elevación o zoom de imagen al pasar el cursor como reflejo general.
- Don't escribir texto de lectura menor a 0.875rem.
- Don't usar blanco puro como fondo de página: el blanco es solo para tarjetas, menús y diálogos.
- Don't escribir a mano el trío fondo, texto y borde de un estado: usa `Badge` o `tonoEstado`.
- Don't usar fotos de stock, ilustraciones planas genéricas ni imágenes escaneadas de baja calidad como protagonistas.
- Don't mezclar radios distintos para el mismo tipo de componente en una misma vista.
Interfaces de trabajo (portales y panel administrativo):
- Pestañas y navegación de sección: subrayado de 2px en Dark Spruce sobre un filete; nunca relleno de color ni cápsula.
- Ítem activo de barra lateral: fondo Warm Ivory sobre Warm Sand, texto Dark Spruce semibold y `aria-current`.
- Listas antes que cajas: filas separadas con `divide-y` y filetes; nada de tarjetas dentro de tarjetas ni números en cuadritos tintados.
- Indicadores: una franja con divisores y cifras en `tabular-nums`, sin íconos en cuadrito ni colores por métrica.
- Estados (rol, inscripción, entrega, observación): siempre `Badge` con variante de estado y etiqueta legible, nunca el valor interno ni relleno sólido con texto blanco.
- Encender o apagar algo es un `Switch` con nombre accesible, no una píldora clicable.
- Títulos de página y de diálogo en Newsreader Dark Spruce (estilo base de `DialogTitle`); subtítulos dentro de la interfaz en Karla (`font-sans`).
- Textos en mayúscula inicial; números y datos con `tabular-nums`; monoespaciada solo para códigos y usuarios.
Map: src/styles.css
Map: src/components/ui/badge.tsx
Map: src/components/ui/tabs.tsx
Map: src/components/ui/dialog.tsx
Map: src/components/admin/AdminSidebar.tsx
Full: MaldoVault (`02_Projects/04_Client_Work/FUNASF/FUNASF_Sistema_Diseno_Detalle.md`)
