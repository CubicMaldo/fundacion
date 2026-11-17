import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { getHomeData } from "@/services/api";

import { RutaHero } from "@/components/site/home/RutaHero";
import {
  ApoyaSection,
  Bitacora,
  Cierre,
  DondeTrabajamos,
  EstudiaBecas,
  HistoriaBreve,
  LineasTrabajo,
} from "@/components/site/home/SeccionesInicio";
import { FaqSection } from "@/components/site/home/FaqSection";

import { createSeoMeta, getFaqSchema } from "@/lib/seo";
import { isStudentSubdomain } from "@/lib/subdomain";
import { PortalEstudiantilView } from "@/components/site/portal-estudiantil/PortalEstudiantilView";

export const Route = createFileRoute("/")({
  head: () =>
    createSeoMeta({
      title: "FUNASF Colombia | Fundación Internacional Amigos Sin Fronteras",
      description:
        "Portal oficial de FUNASF en Colombia. Programas de formación técnica y laboral en alianza, becas de hasta el 90 %, emprendimiento y acción social en Cali y el Atlántico.",
      canonicalPath: "/",
      keywords:
        "FUNASF, FUNASF Colombia, Fundación Internacional Amigos Sin Fronteras, becas FUNASF, formación técnica Colombia, becas hasta 90, FUNASF Cali, FUNASF Atlántico",
      jsonLd: getFaqSchema(),
    }),
  loader: async () => {
    return await getHomeData();
  },
  component: Inicio,
});

type HomeData = Awaited<ReturnType<typeof getHomeData>>;

function MainWebsiteView({ data }: { data: HomeData }) {
  const { org, becas, categoriasProgramas, programasSociales, faq, articulos } = data;

  return (
    <>
      <RutaHero />
      <DondeTrabajamos />
      <LineasTrabajo lineas={programasSociales} />
      <EstudiaBecas becas={becas} categorias={categoriasProgramas} />
      <ApoyaSection />
      <Bitacora articulos={articulos} />
      <HistoriaBreve />
      <FaqSection faq={faq} />
      <Cierre org={org} />
    </>
  );
}

function Inicio() {
  const data = Route.useLoaderData();
  const [isStudentSub, setIsStudentSub] = useState(false);

  useEffect(() => {
    setIsStudentSub(isStudentSubdomain());
  }, []);

  if (isStudentSub) {
    return <PortalEstudiantilView />;
  }

  return <MainWebsiteView data={data} />;
}
