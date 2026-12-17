# Feature Map — FUNASF

- **Surface**: Web SSR/SPA (TanStack Start + React 19 + Supabase + fallback local `src/data/`).
- **Run & Ready**: `npm run dev` (HTTP 200 en `/`, título `FUNASF Colombia`) · **Verify**: `npm run verify` (`OK (<ms>ms)`).

## Rutas Públicas (`SiteLayout`)

| Feature | User Path (URL / Entry) | Key Files | Proof of Working |
|---|---|---|---|
| Portada institucional | `/` | `src/routes/index.tsx`, `src/components/site/home/Landing.tsx` | Hero, hechos, Actualidad (destacado y próximos eventos desde /admin/blog), líneas sociales y FAQ renderizan con SSR + fallback |
| Quiénes somos | `/quienes-somos` (`#mision`, `#valores`, `#sedes`) | `src/routes/quienes-somos.tsx`, `src/data/funasf.ts` | Secciones ancladas y datos institucionales visibles sin errores |
| Programas y becas | `/estudia` (`#becas`, `#matriculas`, `#faq`) | `src/routes/estudia.tsx` | Condiciones de beca hasta 90 %, requisitos y acordeón FAQ |
| Catálogo de programas | `/programas` -> filtrar área / buscar | `src/routes/programas/index.tsx`, `src/components/site/ProgramCatalog.tsx` | Filtros actualizan tarjetas y enlaces a cada ficha |
| Ficha de programa | `/programas/$slug` -> click `Postularme` | `src/routes/programas/$slug.tsx`, `src/lib/seo.ts` | Detalle, modalidades, perfil, JSON-LD `Course` y enlace con `?programa=` |
| Inscripción y beca | `/inscripcion` (`?programa=<slug>`) -> enviar | `src/routes/inscripcion.tsx`, `src/components/site/InscripcionForm.tsx` | Valida campos, inserta en `inscripciones` y dispara notificación dual |
| Blog y noticias | `/blog` -> `/blog/$slug` | `src/routes/blog/index.tsx`, `src/routes/blog/$slug.tsx`, `src/components/site/BlogContactoDirecto.tsx` | Lista artículos publicados; detalle parsea bloques y muestra contacto directo |
| Galería de actividades | `/galeria` -> filtrar categoría | `src/routes/galeria.tsx` | Filtra registros fotográficos desde Supabase o respaldo local |
| Proyectos y acción social | `/portal-informativo` (`#talleres`, `#voluntariado`) | `src/routes/portal-informativo.tsx` | Líneas sociales, emprendimiento y alianzas visibles |
| Contacto | `/contacto` | `src/routes/contacto.tsx` | Envía mensaje a `mensajes_contacto` |
| Donaciones en línea | `/donar` -> Wompi -> `/donar/resultado?id=` (botón `Donar` del header y la portada) | `src/routes/donar/index.tsx`, `src/routes/donar/resultado.tsx`, `public/api/wompi.php` | PHP firma el checkout, Wompi redirige y el resultado consulta la transacción; webhook en `/api/wompi.php?accion=eventos` |
| Trabaja con nosotros y Legal | `/trabaja-con-nosotros`, `/politica-privacidad`, `/tratamiento-datos`, `/terminos-condiciones` | `src/routes/trabaja-con-nosotros.tsx`, `src/components/site/LegalDocument.tsx` | Cláusulas legales y enlaces de retorno operativos |

## Portal Estudiantil (`StudentPortalLayout`)

| Feature | User Path (URL / Entry) | Key Files | Proof of Working |
|---|---|---|---|
| Acceso por ruta o subdominio | `/portal-estudiantil` o `estudiantes.*` / `?subdomain=estudiantes` | `src/routes/portal-estudiantil.tsx`, `src/hooks/useStudentSubdomain.ts`, `src/components/site/portal-estudiantil/StudentPortalLayout.tsx` | Monta intranet dedicada y sincroniza pestañas por `#hash` |
| Expediente, notas y entregas | `/portal-estudiantil#expediente` | `src/components/site/portal-estudiantil/PortalEstudiantilView.tsx`, `src/components/site/portal-estudiantil/ExpedienteEstudiante.tsx`, `src/services/academico.ts` | Muestra materias, desglose ponderado, evidencias y modal Mi Perfil/Clave |
| Aulas, trámites y calendario | `#plataformas`, `#tramites`, `#calendario` | `src/components/site/portal-estudiantil/PlataformasEstudio.tsx`, `src/components/site/portal-estudiantil/TramitesEstudianteDialog.tsx` | Abre aulas virtuales y registra solicitudes de constancias en contacto |

## Portal Docente (`DocenteLayout`)

| Feature | User Path (URL / Entry) | Key Files | Proof of Working |
|---|---|---|---|
| Mis cursos asignados | `/docente` (rol `docente` o `admin`) | `src/routes/docente/index.tsx`, `src/components/docente/DocenteLayout.tsx`, `src/hooks/useRequireRole.ts` | Lista cursos asignados; modal Mi Cuenta actualiza teléfono/clave |
| Gestión académica de curso | `/docente/$cursoId` | `src/routes/docente/$cursoId.tsx`, `src/services/academico.ts` | Edita malla (100 %), asienta notas, califica entregas, observaciones, CSV y cierre |

## Panel Administrativo (`AdminLayout`)

| Feature | User Path (URL / Entry) | Key Files | Proof of Working |
|---|---|---|---|
| Login unificado por rol | `/admin/login` (`?portal=`, `?redirect=`, `?reason=`) | `src/routes/admin/login.tsx`, `src/lib/auth-context.tsx` | Autentica por correo/documento/usuario y redirige según rol o redirect seguro |
| Dashboard CMS | `/admin` (rol `editor` o `admin`) | `src/routes/admin/index.tsx`, `src/components/admin/AdminLayout.tsx` | KPIs, últimas inscripciones y mensajes sin errores |
| CRUD Programas y Blog | `/admin/programas(/nuevo/$id)`, `/admin/blog(/nuevo/$id)` | `src/routes/admin/programas/`, `src/routes/admin/blog/`, `src/components/admin/ProgramaForm.tsx`, `src/components/admin/ArticuloForm.tsx` | Crea, edita y elimina registros con slug y subida de imágenes |
| Galería y Configuración | `/admin/galeria`, `/admin/configuracion` | `src/routes/admin/galeria/index.tsx`, `src/routes/admin/configuracion/index.tsx`, `src/components/admin/ImageUploader.tsx` | Sube fotos y actualiza contacto/institucional/becas en vivo |
| Cursos, Inscripciones y Mensajes | `/admin/cursos`, `/admin/inscripciones`, `/admin/mensajes` | `src/routes/admin/cursos/index.tsx`, `src/routes/admin/inscripciones/index.tsx`, `src/routes/admin/mensajes/index.tsx` | Crea cursos/matrículas, exporta CSV y gestiona estados de aspirantes |
| Gestión de usuarios | `/admin/usuarios` (solo `admin`) | `src/routes/admin/usuarios/index.tsx`, `supabase/functions/admin-usuarios/index.ts` | Crea/edita/desactiva cuentas y matrículas vía Edge Function |

## Gotchas

- **Modo sin Supabase (`!isConfigured`)**: Sin `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`, el sitio cae a `src/data/` y en `vite dev` el login admite cuentas demo según pestaña/identificador.
- **Permisos por rol**: `admin` hereda acceso a `/admin`, `/docente` y `/admin/usuarios`; `editor` solo entra a `/admin` (sin `/admin/usuarios`); `docente` solo a `/docente`; `estudiante` solo a `/portal-estudiantil`.
- **Subdominio en local**: Probar el layout estudiantil sin DNS usando `/?subdomain=estudiantes` (volver con `/?subdomain=principal`).
- **Malla evaluativa**: El cierre de curso en `/docente/$cursoId` exige que los componentes sumen `100 %` y notas en rango `0.0–5.0`.
- **Notificaciones duales**: `crearInscripcion` y `enviarMensajeContacto` invocan la Edge Function `notificar` y en paralelo respaldan por `/api/notificar.php` (Hostinger).
- **Wompi solo con PHP**: `/api/wompi.php` no existe en `vite dev`; se prueba con `npm run build` servido por Apache/PHP. Las llaves `WOMPI_*` se leen en el build y quedan en `dist/api/.wompi-config.php` (bloqueado por `.htaccess`).
- **Empaquetado Hostinger**: `npm run build` incrusta `VITE_SUPABASE_*` en tiempo de build, genera `metadata-catalog.json` (para `public/og.php`) y `dist/estudiantes/` (para `estudiantes.funasf.com`), y elimina artefactos Nitro de servidor (`dist/server/`).

## Flujo Crítico — Autenticación y Ruteo por Rol

```mermaid
stateDiagram-v2
  [*] --> Publico: Visita / o ruta pública
  Publico --> PortalEstudiantil: Subdominio estudiantes.* o /portal-estudiantil
  Publico --> Login: Click Ingresar (/admin/login)
  Login --> PortalEstudiantil: rol = estudiante
  Login --> PortalDocente: rol = docente (/docente)
  Login --> PanelAdmin: rol = editor | admin (/admin)
  PortalDocente --> Login: Sin sesión o rol != docente/admin (reason=requiere_docente)
  PanelAdmin --> Login: Sin sesión o rol != editor/admin (reason=requiere_admin)
  PanelAdmin --> UsuariosAdmin: rol = admin (/admin/usuarios)
  PortalEstudiantil --> Publico: Cerrar sesión / Volver a FUNASF
  PortalDocente --> Login: Cerrar sesión
  PanelAdmin --> Login: Cerrar sesión
```
