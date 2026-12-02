import { useQuery } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowLeft, Loader2 } from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { ProgramaForm } from "@/components/admin/ProgramaForm";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { programasAcademicos, type ProgramaAcademico } from "@/data/programas";
import type { ProgramaAdminItem } from "./index";

export const Route = createFileRoute("/admin/programas/$id")({
  head: () => ({
    meta: [{ title: "Editar Programa | FUNASF Admin" }],
  }),
  component: EditarProgramaPage,
});

function toLocalItem(local: ProgramaAcademico): ProgramaAdminItem {
  return { ...local, id: `local-${local.slug}`, activo: true, orden: 1 };
}

async function fetchProgramaAdmin(
  id: string,
  isConfigured: boolean,
): Promise<ProgramaAdminItem | null> {
  if (!isConfigured) {
    const local = programasAcademicos.find((p) => p.slug === id) || programasAcademicos[0];
    return local ? toLocalItem(local) : null;
  }

  try {
    let query = supabase.from("programas").select("*");
    if (id.includes("-") && id.length > 30) {
      query = query.eq("id", id);
    } else {
      query = query.eq("slug", id);
    }

    const { data, error } = await query.maybeSingle();

    if (error || !data) {
      const fallback = programasAcademicos.find((p) => p.slug === id);
      return fallback ? toLocalItem(fallback) : null;
    }

    return {
      id: data.id,
      slug: data.slug,
      nombre: data.nombre,
      categoria: data.categoria,
      categoriaId: data.categoria_id,
      descripcion: data.descripcion,
      objetivo: data.objetivo,
      modalidades: data.modalidades || [],
      perfilOcupacional: data.perfil_ocupacional || [],
      requisitos: data.requisitos || [],
      certificacionNota: data.certificacion_nota || undefined,
      duracionEstimada: data.duracion_estimada || undefined,
      activo: data.activo,
      orden: data.orden,
    };
  } catch (err) {
    console.warn("Error cargando programa para editar:", err);
    return null;
  }
}

function EditarProgramaPage() {
  const { id } = Route.useParams();
  const { isConfigured } = useAuth();
  const { data: programa = null, isFetchedAfterMount } = useQuery({
    queryKey: ["admin", "programas", id],
    queryFn: () => fetchProgramaAdmin(id, isConfigured),
  });

  if (!isFetchedAfterMount) {
    return (
      <AdminLayout title="Editar programa">
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="size-8 animate-spin text-brand-green" />
        </div>
      </AdminLayout>
    );
  }

  if (!programa) {
    return (
      <AdminLayout title="Programa no encontrado">
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <h2 className="font-sans text-lg font-semibold text-foreground">
            El programa solicitado no existe
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Verifica el identificador o regresa al listado general de programas.
          </p>
          <Button asChild className="mt-6">
            <Link to="/admin/programas">
              <ArrowLeft className="size-4 mr-2" />
              Volver a programas
            </Link>
          </Button>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout
      title={`Editar: ${programa.nombre}`}
      subtitle={`Slug: /programas/${programa.slug}`}
    >
      <div className="py-2">
        <ProgramaForm key={programa.id} initialData={programa} isEdit={true} />
      </div>
    </AdminLayout>
  );
}
