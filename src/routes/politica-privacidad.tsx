import { createFileRoute } from "@tanstack/react-router";
import { LegalClause, LegalDocument } from "@/components/site/LegalDocument";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toTelHref } from "@/lib/format";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/politica-privacidad")({
  head: () =>
    createSeoMeta({
      title: "Política de Privacidad | FUNASF Colombia",
      description:
        "Política de privacidad y protección de información personal de la Fundación Internacional Amigos Sin Fronteras – FUNASF. Conoce tus derechos y el tratamiento seguro de tus datos.",
      canonicalPath: "/politica-privacidad",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Política de privacidad", path: "/politica-privacidad" },
      ]),
    }),
  component: PoliticaPrivacidadPage,
});

function PoliticaPrivacidadPage() {
  const { settings } = useSiteSettings();
  const { org } = settings;

  return (
    <LegalDocument
      title="Política de Privacidad"
      description="Lineamientos sobre la recolección, uso, seguridad y confidencialidad de la información suministrada por estudiantes, postulantes, aliados y colaboradores de FUNASF."
      introTitle="Identificación del responsable"
      intro={
        <>
          La <strong>{org.razonSocial} (FUNASF)</strong>, identificada con NIT{" "}
          <strong className="tabular-nums">{org.nit}</strong>, con domicilio principal en{" "}
          {org.ciudadPrincipal} ({org.direccionPrincipal}), correo electrónico{" "}
          <strong>{org.correo}</strong> y portal oficial <strong>{org.sitioWeb}</strong>, en su
          calidad de responsable del tratamiento de datos personales, pone a disposición de la
          comunidad su Política de Privacidad.
        </>
      }
      secondaryAction={{ label: "Contactar a la Fundación", to: "/contacto" }}
    >
      <LegalClause title="1. Principios Rectores">
        <p>
          En el desarrollo y aplicación de la presente política, FUNASF aplicará de manera armónica
          e integral los principios de legalidad, finalidad, libertad, veracidad o calidad,
          transparencia, acceso y circulación restringida, seguridad y confidencialidad, de
          conformidad con las disposiciones constitucionales y legales vigentes en la República de
          Colombia.
        </p>
      </LegalClause>

      <LegalClause title="2. Finalidad de la Información Recopilada">
        <p>
          Los datos personales suministrados a través de formularios físicos, formularios web,
          líneas telefónicas de WhatsApp y canales oficiales de atención serán utilizados
          exclusivamente para los siguientes fines:
        </p>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Gestionar los procesos de inscripción, preselección y asignación de becas solidarias de
            hasta el 90 %.
          </li>
          <li>
            Brindar orientación vocacional y acompañamiento académico a los postulantes y
            estudiantes activos.
          </li>
          <li>
            Coordinar con las instituciones educativas aliadas responsables la formalización de
            matrículas y expedición de certificaciones.
          </li>
          <li>
            Enviar avisos informativos sobre inicio de clases, cronogramas de exámenes, jornadas
            pedagógicas y convocatorias comunitarias.
          </li>
          <li>Atender peticiones, quejas, reclamos o sugerencias presentadas por los titulares.</li>
        </ul>
      </LegalClause>

      <LegalClause title="3. Seguridad y Confidencialidad">
        <p>
          FUNASF adopta las medidas técnicas, humanas y administrativas necesarias para otorgar
          seguridad a los registros, evitando su adulteración, pérdida, consulta, uso o acceso no
          autorizado o fraudulento. La información personal de los usuarios no será vendida, cedida
          ni transferida con fines comerciales a terceros sin previa autorización expresa.
        </p>
      </LegalClause>

      <LegalClause title="4. Derechos de los Titulares">
        <p>
          Los titulares de la información tienen derecho a conocer, actualizar y rectificar sus
          datos personales frente a FUNASF, solicitar prueba de la autorización otorgada, ser
          informados sobre el uso que se les ha dado a sus datos, presentar consultas o quejas, y
          revocar la autorización o solicitar la supresión de los datos cuando no exista un deber
          legal o contractual de mantenerlos.
        </p>
      </LegalClause>

      <LegalClause title="5. Canales de Atención para Habeas Data">
        <p>
          Para ejercer sus derechos de consulta, actualización o retiro de base de datos, el titular
          puede comunicarse a través de los canales institucionales:
        </p>
        <dl className="border-border grid gap-4 border-t pt-4 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-muted-foreground text-xs">Correo de atención</dt>
            <dd className="mt-1 font-semibold">
              <a
                href={`mailto:${org.correo}`}
                className="text-foreground hover:text-brand-green-deep underline-offset-4 hover:underline"
              >
                {org.correo}
              </a>
            </dd>
          </div>
          <div>
            <dt className="text-muted-foreground text-xs">Línea telefónica principal</dt>
            <dd className="mt-1 font-semibold tabular-nums">
              <a
                href={toTelHref(org.telefonos[0])}
                className="text-foreground hover:text-brand-green-deep underline-offset-4 hover:underline"
              >
                {org.telefonos[0]}
              </a>
            </dd>
          </div>
        </dl>
      </LegalClause>

      <LegalClause title="6. Vigencia de la Política">
        <p>
          La presente política rige a partir de su publicación oficial y los datos personales
          permanecerán en las bases de datos de la Fundación mientras sea necesario para cumplir con
          las finalidades misionales y los deberes legales correspondientes.
        </p>
      </LegalClause>
    </LegalDocument>
  );
}
