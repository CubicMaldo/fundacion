import { createFileRoute } from "@tanstack/react-router";
import { LegalClause, LegalDocument } from "@/components/site/LegalDocument";
import { useSiteSettings } from "@/lib/site-settings-context";
import { createSeoMeta, getBreadcrumbSchema } from "@/lib/seo";

export const Route = createFileRoute("/terminos-condiciones")({
  head: () =>
    createSeoMeta({
      title: "Términos y Condiciones | FUNASF Colombia",
      description:
        "Términos y condiciones de uso del portal web, convocatorias de becas solidarias y programas formativos en convenio de la Fundación Internacional Amigos Sin Fronteras.",
      canonicalPath: "/terminos-condiciones",
      jsonLd: getBreadcrumbSchema([
        { name: "Inicio", path: "/" },
        { name: "Términos y condiciones", path: "/terminos-condiciones" },
      ]),
    }),
  component: TerminosCondicionesPage,
});

function TerminosCondicionesPage() {
  const { settings } = useSiteSettings();
  const { org } = settings;

  return (
    <LegalDocument
      title="Términos y Condiciones"
      description="Condiciones generales de uso del portal web oficial de FUNASF, participación en convocatorias de becas y régimen de articulación académica con instituciones aliadas."
      introTitle="Condiciones generales de uso"
      intro={
        <>
          El acceso y uso de este portal web, así como la postulación a las convocatorias de becas
          promovidas por la <strong>{org.razonSocial} (FUNASF)</strong>, NIT{" "}
          <strong className="tabular-nums">{org.nit}</strong>, están sujetos a los presentes
          Términos y Condiciones. Al navegar en este sitio o enviar formularios de postulación, el
          usuario declara haber leído, comprendido y aceptado en su totalidad estas estipulaciones.
        </>
      }
      secondaryAction={{ label: "Conocer las becas", to: "/estudia", hash: "becas" }}
    >
      <LegalClause title="1. Naturaleza de la Fundación y de los Programas">
        <p>
          FUNASF es una entidad de carácter social sin ánimo de lucro orientada a facilitar el
          acceso a la educación técnica, laboral y comunitaria. FUNASF actúa como entidad gestora,
          facilitadora y promotora de oportunidades educativas y becas de apoyo solidario.
        </p>
      </LegalClause>

      <LegalClause title="2. Modelo de Articulación con Instituciones Educativas Aliadas">
        <p>
          FUNASF no sustituye a las instituciones educativas aliadas. La formación académica, la
          asignación de docentes, las evaluaciones, el plan de estudios, las prácticas formativas,
          la certificación de competencias y la expedición formal de títulos o diplomas corresponden
          de manera privativa y exclusiva a la institución educativa legalmente autorizada
          responsable de cada programa.
        </p>
      </LegalClause>

      <LegalClause title="3. Convocatorias de Becas y Apoyos Educativos">
        <p>Las becas de hasta el 90 % otorgadas en las convocatorias de FUNASF están sujetas a:</p>
        <ul className="list-disc space-y-2 pl-6">
          <li>Disponibilidad de cupos en el municipio, sede y modalidad seleccionada.</li>
          <li>
            Cumplimiento veraz y oportuno de los requisitos de admisión y documentación requerida.
          </li>
          <li>
            Formalización de matrícula ante la secretaría académica de la institución educativa
            aliada respectiva.
          </li>
          <li>
            Cumplimiento del reglamento académico y disciplinario de la institución aliada durante
            el periodo de estudios.
          </li>
        </ul>
      </LegalClause>

      <LegalClause title="4. Veracidad de la Información Suministrada">
        <p>
          El usuario y postulante garantiza que todos los datos consignados en los formularios de
          postulación o entregados al equipo de orientación son verídicos, exactos y vigentes.
          Cualquier inconsistencia o falsedad documental dará lugar a la anulación inmediata del
          cupo o beneficio de beca asignado.
        </p>
      </LegalClause>

      <LegalClause title="5. Propiedad Intelectual y Uso del Portal">
        <p>
          Los contenidos, textos, marcas, logotipos, emblemas institucionales y diseños gráficos
          presentes en el portal funasf.org son propiedad de FUNASF o de sus respectivos titulares.
          Queda prohibida su reproducción, comercialización o distribución sin previa autorización
          expresa y por escrito de la Fundación.
        </p>
      </LegalClause>

      <LegalClause title="6. Canales de Contacto y Orientación Oficial">
        <p>
          Para consultas acerca de estos términos o del estado de una postulación, el interesado
          puede comunicarse a través de:
        </p>
        <ul className="space-y-2 text-base">
          <li>
            <strong className="text-foreground">Correo electrónico:</strong> {org.correo}
          </li>
          <li className="tabular-nums">
            <strong className="text-foreground">Línea de orientación telefónica / WhatsApp:</strong>{" "}
            {org.telefonos[0]}
          </li>
          <li>
            <strong className="text-foreground">Sede principal:</strong> {org.direccionPrincipal},{" "}
            {org.ciudadPrincipal}
          </li>
        </ul>
      </LegalClause>
    </LegalDocument>
  );
}
