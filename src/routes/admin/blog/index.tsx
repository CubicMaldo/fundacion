import { useState, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Calendar,
  CheckCircle,
  Clock,
  Edit,
  Eye,
  Newspaper,
  Plus,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import {
  getArticulosPublicados,
  parseContactoDeContenido,
  type ArticuloBlog,
  type InfoContactoPost,
} from "@/services/api";

export const Route = createFileRoute("/admin/blog/")({
  head: () => ({
    meta: [{ title: "Gestión de Blog y Noticias | FUNASF Admin" }],
  }),
  component: AdminBlogIndexPage,
});

export interface ArticuloAdminItem extends ArticuloBlog {
  estado?: "borrador" | "publicado";
}

const BLOG_QUERY_KEY = ["admin", "blog"];

async function fetchFallbackArticulos(): Promise<ArticuloAdminItem[]> {
  const fallback = await getArticulosPublicados();
  return fallback.map((a) => ({ ...a, estado: "publicado" }));
}

async function fetchArticulosAdmin(isConfigured: boolean): Promise<ArticuloAdminItem[]> {
  if (!isConfigured) return fetchFallbackArticulos();

  try {
    const { data, error } = await supabase
      .from("articulos")
      .select("*")
      .order("created_at", { ascending: false });

    if (error || !data || data.length === 0) return fetchFallbackArticulos();

    return data.map((row) => {
      const { contenidoLimpio, contacto } = parseContactoDeContenido(row.contenido);
      return {
        id: row.id,
        slug: row.slug,
        titulo: row.titulo,
        resumen: row.resumen,
        contenido: contenidoLimpio,
        autorNombre: row.autor_nombre,
        categoria: row.categoria,
        imagenPortada: row.imagen_portada,
        fechaEvento: row.fecha_evento,
        lugar: row.lugar,
        destacado: row.destacado,
        estado: (row.estado as "borrador" | "publicado") || "borrador",
        fechaPublicacion: row.fecha_publicacion || row.created_at,
        contactoDirecto:
          ("contacto_directo" in row ? (row.contacto_directo as InfoContactoPost) : null) ||
          contacto ||
          null,
      };
    });
  } catch (err) {
    console.warn("Error cargando artículos:", err);
    return [];
  }
}

function AdminBlogIndexPage() {
  const { isConfigured, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const { data: articulos = [], isPending: loading } = useQuery({
    queryKey: BLOG_QUERY_KEY,
    queryFn: () => fetchArticulosAdmin(isConfigured),
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const [busqueda, setBusqueda] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<string>("todos");
  const [itemToDelete, setItemToDelete] = useState<ArticuloAdminItem | null>(null);

  const updateArticulos = (fn: (prev: ArticuloAdminItem[]) => ArticuloAdminItem[]) =>
    queryClient.setQueryData<ArticuloAdminItem[]>(BLOG_QUERY_KEY, (prev = []) => fn(prev));

  const filtrados = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return articulos.filter((a) => {
      const matchEstado = filtroEstado === "todos" ? true : a.estado === filtroEstado;
      const matchText =
        !q ||
        a.titulo.toLowerCase().includes(q) ||
        a.slug.toLowerCase().includes(q) ||
        a.categoria.toLowerCase().includes(q) ||
        a.resumen.toLowerCase().includes(q);
      return matchEstado && matchText;
    });
  }, [articulos, busqueda, filtroEstado]);

  const toggleEstado = async (item: ArticuloAdminItem) => {
    const nuevoEstado = item.estado === "publicado" ? "borrador" : "publicado";
    updateArticulos((prev) =>
      prev.map((a) => (a.id === item.id ? { ...a, estado: nuevoEstado } : a)),
    );

    if (isConfigured && !item.id.startsWith("art-")) {
      try {
        await supabase.from("articulos").update({ estado: nuevoEstado }).eq("id", item.id);
        void queryClient.invalidateQueries({ queryKey: BLOG_QUERY_KEY });
      } catch (err) {
        console.error("Error actualizando estado del artículo:", err);
      }
    }
  };

  const confirmarEliminar = async () => {
    if (!itemToDelete) return;
    updateArticulos((prev) => prev.filter((a) => a.id !== itemToDelete.id));

    if (isConfigured && !itemToDelete.id.startsWith("art-")) {
      try {
        await supabase.from("articulos").delete().eq("id", itemToDelete.id);
        void queryClient.invalidateQueries({ queryKey: BLOG_QUERY_KEY });
      } catch (err) {
        console.error("Error eliminando artículo:", err);
      }
    }
    setItemToDelete(null);
  };

  const formatDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("es-CO", { day: "2-digit", month: "short", year: "numeric" });
    } catch {
      return isoString;
    }
  };

  return (
    <AdminLayout
      title="Blog y noticias"
      subtitle="Publica noticias de la comunidad, convocatorias, testimonios y reflexiones institucionales."
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative min-w-[240px] flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Buscar artículo por título o tema..."
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            className="pl-9 h-10"
          />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-1 border border-border rounded-md p-1 bg-background">
            <Button
              type="button"
              size="sm"
              variant={filtroEstado === "todos" ? "secondary" : "ghost"}
              onClick={() => setFiltroEstado("todos")}
              className="text-sm"
            >
              Todos
            </Button>
            <Button
              type="button"
              size="sm"
              variant={filtroEstado === "publicado" ? "secondary" : "ghost"}
              onClick={() => setFiltroEstado("publicado")}
              className="text-sm"
            >
              Publicados
            </Button>
            <Button
              type="button"
              size="sm"
              variant={filtroEstado === "borrador" ? "secondary" : "ghost"}
              onClick={() => setFiltroEstado("borrador")}
              className="text-sm"
            >
              Borradores
            </Button>
          </div>

          <Button
            asChild
            className="bg-brand-green hover:bg-brand-green-deep text-primary-foreground"
          >
            <Link to="/admin/blog/nuevo">
              <Plus className="size-4 mr-2" />
              Nuevo artículo
            </Link>
          </Button>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Artículo</TableHead>
              <TableHead>Categoría</TableHead>
              <TableHead>Autor</TableHead>
              <TableHead>Fecha</TableHead>
              <TableHead className="text-center">Estado</TableHead>
              <TableHead className="text-right">Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  Cargando artículos del blog...
                </TableCell>
              </TableRow>
            ) : filtrados.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground">
                  No se encontraron artículos con los criterios seleccionados.
                </TableCell>
              </TableRow>
            ) : (
              filtrados.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <div className="font-medium text-foreground">{item.titulo}</div>
                    <div className="text-sm text-muted-foreground font-mono truncate max-w-sm">
                      /blog/{item.slug}
                    </div>
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-sm font-normal">
                      {item.categoria}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-sm text-foreground">{item.autorNombre}</TableCell>
                  <TableCell className="text-sm text-muted-foreground whitespace-nowrap">
                    {formatDate(item.fechaPublicacion)}
                  </TableCell>
                  <TableCell className="text-center">
                    <button
                      type="button"
                      onClick={() => toggleEstado(item)}
                      className="cursor-pointer transition-opacity hover:opacity-80"
                      title="Haz clic para cambiar entre publicado y borrador"
                    >
                      {item.estado === "publicado" ? (
                        <span className="inline-flex items-center gap-1 text-success bg-success/10 px-2 py-0.5 rounded-full text-sm font-medium">
                          <CheckCircle className="size-3" /> Publicado
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-warning-deep bg-warning/10 px-2 py-0.5 rounded-full text-sm font-medium">
                          <Clock className="size-3" /> Borrador
                        </span>
                      )}
                    </button>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title="Ver en el blog"
                      >
                        <Link to="/blog/$slug" params={{ slug: item.slug }}>
                          <Eye className="size-4 text-muted-foreground" />
                        </Link>
                      </Button>

                      <Button
                        asChild
                        variant="ghost"
                        size="icon"
                        className="size-8"
                        title="Editar artículo"
                      >
                        <Link to="/admin/blog/$id" params={{ id: item.id }}>
                          <Edit className="size-4 text-brand-green" />
                        </Link>
                      </Button>

                      {isAdmin && (
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setItemToDelete(item)}
                          className="size-8 text-destructive hover:bg-destructive/10"
                          title="Eliminar artículo"
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Diálogo Eliminar */}
      <AlertDialog open={Boolean(itemToDelete)} onOpenChange={() => setItemToDelete(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>¿Deseas eliminar este artículo?</AlertDialogTitle>
            <AlertDialogDescription>
              Esta acción eliminará el artículo <strong>{itemToDelete?.titulo}</strong> del blog.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmarEliminar}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Eliminar artículo
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </AdminLayout>
  );
}
