import { createFileRoute } from "@tanstack/react-router";
import { LegalClause, LegalDocument } from "@/components/site/LegalDocument";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/tratamiento-datos")({
  head: () =>
    createSeoMeta({
      title: "Tratamiento de Datos Personales | FUNASF Colombia — Ley 1581",
      description:
        "Manual de políticas y procedimientos para el tratamiento de datos personales de la Fundación Internacional Amigos Sin Fronteras conforme a la Ley 1581 de 2012 de Colombia.",
      canonicalPath: "/tratamiento-datos",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Tratamiento de datos", path: "/tratamiento-datos" },
      ]),
    }),
  component: TratamientoDatosPage,
});

function TratamientoDatosPage() {
  const { settings } = useSiteSettings();
  const { org } = settings;

  return (
    <LegalDocument
      title="Tratamiento de Datos Personales"
      description="Lineamientos y autorizaciones conforme a la Ley Estatutaria 1581 de 2012 y el Decreto Reglamentario 1377 de 2013 de la República de Colombia."
      introTitle="Marco legal aplicable"
      intro={
        <>
          En cumplimiento del Artículo 15 de la Constitución Política de Colombia, la{" "}
          <strong>Ley 1581 de 2012</strong> y su Decreto Reglamentario 1377 de 2013, la{" "}
          <strong>{org.razonSocial} (FUNASF)</strong> establece el presente régimen para la
          recolección, almacenamiento, uso, circulación y supresión de datos personales en el
          desarrollo de sus programas sociales, formativos y de becas.
        </>
      }
      secondaryAction={{ label: "Ver Política de Privacidad", to: "/politica-privacidad" }}
    >
      <LegalClause title="1. Autorización del Titular">
        <p>
          La recolección de datos personales por parte de FUNASF requiere la autorización previa,
          expresa e informada del titular. Dicha autorización se obtiene mediante consentimiento
          escrito, digital o a través de conductas inequívocas en el diligenciamiento de los
          formularios de postulación a becas o contacto.
        </p>
      </LegalClause>

      <LegalClause title="2. Tratamiento de Datos de Menores de Edad">
        <p>
          En el caso de programas dirigidos a adolescentes (por ejemplo, validación de bachillerato
          o programas técnicos con edad de ingreso a partir de los 16 años), FUNASF asegura el
          respeto prevalente a los derechos de los niños, niñas y adolescentes. La autorización
          respectiva siempre deberá ser otorgada por sus padres, tutores o representantes legales.
        </p>
      </LegalClause>

      <LegalClause title="3. Tratamiento de Datos Sensibles">
        <p>
          FUNASF no condiciona el acceso a sus servicios a la entrega de datos sensibles, salvo
          aquellos estrictamente requeridos para la asignación de becas de inclusión social
          (condición socioeconómica, pertenencia a grupos vulnerables o certificados médicos en
          programas de salud). En estos casos, se informa al titular el carácter facultativo de su
          respuesta.
        </p>
      </LegalClause>

      <LegalClause title="4. Procedimiento para Consultas y Reclamos">
        <p>
          Cualquier titular o causahabiente podrá solicitar la actualización, rectificación o
          cancelación de sus datos siguiendo este procedimiento:
        </p>
        <dl className="border-border mt-4 grid gap-6 border-t pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-foreground font-semibold">Consultas</dt>
            <dd className="text-muted-foreground mt-1 leading-relaxed">
              Serán atendidas en un término máximo de diez (10) días hábiles contados a partir de la
              fecha de recibo.
            </dd>
          </div>
          <div>
            <dt className="text-foreground font-semibold">Reclamos y correcciones</dt>
            <dd className="text-muted-foreground mt-1 leading-relaxed">
              Serán atendidos en un término máximo de quince (15) días hábiles conforme al Artículo
              15 de la Ley 1581 de 2012.
            </dd>
          </div>
        </dl>
      </LegalClause>

      <LegalClause title="5. Canales Institucionales de Contacto">
        <p>Las solicitudes deben enviarse por escrito a:</p>
        <ul className="space-y-2 text-base">
          <li>
            <strong className="text-foreground">Correo electrónico:</strong> {org.correo} (Asunto:
            Habeas Data / Tratamiento de Datos)
          </li>
          <li>
            <strong className="text-foreground">Dirección física:</strong> {org.direccionPrincipal},{" "}
            {org.ciudadPrincipal}
          </li>
          <li className="tabular-nums">
            <strong className="text-foreground">Línea de atención:</strong> {org.telefonos[0]}
          </li>
        </ul>
      </LegalClause>
    </LegalDocument>
  );
}
