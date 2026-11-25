# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Tres públicos confirmados, todos con el mismo peso al definir el sitio unificado de la fundación:

- **Aspirantes y familias** (jóvenes, adultos y familias de Cali y el Caribe colombiano): buscan beca, carrera técnica laboral, requisitos e inscripción. Es lo que cubre hoy el sitio.
- **Aliados y donantes** (empresas, instituciones educativas, voluntarios, ciudadanos): quieren verificar que la fundación es real y transparente, y apoyarla o aliarse en Colombia, Panamá y otros países.
- **Comunidades beneficiarias** de programas de salud, emprendimiento y apoyo social en cada territorio.

Además hay usuarios internos autenticados: estudiantes matriculados (portal estudiantil), docentes (portal docente) y personal administrativo (panel de administración). El cliente quiere poder actualizar contenido sin depender de un técnico (decisión abierta: quién edita y con qué frecuencia).

## Product Purpose

FUNASF (Fundación Internacional Amigos Sin Fronteras) es una organización sin ánimo de lucro, nacida en Panamá y con operación principal en Colombia. Desarrolla programas de educación y formación técnica, salud y bienestar, desarrollo social, emprendimiento y solidaridad.

El sitio nació como portal educativo (programas, admisiones, portales de estudiantes y docentes). Desde noviembre de 2026 el cliente pidió que sea **la única plataforma de toda la fundación**: lo educativo y todos los proyectos en Colombia, Panamá y los demás países donde tiene presencia, sin dos sitios para dos conceptos.

**Trabajo número uno del sitio (confirmado):** ser el hogar de todos los proyectos. Cada país y cada proyecto debe tener su espacio y la fundación debe poder actualizarlo sin ayuda técnica. Captar matrículas y becas sigue siendo función importante, pero no el único criterio de éxito.

**Forma del sitio (confirmado 2026-11-21):** la portada funciona como una landing page de la fundación y es la puerta hacia cinco salidas: página de donaciones, blog, portal estudiantil, portal docente y panel administrativo. Las dos acciones principales tienen el mismo peso: **recibir una oportunidad** (beca, estudio, acompañamiento) y **dar una oportunidad** (donar, aliarse, voluntariado).

## Positioning

Una fundación con origen internacional (nació en Panamá, opera en Colombia) cuyo mensaje central es que la educación y la solidaridad no tienen fronteras. Lema: "Porque la educación no tiene fronteras." Secundario: "Una oportunidad puede comenzar con una conversación."

El cliente quiere que la landing transmita una fundación **profesional, de enfoque claro y ayuda real**: que brinda oportunidades y futuro a quienes hoy no los tienen, con presencia en varios países y proyección a ser más global.

## Operating Context

- Cliente: la fundación, que contrata a la agencia para manejar el sitio y sus actualizaciones. Hay una reunión de cierre de alcance y contrato pendiente (martes siguiente a 2026-11-11); el sitio está retirado de Vercel y solo existe en local hasta que se formalice.
- El contacto con aspirantes ocurre sobre todo por WhatsApp y formulario de inscripción; hay barra móvil fija y botón flotante de WhatsApp.
- Sedes: Cali (principal), Costa Atlántica, Cesar y Panamá; presencia en el Valle, Atlántico y Cesar, con proyección internacional.
- Países con presencia real que la landing puede nombrar (confirmado 2026-11-21): **Panamá, Colombia y Estados Unidos**. Lo que la fundación hace en Estados Unidos (ciudad, proyectos, contacto) aún no está documentado: marcarlo PENDIENTE, no inventarlo.
- Los programas técnicos se ofrecen mediante alianzas con instituciones educativas, con becas de hasta el 90 %.

## Capabilities and Constraints

- Sitio institucional público, programas y becas, inscripción, blog, galería, contacto, trabaja con nosotros, alianzas y voluntariado.
- Portal estudiantil, portal docente y panel de administración (blog, galería, programas, cursos, usuarios, mensajes, inscripciones, configuración), sobre Supabase con roles y RLS.
- **Regla de contenido del repo:** los datos institucionales vienen solo del documento "Contenido Web FUNASF" y del RUT; lo que falte se marca PENDIENTE y lo suministra el cliente. No se agregan datos por iniciativa propia.
- Rutas públicas existentes no se mueven (SEO y URLs indexadas); lo nuevo se agrega.
- Donaciones (confirmado 2026-11-21): página propia dentro del sitio con pago en línea. Pasarela aún por definir (Wompi, PayU, Stripe u otra); montos sugeridos, recurrencia y certificados de donación también pendientes.
- Decisiones abiertas: dónde se hospeda (Vercel vs. Hostinger), qué pasarela de pago, si el contenido será multilingüe (relevante con Estados Unidos), cuántos proyectos hay hoy por país, si lo académico cambia.
- Idioma del sitio: español (Colombia).

## Brand Commitments

- Nombre legal: FUNDACION INTERNACIONAL AMIGOS SIN FRONTERAS (sigla FUNASF). NIT 901964394-1.
- Logo y emblema en `public/images/` (logo.svg, logo-emblem.svg).
- Frases de marca del cliente: "Somos los pies, las manos y la voz de los más necesitados." y "Aquí la solidaridad no conoce fronteras."
- Valores confirmados: Solidaridad, Respeto, Responsabilidad, Inclusión, Transparencia, Amor, Esperanza.

## Evidence on Hand

- Datos institucionales en `src/data/funasf.ts` (misión, visión, reseña histórica, propósito, valores, sedes, contactos) provenientes del documento del cliente y el RUT.
- Fotos de sedes en `public/images/sedes/` y de blog en `public/blog/`; la del hero actual es una fachada escaneada de baja calidad y no sirve como prueba visual.
- **Ausencias confirmadas (no fabricar):** el cliente no ha entregado todavía fotos reales de actividades, testimonios, cifras verificables de impacto, ni información de Panamá y demás países. Ningún trabajo futuro debe inventar testimonios, cifras, beneficiarios ni proyectos.

## Product Principles

1. **Un solo hogar para todo:** lo educativo es un programa más dentro de la fundación, no el sitio entero.
2. **La fundación edita sin técnico:** cada tipo de contenido nuevo nace con su pantalla de administración.
3. **Confianza antes que adorno:** solo datos y fotos reales y verificables; lo que falta se marca como pendiente.
4. **Sin fronteras:** la estructura debe escalar de forma natural a más países y proyectos.
5. **Camino claro para cada visitante:** aspirante, aliado y beneficiario deben encontrar su vía sin leer lo de los demás.
6. **Recibir y dar pesan igual:** la landing nunca convierte a la fundación en solo un instituto de becas ni solo en una causa para donar; las dos puertas conviven al mismo nivel.

## Accessibility & Inclusion

Público amplio y en parte en condición de vulnerabilidad, con uso móvil probable (a confirmar con analítica) y conexiones variables: español claro, texto legible, objetivos táctiles cómodos, imágenes ligeras y contraste AA. No se estableció un estándar formal adicional.
