import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  ClipboardList,
  GraduationCap,
  Loader2,
  Pencil,
  Plus,
  Trash2,
  UserPlus,
  Users,
} from "lucide-react";
import { createSeoMeta } from "@/lib/seo";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { toast } from "sonner";
import type { QueryData } from "@supabase/supabase-js";
import { getErrorMessage } from "@/lib/errors";

export const Route = createFileRoute("/admin/cursos/")({
  head: () =>
    createSeoMeta({
      title: "Gestión de Cursos y Matrículas | FUNASF Admin",
      description:
        "Panel de administración académica para gestión de cursos, docentes y matrículas de estudiantes.",
      noindex: true,
      canonicalPath: "/admin/cursos",
    }),
  component: AdminCursosPage,
});

interface CursoAdmin {
  id: string;
  nombre: string;
  codigo: string;
  periodo: string;
  horario_descripcion: string | null;
  aula: string | null;
  descripcion: string | null;
  activo: boolean;
  nota_minima_aprobacion: number;
  programa_id: string;
  programa_nombre?: string;
  docente_id: string | null;
  docente_nombre?: string | null;
  matriculas_count?: number;
}

interface DocenteOption {
  id: string;
  nombre_completo: string | null;
}

const estudiantesCursoQuery = (cursoId: string) =>
  supabase
    .from("matriculas")
    .select(
      "id, estado, nota_definitiva, perfiles:estudiante_id(id, nombre_completo, email, documento, usuario)",
    )
    .eq("curso_id", cursoId);

type EstudianteCurso = QueryData<ReturnType<typeof estudiantesCursoQuery>>[number];

interface EstudianteOption {
  id: string;
  nombre_completo: string | null;
  email: string;
  usuario: string | null;
  documento: string | null;
}

interface CursosData {
  cursos: CursoAdmin[];
  docentes: DocenteOption[];
  programas: Array<{ id: string; nombre: string }>;
  estudiantes: EstudianteOption[];
}

const CURSOS_KEY = ["admin", "cursos"];

function AdminCursosPage() {
  const { isConfigured } = useAuth();
  const queryClient = useQueryClient();
  const { data: datos, isLoading: loading } = useQuery({
    queryKey: CURSOS_KEY,
    enabled: isConfigured,
    retry: false,
    queryFn: async (): Promise<CursosData> => {
      try {
        const [progRes, docRes, estRes, curRes] = await Promise.all([
          supabase.from("programas").select("id, nombre").order("nombre"),
          supabase
            .from("perfiles")
            .select("id, nombre_completo")
            .eq("rol", "docente")
            .order("nombre_completo"),
          supabase
            .from("perfiles")
            .select("id, nombre_completo, email, usuario, documento")
            .eq("rol", "estudiante")
            .order("nombre_completo"),
          supabase
            .from("cursos")
            .select("*, programas(nombre), perfiles(nombre_completo), matriculas(count)")
            .order("created_at", { ascending: false }),
        ]);

        return {
          programas: progRes.data || [],
          docentes: docRes.data || [],
          estudiantes: estRes.data || [],
          cursos: (curRes.data || []).map((c) => ({
            id: c.id,
            nombre: c.nombre,
            codigo: c.codigo,
            periodo: c.periodo,
            horario_descripcion: c.horario_descripcion,
            aula: c.aula,
            descripcion: c.descripcion,
            activo: c.activo,
            nota_minima_aprobacion: Number(c.nota_minima_aprobacion ?? 3.0),
            programa_id: c.programa_id,
            programa_nombre: c.programas?.nombre,
            docente_id: c.docente_id,
            docente_nombre: c.perfiles?.nombre_completo ?? null,
            matriculas_count: c.matriculas?.[0]?.count ?? 0,
          })),
        };
      } catch (err) {
        console.error("Error cargando cursos:", err);
        toast.error("No se pudieron cargar los datos de cursos y matrículas.");
        throw err;
      }
    },
  });
  const cursos = datos?.cursos ?? [];
  const docentes = datos?.docentes ?? [];
  const programas = datos?.programas ?? [];
  const estudiantes = datos?.estudiantes ?? [];
  const recargarDatos = () => queryClient.invalidateQueries({ queryKey: CURSOS_KEY });

  // Modal Crear / Editar Curso
  const [modalCursoOpen, setModalCursoOpen] = useState(false);
  const [cursoEditandoId, setCursoEditandoId] = useState<string | null>(null);
  const [formNombre, setFormNombre] = useState("");
  const [formCodigo, setFormCodigo] = useState("");
  const [formPeriodo, setFormPeriodo] = useState("2026-1");
  const [formProgramaId, setFormProgramaId] = useState("");
  const [formDocenteId, setFormDocenteId] = useState("");
  const [formHorario, setFormHorario] = useState("");
  const [formAula, setFormAula] = useState("");
  const [formNotaMinima, setFormNotaMinima] = useState("3.0");
  const [formDescripcion, setFormDescripcion] = useState("");
  const [formActivo, setFormActivo] = useState(true);
  const [guardandoCurso, setGuardandoCurso] = useState(false);

  // Modal Matricular Estudiante
  const [modalMatriculaOpen, setModalMatriculaOpen] = useState(false);
  const [cursoParaMatricula, setCursoParaMatricula] = useState<CursoAdmin | null>(null);
  const [estudianteSeleccionadoId, setEstudianteSeleccionadoId] = useState("");
  const [matriculando, setMatriculando] = useState(false);

  // Modal Ver Estudiantes Matriculados
  const [modalVerEstudiantesOpen, setModalVerEstudiantesOpen] = useState(false);
  const [cursoViendo, setCursoViendo] = useState<CursoAdmin | null>(null);
  const [estudiantesCurso, setEstudiantesCurso] = useState<EstudianteCurso[]>([]);
  const [cargandoEstudiantesCurso, setCargandoEstudiantesCurso] = useState(false);

  const abrirModalCrearCurso = () => {
    setCursoEditandoId(null);
    setFormNombre("");
    setFormCodigo("");
    setFormPeriodo("2026-1");
    setFormProgramaId(programas[0]?.id || "");
    setFormDocenteId("");
    setFormHorario("");
    setFormAula("");
    setFormNotaMinima("3.0");
    setFormDescripcion("");
    setFormActivo(true);
    setModalCursoOpen(true);
  };

  const abrirModalEditarCurso = (c: CursoAdmin) => {
    setCursoEditandoId(c.id);
    setFormNombre(c.nombre);
    setFormCodigo(c.codigo);
    setFormPeriodo(c.periodo);
    setFormProgramaId(c.programa_id);
    setFormDocenteId(c.docente_id || "");
    setFormHorario(c.horario_descripcion || "");
    setFormAula(c.aula || "");
    setFormNotaMinima(String(c.nota_minima_aprobacion ?? 3.0));
    setFormDescripcion(c.descripcion || "");
    setFormActivo(c.activo);
    setModalCursoOpen(true);
  };

  const handleGuardarCurso = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formNombre.trim() || !formCodigo.trim() || !formProgramaId) {
      toast.error("Por favor completa los campos requeridos.");
      return;
    }

    const notaMin = Number(formNotaMinima);
    if (isNaN(notaMin) || notaMin < 0 || notaMin > 5) {
      toast.error("La nota mínima de aprobación debe estar entre 0.0 y 5.0.");
      return;
    }

    setGuardandoCurso(true);
    try {
      const payload = {
        nombre: formNombre.trim(),
        codigo: formCodigo.trim().toUpperCase(),
        periodo: formPeriodo.trim(),
        programa_id: formProgramaId,
        docente_id: formDocenteId || null,
        horario_descripcion: formHorario.trim() || null,
        aula: formAula.trim() || null,
        nota_minima_aprobacion: notaMin,
        descripcion: formDescripcion.trim() || null,
        activo: formActivo,
      };

      const { error } = cursoEditandoId
        ? await supabase.from("cursos").update(payload).eq("id", cursoEditandoId)
        : await supabase.from("cursos").insert(payload);

      if (error) {
        toast.error("Error al guardar curso: " + error.message);
      } else {
        toast.success(
          cursoEditandoId ? "Curso actualizado correctamente." : "Curso creado exitosamente.",
        );
        setModalCursoOpen(false);
        await recargarDatos();
      }
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setGuardandoCurso(false);
    }
  };

  const handleEliminarCurso = async (c: CursoAdmin) => {
    if ((c.matriculas_count || 0) > 0) {
      toast.error(
        `No puedes eliminar el curso ${c.codigo} porque tiene ${c.matriculas_count} estudiante(s) matriculado(s). Primero retíralos o desactiva el curso.`,
      );
      return;
    }
    if (!confirm(`¿Eliminar definitivamente el curso ${c.codigo} - ${c.nombre}?`)) return;

    try {
      const { error } = await supabase.from("cursos").delete().eq("id", c.id);
      if (error) {
        toast.error("No se pudo eliminar el curso: " + error.message);
      } else {
        toast.success("Curso eliminado.");
        await recargarDatos();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Error al eliminar el curso."));
    }
  };

  const handleMatricularEstudiante = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cursoParaMatricula || !estudianteSeleccionadoId) {
      toast.error("Selecciona un estudiante.");
      return;
    }

    setMatriculando(true);
    try {
      const { error } = await supabase.from("matriculas").insert({
        curso_id: cursoParaMatricula.id,
        estudiante_id: estudianteSeleccionadoId,
        estado: "cursando",
      });

      if (error) {
        if (error.code === "23505") {
          toast.error("Este estudiante ya se encuentra matriculado en este curso.");
        } else {
          toast.error("Error al matricular: " + error.message);
        }
      } else {
        toast.success("Estudiante matriculado exitosamente en " + cursoParaMatricula.codigo);
        setModalMatriculaOpen(false);
        setEstudianteSeleccionadoId("");
        await recargarDatos();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Error al matricular."));
    } finally {
      setMatriculando(false);
    }
  };

  const abrirVerEstudiantes = async (c: CursoAdmin) => {
    setCursoViendo(c);
    setModalVerEstudiantesOpen(true);
    setCargandoEstudiantesCurso(true);
    try {
      const { data, error } = await estudiantesCursoQuery(c.id);

      if (error) {
        toast.error("Error al cargar lista de estudiantes: " + error.message);
      } else if (data) {
        setEstudiantesCurso(data);
      }
    } finally {
      setCargandoEstudiantesCurso(false);
    }
  };

  const handleCambiarEstadoMatricula = async (matriculaId: string, nuevoEstado: string) => {
    const prev = [...estudiantesCurso];
    setEstudiantesCurso((curr) =>
      curr.map((m) => (m.id === matriculaId ? { ...m, estado: nuevoEstado } : m)),
    );

    const { error } = await supabase
      .from("matriculas")
      .update({ estado: nuevoEstado })
      .eq("id", matriculaId);

    if (error) {
      toast.error("Error actualizando estado de matrícula: " + error.message);
      setEstudiantesCurso(prev);
    } else {
      toast.success(`Estado de matrícula actualizado a "${nuevoEstado}".`);
    }
  };

  const handleDesmatricular = async (matriculaId: string, nombre: string | null) => {
    if (!confirm(`¿Desmatricular a ${nombre} de este curso?`)) return;
    try {
      const { error } = await supabase.from("matriculas").delete().eq("id", matriculaId);
      if (error) {
        toast.error("Error al retirar: " + error.message);
      } else {
        toast.success("Estudiante desmatriculado.");
        setEstudiantesCurso((prev) => prev.filter((m) => m.id !== matriculaId));
        await recargarDatos();
      }
    } catch (err) {
      toast.error(getErrorMessage(err, "Error al retirar."));
    }
  };

  return (
    <AdminLayout
      title="Cursos y matrículas"
      subtitle="Crea y edita asignaturas, vincula docentes titulares, administra listas de matriculados y supervisa planillas de notas."
    >
      {/* Botón de Creación */}
      <div className="border-border mb-6 flex flex-col justify-between gap-4 border-b pb-6 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-sans text-base font-semibold">Asignaturas y cursos abiertos</h2>
          <p className="text-sm text-muted-foreground mt-0.5">
            Los cursos creados aquí estarán inmediatamente disponibles en el portal del docente
            asignado y en el expediente del estudiante matriculado.
          </p>
        </div>

        <Button size="sm" onClick={abrirModalCrearCurso} className="text-sm font-semibold shrink-0">
          <Plus className="size-3.5 mr-1.5" />
          Nuevo curso
        </Button>
      </div>

      {/* Tabla de Cursos */}
      <div className="rounded-xl border border-border bg-card overflow-hidden">
        <Table>
          <TableHeader>
            <TableRow className="bg-surface/70">
              <TableHead className="text-sm font-semibold text-foreground">
                Código / asignatura
              </TableHead>
              <TableHead className="text-sm font-semibold text-foreground">
                Programa académico
              </TableHead>
              <TableHead className="text-sm font-semibold text-foreground">
                Docente a cargo
              </TableHead>
              <TableHead className="text-sm font-semibold text-foreground text-center">
                Periodo / horario
              </TableHead>
              <TableHead className="text-sm font-semibold text-foreground text-center">
                Matriculados
              </TableHead>
              <TableHead className="text-sm font-semibold text-foreground text-right">
                Acciones
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-sm">
                  <Loader2 className="size-6 animate-spin mx-auto text-success mb-2" />
                  Cargando catálogo de cursos...
                </TableCell>
              </TableRow>
            ) : cursos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-muted-foreground text-sm">
                  Aún no se han registrado cursos. Haz clic en "Nuevo curso" para comenzar.
                </TableCell>
              </TableRow>
            ) : (
              cursos.map((c) => (
                <TableRow key={c.id} className="hover:bg-surface/60">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground font-mono text-sm">{c.codigo}</span>
                      <div>
                        <span className="font-semibold text-sm text-foreground">{c.nombre}</span>
                        {!c.activo && (
                          <Badge variant="outline" className="ml-2 text-sm text-muted-foreground">
                            Inactivo
                          </Badge>
                        )}
                        {c.aula && <p className="text-sm text-muted-foreground">{c.aula}</p>}
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="text-sm text-muted-foreground">
                    {c.programa_nombre || "Programa General"}
                  </TableCell>

                  <TableCell className="text-sm">
                    {c.docente_nombre ? (
                      <span className="font-semibold text-foreground flex items-center gap-1.5">
                        <GraduationCap className="size-3.5 text-info" />
                        {c.docente_nombre}
                      </span>
                    ) : (
                      <span className="text-muted-foreground italic">Sin docente asignado</span>
                    )}
                  </TableCell>

                  <TableCell className="text-center text-sm text-muted-foreground">
                    <Badge variant="outline" className="text-sm bg-surface">
                      {c.periodo}
                    </Badge>
                    {c.horario_descripcion && (
                      <div className="text-sm text-muted-foreground mt-0.5 truncate max-w-[150px] mx-auto">
                        {c.horario_descripcion}
                      </div>
                    )}
                  </TableCell>

                  <TableCell className="text-center">
                    <button
                      type="button"
                      onClick={() => abrirVerEstudiantes(c)}
                      className="text-brand-green-deep hover:bg-surface inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-sm font-semibold tabular-nums transition-colors"
                      title="Ver y gestionar estudiantes matriculados"
                    >
                      <Users aria-hidden="true" strokeWidth={1.5} className="size-4" />
                      <span>{c.matriculas_count || 0}</span>
                    </button>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex justify-end items-center gap-1.5">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          setCursoParaMatricula(c);
                          setModalMatriculaOpen(true);
                        }}
                        className="text-sm px-2 font-semibold border-border hover:bg-success-soft hover:text-success-deep"
                        title="Matricular un estudiante en este curso"
                      >
                        <UserPlus className="size-3 mr-1" />
                        Matricular
                      </Button>

                      <Button
                        asChild
                        size="sm"
                        variant="outline"
                        className="text-sm px-2 font-medium border-border"
                        title="Abrir planilla de calificaciones y malla del curso"
                      >
                        <Link to="/docente/$cursoId" params={{ cursoId: c.id }}>
                          <ClipboardList className="size-3 mr-1 text-info" />
                          Planilla
                        </Link>
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => abrirModalEditarCurso(c)}
                        className="size-7 p-0 text-muted-foreground hover:text-foreground"
                        title="Editar curso"
                      >
                        <Pencil className="size-3.5" />
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEliminarCurso(c)}
                        className="size-7 p-0 text-muted-foreground hover:text-destructive"
                        title="Eliminar curso"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* DIÁLOGO: CREAR / EDITAR CURSO */}
      <Dialog open={modalCursoOpen} onOpenChange={setModalCursoOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {cursoEditandoId ? "Editar Asignatura / Curso" : "Crear Nueva Asignatura / Curso"}
            </DialogTitle>
            <DialogDescription>
              Define la asignatura, su código institucional, el docente titular responsable y los
              parámetros de aprobación.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleGuardarCurso} className="space-y-3.5 py-1">
            <div className="space-y-1">
              <Label className="text-sm font-semibold">Programa académico *</Label>
              <select
                value={formProgramaId}
                onChange={(e) => setFormProgramaId(e.target.value)}
                required
                className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
              >
                {programas.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nombre}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1">
                <Label className="text-sm font-semibold">Nombre de la asignatura *</Label>
                <Input
                  placeholder="Ej. Farmacología básica"
                  value={formNombre}
                  onChange={(e) => setFormNombre(e.target.value)}
                  required
                  className="text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-semibold">Código *</Label>
                <Input
                  placeholder="ENF-201"
                  value={formCodigo}
                  onChange={(e) => setFormCodigo(e.target.value)}
                  required
                  className="text-sm font-mono uppercase"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-2 space-y-1">
                <Label className="text-sm font-semibold">Docente titular</Label>
                <select
                  value={formDocenteId}
                  onChange={(e) => setFormDocenteId(e.target.value)}
                  className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
                >
                  <option value="">-- Sin docente asignado --</option>
                  {docentes.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.nombre_completo}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-semibold">Periodo *</Label>
                <Input
                  value={formPeriodo}
                  onChange={(e) => setFormPeriodo(e.target.value)}
                  placeholder="2026-1"
                  required
                  className="text-sm font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-1">
                <Label className="text-sm font-semibold">Horario</Label>
                <Input
                  placeholder="Sábados 8:00 AM - 1:00 PM"
                  value={formHorario}
                  onChange={(e) => setFormHorario(e.target.value)}
                  className="text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-semibold">Aula / sede</Label>
                <Input
                  placeholder="Sede Cali - Aula 102"
                  value={formAula}
                  onChange={(e) => setFormAula(e.target.value)}
                  className="text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label className="text-sm font-semibold">Nota mín. (0-5)</Label>
                <Input
                  type="number"
                  step="0.1"
                  min="0"
                  max="5"
                  value={formNotaMinima}
                  onChange={(e) => setFormNotaMinima(e.target.value)}
                  className="text-sm font-mono"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label className="text-sm font-semibold">Descripción / contenidos del curso</Label>
              <Textarea
                rows={2}
                placeholder="Breve resumen temático del módulo..."
                value={formDescripcion}
                onChange={(e) => setFormDescripcion(e.target.value)}
                className="text-sm"
              />
            </div>

            <div className="flex items-center justify-between rounded-md bg-surface px-3 py-2 border border-border">
              <span className="text-sm font-semibold text-foreground">Estado del curso</span>
              <select
                value={formActivo ? "activo" : "inactivo"}
                onChange={(e) => setFormActivo(e.target.value === "activo")}
                className="border-input bg-background h-9 w-auto rounded-md border px-3 text-sm"
              >
                <option value="activo">Activo (Visible para docentes y estudiantes)</option>
                <option value="inactivo">Inactivo / archivado</option>
              </select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalCursoOpen(false)}
                className="text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={guardandoCurso}
                className="text-sm font-semibold"
              >
                {guardandoCurso && <Loader2 className="size-3.5 animate-spin mr-1" />}
                {cursoEditandoId ? "Guardar Cambios" : "Crear Curso"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: MATRICULAR ESTUDIANTE */}
      <Dialog open={modalMatriculaOpen} onOpenChange={setModalMatriculaOpen}>
        <DialogContent className="max-w-md">
          {cursoParaMatricula && (
            <form onSubmit={handleMatricularEstudiante} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Matricular Estudiante en {cursoParaMatricula.codigo}</DialogTitle>
                <DialogDescription>
                  {cursoParaMatricula.nombre} ({cursoParaMatricula.periodo})
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Seleccionar estudiante</Label>
                <select
                  value={estudianteSeleccionadoId}
                  onChange={(e) => setEstudianteSeleccionadoId(e.target.value)}
                  required
                  className="border-input bg-background h-9 w-full rounded-md border px-3 text-sm"
                >
                  <option value="">-- Selecciona un estudiante registrado --</option>
                  {estudiantes.map((est) => (
                    <option key={est.id} value={est.id}>
                      {est.nombre_completo} {est.documento ? `(CC ${est.documento})` : ""} - @
                      {est.usuario || est.email}
                    </option>
                  ))}
                </select>
                <p className="text-sm text-muted-foreground">
                  ¿No encuentras al estudiante? Regístralo en <strong>Usuarios</strong> o
                  conviértelo desde <strong>Inscripciones</strong>.
                </p>
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalMatriculaOpen(false)}
                  className="text-sm"
                >
                  Cancelar
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={matriculando}
                  className="text-sm font-semibold"
                >
                  {matriculando ? (
                    <Loader2 className="size-3.5 animate-spin mr-1" />
                  ) : (
                    <UserPlus className="size-3.5 mr-1" />
                  )}
                  Confirmar matrícula
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: VER Y GESTIONAR ESTUDIANTES MATRICULADOS */}
      <Dialog open={modalVerEstudiantesOpen} onOpenChange={setModalVerEstudiantesOpen}>
        <DialogContent className="max-w-xl">
          {cursoViendo && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>Estudiantes Matriculados en {cursoViendo.codigo}</DialogTitle>
                <DialogDescription>
                  {cursoViendo.nombre} · Total: {estudiantesCurso.length} inscritos
                </DialogDescription>
              </DialogHeader>

              {cargandoEstudiantesCurso ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  <Loader2 className="size-6 animate-spin mx-auto text-success mb-2" />
                  Consultando actas...
                </div>
              ) : estudiantesCurso.length === 0 ? (
                <div className="p-8 text-center text-sm text-muted-foreground">
                  No hay estudiantes matriculados en este curso todavía.
                </div>
              ) : (
                <div className="max-h-80 overflow-y-auto rounded-xl border border-border">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-surface text-sm">
                        <TableHead>Estudiante</TableHead>
                        <TableHead className="text-center">Estado académico</TableHead>
                        <TableHead className="text-center">Definitiva</TableHead>
                        <TableHead className="text-right">Retirar</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {estudiantesCurso.map((m) => {
                        const p = m.perfiles || {};
                        return (
                          <TableRow key={m.id} className="text-sm">
                            <TableCell>
                              <div className="font-semibold text-foreground">
                                {p.nombre_completo || "Estudiante"}
                              </div>
                              <div className="text-sm text-muted-foreground">
                                {p.documento ? `CC ${p.documento} · ` : ""}@{p.usuario || p.email}
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              <select
                                value={m.estado}
                                onChange={(e) => handleCambiarEstadoMatricula(m.id, e.target.value)}
                                className="border-input bg-background h-9 w-auto rounded-md border px-3 text-sm capitalize"
                              >
                                <option value="cursando">Cursando</option>
                                <option value="aprobado">Aprobado</option>
                                <option value="reprobado">Reprobado</option>
                                <option value="retirado">Retirado</option>
                              </select>
                            </TableCell>
                            <TableCell className="text-center font-semibold tabular-nums">
                              {m.nota_definitiva != null
                                ? Number(m.nota_definitiva).toFixed(2)
                                : "—"}
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDesmatricular(m.id, p.nombre_completo)}
                                className="size-7 p-0 text-muted-foreground hover:text-destructive"
                                title="Desmatricular estudiante"
                              >
                                <Trash2 className="size-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                </div>
              )}

              <DialogFooter className="flex items-center justify-between sm:justify-between">
                <Button asChild variant="outline" size="sm" className="text-sm">
                  <Link to="/docente/$cursoId" params={{ cursoId: cursoViendo.id }}>
                    <ClipboardList className="size-3.5 mr-1.5 text-info" />
                    Abrir planilla de notas
                  </Link>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalVerEstudiantesOpen(false)}
                  className="text-sm"
                >
                  Cerrar
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </AdminLayout>
  );
}
