import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { getHomeData } from "@/services/api";

import {
  CercaDeCasa,
  DesdeElBlog,
  EstudiarOAyudar,
  Hechos,
  Hero,
  PorQueExistimos,
  Proyectos,
} from "@/components/site/home/Landing";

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

/** Orden del concepto v3: lo humano primero, ubicaciones abajo, la decisión al cierre. */
function MainWebsiteView({ data }: { data: HomeData }) {
  const { org, becas, categoriasProgramas, programasSociales, faq, articulos } = data;

  return (
    <>
      <Hero />
      <Hechos lineas={programasSociales} />
      <PorQueExistimos org={org} />
      <Proyectos lineas={programasSociales} />
      <CercaDeCasa />
      <DesdeElBlog articulos={articulos} />
      <EstudiarOAyudar becas={becas} categorias={categoriasProgramas} faq={faq} org={org} />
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
