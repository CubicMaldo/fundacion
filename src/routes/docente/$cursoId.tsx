import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  Plus,
  Save,
  Trash2,
  Edit,
  Users,
  MessageSquare,
  Lock,
  AlertCircle,
  ListChecks,
  Download,
  FileCheck,
  FileText,
  ExternalLink,
  Settings,
} from "lucide-react";
import { createSeoMeta } from "@/lib/seo";
import { DocenteLayout } from "@/components/docente/DocenteLayout";
import {
  getCursoDetalleDocente,
  crearComponenteEvaluacion,
  actualizarComponenteEvaluacion,
  eliminarComponenteEvaluacion,
  guardarCalificacion,
  calificarEntrega,
  obtenerUrlDescargaEvidencia,
  crearObservacionAcademica,
  actualizarObservacionAcademica,
  eliminarObservacionAcademica,
  actualizarDetallesCursoDocente,
  cerrarCursoDocente,
  type ComponenteEvaluacion,
  type EstudianteMatriculado,
  type ObservacionAcademica,
} from "@/services/academico";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge, tonoEstado } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";

const TIPO_OBSERVACION: Record<string, string> = {
  felicitacion: "Felicitación",
  alerta_academica: "Alerta académica",
  seguimiento: "Seguimiento",
  asistencia: "Asistencia",
};

const ESTADO_ENTREGA = {
  entregado: "Entregado",
  revisado: "Revisado",
  calificado: "Calificado",
} as const;

export const Route = createFileRoute("/docente/$cursoId")({
  head: () =>
    createSeoMeta({
      title: "Planilla y Malla de Calificaciones | Docente FUNASF",
      description:
        "Panel de control y registro evaluativo para docentes de la Fundación Internacional Amigos Sin Fronteras.",
      noindex: true,
      canonicalPath: "/docente",
    }),
  component: DocenteCursoDetallePage,
});

const OBSERVACION_TIPO_OPCIONES = [
  { value: "seguimiento", label: "Seguimiento pedagógico" },
  { value: "felicitacion", label: "Felicitación / Reconocimiento" },
  { value: "alerta_academica", label: "Alerta Académica / Riesgo" },
  { value: "asistencia", label: "Novedad de Asistencia" },
] as const satisfies ReadonlyArray<{ value: ObservacionAcademica["tipo"]; label: string }>;

function isObservacionTipo(v: string): v is ObservacionAcademica["tipo"] {
  return OBSERVACION_TIPO_OPCIONES.some((opcion) => opcion.value === v);
}

function DocenteCursoDetallePage() {
  const { cursoId } = Route.useParams();
  const queryClient = useQueryClient();
  const detalle = useQuery({
    queryKey: ["docente-curso", cursoId],
    queryFn: async () => {
      const res = await getCursoDetalleDocente(cursoId);
      if (!res.ok || !res.data) {
        throw new Error(res.error || "No fue posible cargar los detalles del curso.");
      }
      return res.data;
    },
    retry: false,
    refetchOnWindowFocus: false,
    refetchOnReconnect: false,
  });
  const data = detalle.data ?? null;
  const loading = detalle.isFetching;
  const error = detalle.error?.message ?? null;

  // Estados para diálogo de componente evaluativo
  const [modalCompOpen, setModalCompOpen] = useState(false);
  const [compEditando, setCompEditando] = useState<ComponenteEvaluacion | null>(null);
  const [compNombre, setCompNombre] = useState("");
  const [compPorcentaje, setCompPorcentaje] = useState<number>(20);
  const [compDesc, setCompDesc] = useState("");
  const [guardandoComp, setGuardandoComp] = useState(false);

  // Estados para calificación rápida por celda
  const [calificandoEstudiante, setCalificandoEstudiante] = useState<{
    matriculaId: string;
    nombreEstudiante: string;
    componente: ComponenteEvaluacion;
    notaActual: number | "";
    retro: string;
  } | null>(null);
  const [guardandoNota, setGuardandoNota] = useState(false);

  // Estados para observación académica (crear / editar)
  const [modalObsEst, setModalObsEst] = useState<EstudianteMatriculado | null>(null);
  const [obsEditando, setObsEditando] = useState<ObservacionAcademica | null>(null);
  const [obsTipo, setObsTipo] = useState<ObservacionAcademica["tipo"]>("seguimiento");
  const [obsTitulo, setObsTitulo] = useState("");
  const [obsDetalle, setObsDetalle] = useState("");
  const [guardandoObs, setGuardandoObs] = useState(false);

  // Estados para configuración operativa del curso (horario, aula, descripción)
  const [modalInfoCursoOpen, setModalInfoCursoOpen] = useState(false);
  const [infoHorario, setInfoHorario] = useState("");
  const [infoAula, setInfoAula] = useState("");
  const [infoDesc, setInfoDesc] = useState("");
  const [guardandoInfoCurso, setGuardandoInfoCurso] = useState(false);

  // Estado para cierre de curso
  const [cerrandoCurso, setCerrandoCurso] = useState(false);

  // Estados para calificar entrega de trabajo
  const [modalCalificarEntrega, setModalCalificarEntrega] = useState<{
    entregaId: string;
    matriculaId: string;
    estudianteNombre: string;
    titulo: string;
    notaActual: number | "";
    retro: string;
    componenteId: string;
  } | null>(null);
  const [guardandoNotaEntrega, setGuardandoNotaEntrega] = useState(false);

  const cargar = () => queryClient.invalidateQueries({ queryKey: ["docente-curso", cursoId] });

  // Manejo de guardado de componente evaluativo (Malla)
  const handleGuardarComponente = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!compNombre.trim()) {
      toast.error("El nombre del componente es obligatorio.");
      return;
    }
    if (compPorcentaje <= 0 || compPorcentaje > 100) {
      toast.error("El porcentaje debe ser mayor a 0 y hasta 100%.");
      return;
    }

    setGuardandoComp(true);
    if (compEditando) {
      const res = await actualizarComponenteEvaluacion({
        id: compEditando.id,
        nombre: compNombre,
        porcentaje: compPorcentaje,
        descripcion: compDesc,
      });
      if (res.ok) {
        toast.success("Componente evaluativo actualizado.");
        setModalCompOpen(false);
        setCompEditando(null);
        await cargar();
      } else {
        toast.error(res.error || "Error al actualizar componente.");
      }
    } else {
      const res = await crearComponenteEvaluacion({
        cursoId,
        nombre: compNombre,
        porcentaje: compPorcentaje,
        descripcion: compDesc,
        orden: (data?.componentes.length || 0) + 1,
      });
      if (res.ok) {
        toast.success("Componente evaluativo agregado a la malla.");
        setModalCompOpen(false);
        setCompNombre("");
        setCompPorcentaje(20);
        setCompDesc("");
        await cargar();
      } else {
        toast.error(res.error || "Error al crear componente.");
      }
    }
    setGuardandoComp(false);
  };

  const handleEliminarComponente = async (id: string, nombre: string) => {
    if (!confirm(`¿Eliminar el componente "${nombre}"? Las notas asociadas se removerán.`)) return;
    const res = await eliminarComponenteEvaluacion(id);
    if (res.ok) {
      toast.success("Componente eliminado.");
      await cargar();
    } else {
      toast.error(res.error || "Error al eliminar componente.");
    }
  };

  // Guardar calificación de un estudiante
  const handleGuardarNota = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!calificandoEstudiante) return;
    const rawNota = String(calificandoEstudiante.notaActual ?? "").trim();
    const notaNum = Number(rawNota);
    if (rawNota === "" || isNaN(notaNum) || notaNum < 0 || notaNum > 5) {
      toast.error("Ingresa una calificación válida entre 0.0 y 5.0");
      return;
    }

    setGuardandoNota(true);
    const res = await guardarCalificacion({
      componenteId: calificandoEstudiante.componente.id,
      matriculaId: calificandoEstudiante.matriculaId,
      nota: notaNum,
      retroalimentacion: calificandoEstudiante.retro,
    });
    setGuardandoNota(false);

    if (res.ok) {
      toast.success(`Nota de ${notaNum.toFixed(1)} registrada con éxito.`);
      setCalificandoEstudiante(null);
      await cargar();
    } else {
      toast.error(res.error || "No se pudo registrar la calificación.");
    }
  };

  // Guardar o actualizar observación pedagógica
  const handleGuardarObservacion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalObsEst || !obsTitulo.trim() || !obsDetalle.trim()) {
      toast.error("El título y el detalle de la observación son obligatorios.");
      return;
    }

    setGuardandoObs(true);
    if (obsEditando) {
      const res = await actualizarObservacionAcademica({
        id: obsEditando.id,
        tipo: obsTipo,
        titulo: obsTitulo,
        detalle: obsDetalle,
      });
      setGuardandoObs(false);
      if (res.ok) {
        toast.success("Observación pedagógica actualizada.");
        setModalObsEst(null);
        setObsEditando(null);
        setObsTitulo("");
        setObsDetalle("");
        await cargar();
      } else {
        toast.error(res.error || "No se pudo actualizar la observación.");
      }
    } else {
      const res = await crearObservacionAcademica({
        matriculaId: modalObsEst.matriculaId,
        tipo: obsTipo,
        titulo: obsTitulo,
        detalle: obsDetalle,
      });
      setGuardandoObs(false);

      if (res.ok) {
        toast.success("Observación pedagógica registrada.");
        setModalObsEst(null);
        setObsTitulo("");
        setObsDetalle("");
        await cargar();
      } else {
        toast.error(res.error || "No se pudo registrar la observación.");
      }
    }
  };

  const handleEliminarObservacion = async (id: string, titulo: string) => {
    if (!confirm(`¿Eliminar la observación "${titulo}"?`)) return;
    const res = await eliminarObservacionAcademica(id);
    if (res.ok) {
      toast.success("Observación eliminada.");
      await cargar();
    } else {
      toast.error(res.error || "No se pudo eliminar la observación.");
    }
  };

  const handleGuardarInfoCurso = async (e: React.FormEvent) => {
    e.preventDefault();
    setGuardandoInfoCurso(true);
    const res = await actualizarDetallesCursoDocente({
      cursoId,
      horarioDescripcion: infoHorario,
      aula: infoAula,
      descripcion: infoDesc,
    });
    setGuardandoInfoCurso(false);
    if (res.ok) {
      toast.success("Información operativa del curso actualizada.");
      setModalInfoCursoOpen(false);
      await cargar();
    } else {
      toast.error(res.error || "No se pudo actualizar la información del curso.");
    }
  };

  // Cierre de periodo
  const handleCerrarPeriodo = async () => {
    setCerrandoCurso(true);
    const res = await cerrarCursoDocente(cursoId);
    setCerrandoCurso(false);

    if (res.ok) {
      toast.success(
        `Curso cerrado exitosamente. Se actualizaron ${res.filasAfectadas || 0} actas.`,
      );
      await cargar();
    } else {
      toast.error(res.error || "No se pudo cerrar el curso. Verifica que la malla sume 100%.");
    }
  };

  const handleAbrirEvidencia = async (url: string) => {
    try {
      const signed = await obtenerUrlDescargaEvidencia(url);
      window.open(signed, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("No fue posible abrir el archivo de la evidencia.");
    }
  };

  const handleGuardarNotaEntrega = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modalCalificarEntrega) return;
    const notaNum = Number(modalCalificarEntrega.notaActual);
    if (isNaN(notaNum) || notaNum < 0 || notaNum > 5) {
      toast.error("La calificación debe estar entre 0.0 y 5.0");
      return;
    }

    setGuardandoNotaEntrega(true);
    const res = await calificarEntrega({
      entregaId: modalCalificarEntrega.entregaId,
      nota: notaNum,
      retroalimentacion: modalCalificarEntrega.retro,
      componenteId: modalCalificarEntrega.componenteId || undefined,
      matriculaId: modalCalificarEntrega.matriculaId || undefined,
    });
    setGuardandoNotaEntrega(false);

    if (res.ok) {
      toast.success(
        modalCalificarEntrega.componenteId
          ? "Entrega calificada y sincronizada con la planilla."
          : "Entrega calificada exitosamente.",
      );
      setModalCalificarEntrega(null);
      await cargar();
    } else {
      toast.error(res.error || "No se pudo asentar la nota de la entrega.");
    }
  };

  const exportarPlanillaCSV = () => {
    if (!data) return;
    const { curso, componentes, estudiantes } = data;

    const headers = [
      "ID Matricula",
      "Estudiante",
      "Documento",
      "Correo",
      "Estado",
      ...componentes.map((c) => `"${c.nombre.replace(/"/g, '""')} (${c.porcentaje}%)"`),
      "Definitiva",
    ];

    const rows = estudiantes.map((e) => {
      const rowNotas = componentes.map((c) => {
        const cal = e.calificaciones[c.id];
        return cal?.nota !== undefined && cal.nota !== null ? cal.nota.toFixed(1) : "";
      });

      return [
        `"${e.matriculaId}"`,
        `"${e.nombreCompleto.replace(/"/g, '""')}"`,
        `"${(e.documento || "").replace(/"/g, '""')}"`,
        `"${(e.email || "").replace(/"/g, '""')}"`,
        `"${e.estado}"`,
        ...rowNotas,
        `"${e.notaDefinitiva !== null && e.notaDefinitiva !== undefined ? e.notaDefinitiva.toFixed(1) : ""}"`,
      ].join(",");
    });

    const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const safeCode = (curso.codigo || "curso").replace(/[^a-z0-9_-]/gi, "_");
    link.download = `Planilla_${safeCode}_${curso.periodo || "2026"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Planilla de calificaciones descargada en formato CSV.");
  };

  if (loading) {
    return (
      <DocenteLayout title="Cargando curso…">
        <div className="rounded-xl border border-border bg-card p-16 text-center">
          <Loader2 className="size-8 animate-spin text-brand-green mx-auto mb-3" />
          <p className="text-sm font-medium text-foreground">
            Cargando malla y planilla de estudiantes...
          </p>
        </div>
      </DocenteLayout>
    );
  }

  if (error || !data) {
    return (
      <DocenteLayout title="Error">
        <Alert variant="destructive" className="rounded-xl max-w-2xl mx-auto">
          <AlertTriangle className="size-5" />
          <AlertTitle>No fue posible abrir el curso</AlertTitle>
          <AlertDescription className="text-sm mt-1">
            {error || "Curso no encontrado."}
          </AlertDescription>
        </Alert>
        <div className="text-center mt-6">
          <Button asChild variant="outline" size="sm">
            <Link to="/docente">
              <ArrowLeft className="size-4 mr-2" />
              Volver a mis cursos
            </Link>
          </Button>
        </div>
      </DocenteLayout>
    );
  }

  const { curso, componentes, sumaPorcentajes, estudiantes } = data;
  const mallaCompleta = sumaPorcentajes === 100;
  const todasLasEntregas = estudiantes.flatMap((est) =>
    (est.entregas || []).map((ent) => ({
      ...ent,
      estudianteNombre: est.nombreCompleto,
      estudianteEmail: est.email,
      documento: est.documento,
    })),
  );

  return (
    <DocenteLayout
      title={curso.nombre}
      subtitle={`${curso.programaNombre} · Código: ${curso.codigo} · Periodo: ${curso.periodo}`}
      breadcrumbs={[{ label: "Mis cursos", to: "/docente" }, { label: curso.codigo }]}
    >
      {/* Barra de Estado de la Malla y Cierre */}
      <div className="card-institucional mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 flex-1 max-w-xl">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">Malla de evaluación ponderada</span>
              <span
                className={`font-semibold tabular-nums ${mallaCompleta ? "text-success-deep" : "text-warning-deep"}`}
              >
                {sumaPorcentajes}% / 100%
              </span>
            </div>
            <Progress
              value={Math.min(100, sumaPorcentajes)}
              className={`h-2.5 ${mallaCompleta ? "[&>div]:bg-success" : "[&>div]:bg-warning"}`}
            />
            <p className="text-sm text-muted-foreground">
              {mallaCompleta ? (
                <span className="text-success-deep flex items-center gap-1.5">
                  <CheckCircle2 className="size-3" /> Malla completa al 100%. Calificaciones y
                  definitivas listas para asentar.
                </span>
              ) : (
                <span className="text-warning-deep flex items-center gap-1.5">
                  <AlertCircle className="size-3" />
                  {sumaPorcentajes < 100
                    ? `Faltan ${(100 - sumaPorcentajes).toFixed(0)}% por definir para completar el 100% requerido.`
                    : `La malla supera el 100% por ${(sumaPorcentajes - 100).toFixed(0)}%. Ajusta los porcentajes.`}
                </span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setInfoHorario(curso.horarioDescripcion || "");
                setInfoAula(curso.aula || "");
                setInfoDesc(curso.descripcion || "");
                setModalInfoCursoOpen(true);
              }}
            >
              <Settings aria-hidden="true" strokeWidth={1.5} />
              Horario y aula
            </Button>

            <Button
              size="sm"
              variant="outline"
              disabled={estudiantes.length === 0}
              onClick={exportarPlanillaCSV}
            >
              <Download aria-hidden="true" strokeWidth={1.5} />
              Exportar planilla CSV
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setCompEditando(null);
                setCompNombre("");
                setCompPorcentaje(20);
                setCompDesc("");
                setModalCompOpen(true);
              }}
            >
              <Plus aria-hidden="true" strokeWidth={1.5} />
              Añadir componente a la malla
            </Button>

            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  size="sm"
                  disabled={!mallaCompleta || estudiantes.length === 0 || cerrandoCurso}
                >
                  {cerrandoCurso ? (
                    <Loader2 className="size-3.5 mr-1.5 animate-spin" />
                  ) : (
                    <Lock className="size-3.5 mr-1.5" />
                  )}
                  Cerrar periodo académico
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>
                    ¿Confirmas el cierre del curso {curso.codigo}?
                  </AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta acción evaluará la nota definitiva de cada estudiante frente a la nota
                    mínima ({curso.notaMinimaAprobacion.toFixed(1)}) y asignará automáticamente el
                    estado <strong>Aprobado</strong> o <strong>Reprobado</strong> en las actas de
                    secretaría académica.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="text-sm">Cancelar</AlertDialogCancel>
                  <AlertDialogAction onClick={handleCerrarPeriodo}>
                    Confirmar cierre de actas
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>

      {/* Pestañas Principales */}
      <Tabs defaultValue="planilla" className="space-y-6">
        <TabsList>
          <TabsTrigger value="planilla">
            <Users aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Planilla de calificaciones ({estudiantes.length})
          </TabsTrigger>
          <TabsTrigger value="malla">
            <ListChecks aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Malla y porcentajes ({componentes.length})
          </TabsTrigger>
          <TabsTrigger value="entregas">
            <FileCheck aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Entregas y trabajos ({todasLasEntregas.length})
          </TabsTrigger>
          <TabsTrigger value="observaciones">
            <MessageSquare aria-hidden="true" strokeWidth={1.5} className="size-4" />
            Seguimiento pedagógico
          </TabsTrigger>
        </TabsList>

        {/* TAB 1: PLANILLA DE CALIFICACIONES INTERACTIVA */}
        <TabsContent value="planilla" className="space-y-4">
          <div className="rounded-xl border border-border bg-card overflow-hidden">
            {estudiantes.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                No hay estudiantes matriculados en este curso todavía.
              </div>
            ) : componentes.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm space-y-2">
                <AlertCircle className="size-8 mx-auto text-warning-deep mb-2" />
                <p className="font-semibold text-sm text-foreground">
                  Malla sin componentes evaluativos
                </p>
                <p className="max-w-md mx-auto text-muted-foreground">
                  Para comenzar a calificar, define primero los componentes evaluativos en la
                  pestaña <strong>"Malla y porcentajes"</strong> (ej. Parciales, Talleres,
                  Prácticas).
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface/80">
                      <TableHead className="text-sm font-semibold text-foreground min-w-[200px]">
                        Estudiante
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center w-24">
                        Documento
                      </TableHead>
                      {componentes.map((comp) => (
                        <TableHead
                          key={comp.id}
                          className="text-sm font-semibold text-foreground text-center min-w-[130px]"
                        >
                          <div>{comp.nombre}</div>
                          <span className="text-muted-foreground text-sm font-normal tabular-nums">
                            {comp.porcentaje}%
                          </span>
                        </TableHead>
                      ))}
                      <TableHead className="text-sm font-semibold text-foreground text-center bg-surface-strong/80 min-w-[110px]">
                        Definitiva acumulada
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center w-28">
                        Estado
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-right w-24">
                        Acciones
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {estudiantes.map((est) => {
                      const tieneDef = est.notaDefinitiva != null;
                      const aprueba = tieneDef && est.notaDefinitiva! >= curso.notaMinimaAprobacion;

                      return (
                        <TableRow
                          key={est.matriculaId}
                          className="hover:bg-surface/60 transition-colors"
                        >
                          <TableCell>
                            <div className="min-w-0">
                              <div className="truncate">
                                <p className="font-semibold text-sm text-foreground truncate">
                                  {est.nombreCompleto}
                                </p>
                                <p className="text-sm text-muted-foreground truncate">
                                  {est.email}
                                </p>
                              </div>
                            </div>
                          </TableCell>

                          <TableCell className="text-sm font-mono text-center text-muted-foreground">
                            {est.documento || "—"}
                          </TableCell>

                          {/* Celdas de Calificaciones */}
                          {componentes.map((comp) => {
                            const cal = est.calificaciones[comp.id];
                            const notaValor = cal ? cal.nota : null;

                            return (
                              <TableCell key={comp.id} className="text-center p-2">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCalificandoEstudiante({
                                      matriculaId: est.matriculaId,
                                      nombreEstudiante: est.nombreCompleto,
                                      componente: comp,
                                      notaActual: notaValor != null ? notaValor : "",
                                      retro: cal?.retroalimentacion || "",
                                    })
                                  }
                                  className={`w-full py-1.5 px-2 rounded-md text-sm font-semibold tabular-nums transition-all border ${
                                    notaValor != null
                                      ? notaValor >= curso.notaMinimaAprobacion
                                        ? "bg-success-soft text-success-deep border-success-border hover:border-success"
                                        : "bg-danger-soft text-danger-deep border-danger-border hover:border-danger"
                                      : "bg-surface text-muted-foreground border-dashed border-border hover:border-success hover:text-success"
                                  }`}
                                  title="Haz clic para asentar o modificar calificación"
                                  aria-label={`Calificar ${comp.nombre} (${comp.porcentaje}%) para ${est.nombreCompleto}. Nota actual: ${
                                    notaValor != null ? notaValor.toFixed(1) : "sin calificar"
                                  }`}
                                >
                                  {notaValor != null ? notaValor.toFixed(1) : "+ Asignar"}
                                </button>
                              </TableCell>
                            );
                          })}

                          {/* Nota Definitiva Calculada Automáticamente */}
                          <TableCell className="text-center font-semibold bg-surface-strong/50">
                            <span
                              className={`inline-block rounded-md px-2.5 py-1 text-sm font-semibold tabular-nums ${
                                tieneDef
                                  ? aprueba
                                    ? "bg-success-soft text-success-deep"
                                    : "bg-danger-soft text-danger-deep"
                                  : "text-muted-foreground"
                              }`}
                            >
                              {tieneDef ? est.notaDefinitiva!.toFixed(2) : "Pendiente"}
                            </span>
                          </TableCell>

                          {/* Estado */}
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`capitalize font-semibold ${
                                est.estado === "aprobado"
                                  ? tonoEstado.success
                                  : est.estado === "reprobado"
                                    ? tonoEstado.danger
                                    : tonoEstado.info
                              }`}
                            >
                              {est.estado}
                            </Badge>
                          </TableCell>

                          {/* Acciones */}
                          <TableCell className="text-right">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setModalObsEst(est);
                                setObsEditando(null);
                                setObsTipo("seguimiento");
                                setObsTitulo("");
                                setObsDetalle("");
                              }}
                              className="size-8 p-0 text-muted-foreground hover:text-brand-green"
                              title="Registrar observación académica"
                            >
                              <MessageSquare className="size-4" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </TabsContent>

        {/* TAB 2: MALLA DE EVALUACIÓN Y PORCENTAJES */}
        <TabsContent value="malla" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div>
                <h3 className="font-sans font-semibold text-base text-foreground">
                  Esquema curricular de evaluación
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Los componentes determinan la ponderación de las notas de los estudiantes. Deben
                  sumar exactamente el 100%.
                </p>
              </div>
              <Button
                size="sm"
                onClick={() => {
                  setCompEditando(null);
                  setCompNombre("");
                  setCompPorcentaje(20);
                  setCompDesc("");
                  setModalCompOpen(true);
                }}
              >
                <Plus className="size-3.5 mr-1" />
                Nuevo componente
              </Button>
            </div>

            {componentes.length === 0 ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                Aún no has configurado la malla evaluativa de este curso.
              </div>
            ) : (
              <ol className="divide-border border-border divide-y border-y">
                {componentes.map((comp, idx) => (
                  <li key={comp.id} className="flex items-center justify-between gap-4 py-4">
                    <div className="flex items-start gap-4">
                      <span className="text-muted-foreground w-5 shrink-0 pt-0.5 text-sm tabular-nums">
                        {idx + 1}.
                      </span>
                      <div>
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                          <h4 className="font-sans text-base font-semibold">{comp.nombre}</h4>
                          <span className="text-muted-foreground text-sm tabular-nums">
                            {comp.porcentaje}
                            {" "}%
                          </span>
                        </div>
                        {comp.descripcion && (
                          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                            {comp.descripcion}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0 ml-4">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setCompEditando(comp);
                          setCompNombre(comp.nombre);
                          setCompPorcentaje(comp.porcentaje);
                          setCompDesc(comp.descripcion || "");
                          setModalCompOpen(true);
                        }}
                        className="text-muted-foreground hover:text-foreground size-9 p-0"
                        aria-label={`Editar ${comp.nombre}`}
                        title="Editar componente"
                      >
                        <Edit className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEliminarComponente(comp.id, comp.nombre)}
                        className="text-muted-foreground hover:text-destructive size-9 p-0"
                        aria-label={`Eliminar ${comp.nombre}`}
                        title="Eliminar componente"
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </TabsContent>

        {/* TAB 3: SEGUIMIENTO PEDAGÓGICO Y OBSERVACIONES */}
        <TabsContent value="observaciones" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <h3 className="font-sans font-semibold text-base text-foreground mb-1">
              Bitácora de observaciones y acompañamiento
            </h3>
            <p className="text-sm text-muted-foreground mb-6">
              Registro histórico de felicitaciones, alertas académicas y notas de asistencia
              visibles para los estudiantes en su expediente.
            </p>

            {estudiantes.every((e) => e.observaciones.length === 0) ? (
              <div className="p-8 text-center text-muted-foreground text-sm">
                No hay observaciones registradas en este curso todavía. Usa el botón de mensaje en
                la planilla para añadir una.
              </div>
            ) : (
              <ul className="divide-border border-border divide-y border-y">
                {estudiantes.map((est) =>
                  est.observaciones.map((obs) => (
                    <li key={obs.id} className="flex items-start justify-between gap-4 py-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-sm text-foreground">
                            {est.nombreCompleto}
                          </span>
                          <Badge
                            variant={
                              obs.tipo === "felicitacion"
                                ? "success"
                                : obs.tipo === "alerta_academica"
                                  ? "warning"
                                  : "neutral"
                            }
                          >
                            {TIPO_OBSERVACION[obs.tipo] ?? obs.tipo}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {new Date(obs.createdAt).toLocaleDateString("es-CO")}
                          </span>
                        </div>
                        <h4 className="font-sans font-semibold text-sm text-foreground">
                          {obs.titulo}
                        </h4>
                        <p className="text-sm text-muted-foreground leading-relaxed">
                          {obs.detalle}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setModalObsEst(est);
                            setObsEditando(obs);
                            setObsTipo(obs.tipo);
                            setObsTitulo(obs.titulo);
                            setObsDetalle(obs.detalle);
                          }}
                          className="text-muted-foreground hover:text-foreground size-9 p-0"
                          aria-label={`Editar la observación ${obs.titulo}`}
                          title="Editar observación"
                        >
                          <Edit className="size-3.5" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEliminarObservacion(obs.id, obs.titulo)}
                          className="text-muted-foreground hover:text-destructive size-9 p-0"
                          aria-label={`Eliminar la observación ${obs.titulo}`}
                          title="Eliminar observación"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </li>
                  )),
                )}
              </ul>
            )}
          </div>
        </TabsContent>

        {/* TAB 4: ENTREGAS Y TRABAJOS DE ESTUDIANTES */}
        <TabsContent value="entregas" className="space-y-4">
          <div className="rounded-xl border border-border bg-card p-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
              <div>
                <h3 className="font-sans font-semibold text-base text-foreground">
                  Evidencias y trabajos entregados
                </h3>
                <p className="text-sm text-muted-foreground mt-0.5">
                  Revisa los archivos adjuntos en el repositorio seguro, califica y envía
                  retroalimentación al estudiante.
                </p>
              </div>
              <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
                {todasLasEntregas.length} entrega{todasLasEntregas.length === 1 ? "" : "s"}
              </span>
            </div>

            {todasLasEntregas.length === 0 ? (
              <div className="p-12 text-center text-muted-foreground text-sm">
                <FileText className="size-8 mx-auto text-border-strong mb-2" />
                <p className="font-semibold text-foreground">Sin evidencias entregadas</p>
                <p className="text-muted-foreground mt-1">
                  Los estudiantes matriculados aún no han cargado tareas o talleres en este módulo.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface/80">
                      <TableHead className="text-sm font-semibold text-foreground">
                        Estudiante
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground">
                        Trabajo o evidencia
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center">
                        Fecha de entrega
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center">
                        Archivo adjunto
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center">
                        Estado
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-center">
                        Nota
                      </TableHead>
                      <TableHead className="text-sm font-semibold text-foreground text-right">
                        Acción
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {todasLasEntregas.map((entrega) => (
                      <TableRow key={entrega.id} className="hover:bg-surface/70 text-sm">
                        <TableCell>
                          <div className="font-semibold text-foreground">
                            {entrega.estudianteNombre}
                          </div>
                          <div className="text-muted-foreground text-sm tabular-nums">
                            {entrega.documento || entrega.estudianteEmail}
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="font-semibold text-foreground">{entrega.titulo}</div>
                          {entrega.descripcion && (
                            <p className="text-sm text-muted-foreground line-clamp-2 max-w-sm">
                              {entrega.descripcion}
                            </p>
                          )}
                          {entrega.retroalimentacion && (
                            <p className="text-success-deep mt-1 text-sm">
                              Retroalimentación: {entrega.retroalimentacion}
                            </p>
                          )}
                        </TableCell>
                        <TableCell className="text-muted-foreground text-center text-sm tabular-nums">
                          {new Date(entrega.fechaEntrega).toLocaleDateString("es-CO")}
                        </TableCell>
                        <TableCell className="text-center">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => handleAbrirEvidencia(entrega.archivoUrl)}
                            className="text-brand-green-deep h-9 px-2"
                          >
                            <ExternalLink className="size-3.5 mr-1" />
                            Ver archivo
                          </Button>
                        </TableCell>
                        <TableCell className="text-center">
                          <Badge variant={entrega.estado === "calificado" ? "success" : "warning"}>
                            {ESTADO_ENTREGA[entrega.estado]}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-center font-semibold tabular-nums">
                          {entrega.nota !== null && entrega.nota !== undefined
                            ? entrega.nota.toFixed(1)
                            : "—"}
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              setModalCalificarEntrega({
                                entregaId: entrega.id,
                                matriculaId: entrega.matriculaId,
                                estudianteNombre: entrega.estudianteNombre,
                                titulo: entrega.titulo,
                                notaActual:
                                  entrega.nota !== null && entrega.nota !== undefined
                                    ? entrega.nota
                                    : "",
                                retro: entrega.retroalimentacion || "",
                                componenteId: "",
                              })
                            }
                            className="text-sm font-semibold h-8"
                          >
                            {entrega.estado === "calificado" ? "Modificar nota" : "Calificar"}
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* DIÁLOGO: CREAR / EDITAR COMPONENTE DE LA MALLA */}
      <Dialog open={modalCompOpen} onOpenChange={setModalCompOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              {compEditando ? "Editar Componente Evaluativo" : "Nuevo componente en la Malla"}
            </DialogTitle>
            <DialogDescription>
              Define el nombre de la evaluación (parcial, taller, quiz) y su porcentaje sobre la
              nota final.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleGuardarComponente} className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Nombre de la Evaluación</Label>
              <Input
                placeholder="Ej. Primer Parcial Teórico"
                value={compNombre}
                onChange={(e) => setCompNombre(e.target.value)}
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Porcentaje (%)</Label>
              <Input
                type="number"
                min="1"
                max="100"
                step="1"
                value={compPorcentaje}
                onChange={(e) => setCompPorcentaje(Number(e.target.value))}
                required
                className="text-sm font-mono"
              />
              <p className="text-sm text-muted-foreground">La suma actual es {sumaPorcentajes}%.</p>
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Descripción o Criterios (Opcional)</Label>
              <Textarea
                placeholder="Indica temas a evaluar o guías requeridas..."
                value={compDesc}
                onChange={(e) => setCompDesc(e.target.value)}
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalCompOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={guardandoComp}>
                {guardandoComp ? (
                  <Loader2 className="size-3.5 animate-spin mr-1" />
                ) : (
                  <Save className="size-3.5 mr-1" />
                )}
                Guardar componente
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: ASENTAR CALIFICACIÓN */}
      <Dialog
        open={Boolean(calificandoEstudiante)}
        onOpenChange={(open) => !open && setCalificandoEstudiante(null)}
      >
        <DialogContent className="max-w-md">
          {calificandoEstudiante && (
            <form onSubmit={handleGuardarNota} className="space-y-4">
              <DialogHeader>
                <DialogTitle>Calificar a {calificandoEstudiante.nombreEstudiante}</DialogTitle>
                <DialogDescription>
                  {calificandoEstudiante.componente.nombre} (
                  {calificandoEstudiante.componente.porcentaje}
                  {" "}%). Ingresa la valoración del 0.0 al 5.0. La nota definitiva del curso se
                  recalculará automáticamente.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Calificación obtenida (0.0 a 5.0)</Label>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  autoFocus
                  value={calificandoEstudiante.notaActual}
                  onChange={(e) =>
                    setCalificandoEstudiante({
                      ...calificandoEstudiante,
                      notaActual: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                  required
                  placeholder="Ej. 4.5"
                  className="text-lg font-semibold tabular-nums"
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  Retroalimentación para el estudiante
                </Label>
                <Textarea
                  placeholder="Comentarios pedagógicos sobre el desempeño..."
                  value={calificandoEstudiante.retro}
                  onChange={(e) =>
                    setCalificandoEstudiante({
                      ...calificandoEstudiante,
                      retro: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setCalificandoEstudiante(null)}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm" disabled={guardandoNota}>
                  {guardandoNota ? (
                    <Loader2 className="size-3.5 animate-spin mr-1" />
                  ) : (
                    <Save className="size-3.5 mr-1" />
                  )}
                  Asentar calificación
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: NUEVA / EDITAR OBSERVACIÓN PEDAGÓGICA */}
      <Dialog
        open={Boolean(modalObsEst)}
        onOpenChange={(open) => {
          if (!open) {
            setModalObsEst(null);
            setObsEditando(null);
          }
        }}
      >
        <DialogContent className="max-w-md">
          {modalObsEst && (
            <form onSubmit={handleGuardarObservacion} className="space-y-4">
              <DialogHeader>
                <DialogTitle>
                  {obsEditando ? "Editar Observación Pedagógica" : "Nueva Observación Pedagógica"}
                </DialogTitle>
                <DialogDescription>
                  Estudiante: <strong>{modalObsEst.nombreCompleto}</strong>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Tipo de Registro</Label>
                <select
                  value={obsTipo}
                  onChange={(e) => {
                    const { value } = e.target;
                    if (isObservacionTipo(value)) setObsTipo(value);
                  }}
                  className="w-full text-sm rounded-md border border-border-strong p-2 bg-card"
                >
                  {OBSERVACION_TIPO_OPCIONES.map((opcion) => (
                    <option key={opcion.value} value={opcion.value}>
                      {opcion.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Título del Registro</Label>
                <Input
                  placeholder="Ej. Destacada participación en simulación"
                  value={obsTitulo}
                  onChange={(e) => setObsTitulo(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Detalle y Recomendaciones</Label>
                <Textarea
                  placeholder="Escribe el seguimiento correspondiente..."
                  value={obsDetalle}
                  onChange={(e) => setObsDetalle(e.target.value)}
                  rows={4}
                  required
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setModalObsEst(null);
                    setObsEditando(null);
                  }}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm" disabled={guardandoObs}>
                  {guardandoObs ? (
                    <Loader2 className="size-3.5 animate-spin mr-1" />
                  ) : (
                    <Save className="size-3.5 mr-1" />
                  )}
                  {obsEditando ? "Actualizar Observación" : "Guardar Observación"}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: CALIFICAR ENTREGA DE TRABAJO */}
      <Dialog
        open={Boolean(modalCalificarEntrega)}
        onOpenChange={(open) => !open && setModalCalificarEntrega(null)}
      >
        <DialogContent className="max-w-md">
          {modalCalificarEntrega && (
            <form onSubmit={handleGuardarNotaEntrega} className="space-y-4">
              <DialogHeader>
                <DialogTitle>
                  Calificar la entrega de {modalCalificarEntrega.estudianteNombre}
                </DialogTitle>
                <DialogDescription>
                  Trabajo: <strong>{modalCalificarEntrega.titulo}</strong>
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">Calificación obtenida (0.0 a 5.0) *</Label>
                <Input
                  type="number"
                  min="0"
                  max="5"
                  step="0.1"
                  autoFocus
                  value={modalCalificarEntrega.notaActual}
                  onChange={(e) =>
                    setModalCalificarEntrega({
                      ...modalCalificarEntrega,
                      notaActual: e.target.value === "" ? "" : Number(e.target.value),
                    })
                  }
                  required
                  placeholder="Ej. 4.5"
                  className="text-lg font-semibold tabular-nums"
                />
              </div>

              {componentes.length > 0 && (
                <div className="space-y-1.5">
                  <Label className="text-sm font-semibold">
                    Vincular a un componente de la planilla (opcional)
                  </Label>
                  <select
                    value={modalCalificarEntrega.componenteId}
                    onChange={(e) =>
                      setModalCalificarEntrega({
                        ...modalCalificarEntrega,
                        componenteId: e.target.value,
                      })
                    }
                    className="w-full text-sm rounded-md border border-border-strong p-2 bg-card"
                  >
                    <option value="">
                      -- Solo calificar la evidencia (No sincronizar a planilla) --
                    </option>
                    {componentes.map((comp) => (
                      <option key={comp.id} value={comp.id}>
                        {comp.nombre} ({comp.porcentaje}%)
                      </option>
                    ))}
                  </select>
                  <p className="text-sm text-muted-foreground">
                    Si seleccionas un componente, esta nota se asentará también en la columna
                    correspondiente del estudiante.
                  </p>
                </div>
              )}

              <div className="space-y-1.5">
                <Label className="text-sm font-semibold">
                  Retroalimentación para el estudiante
                </Label>
                <Textarea
                  placeholder="Comentarios pedagógicos sobre el trabajo presentado..."
                  value={modalCalificarEntrega.retro}
                  onChange={(e) =>
                    setModalCalificarEntrega({
                      ...modalCalificarEntrega,
                      retro: e.target.value,
                    })
                  }
                  rows={3}
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setModalCalificarEntrega(null)}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm" disabled={guardandoNotaEntrega}>
                  {guardandoNotaEntrega ? (
                    <Loader2 className="size-3.5 animate-spin mr-1" />
                  ) : (
                    <Save className="size-3.5 mr-1" />
                  )}
                  Guardar calificación
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: CONFIGURACIÓN OPERATIVA DEL CURSO */}
      <Dialog open={modalInfoCursoOpen} onOpenChange={setModalInfoCursoOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleGuardarInfoCurso} className="space-y-4">
            <DialogHeader>
              <DialogTitle>Información operativa del curso</DialogTitle>
              <DialogDescription>
                Actualiza el horario, salón o indicaciones generales visibles para los estudiantes
                matriculados.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Horario de Clases</Label>
              <Input
                placeholder="Ej. Sábados 8:00 AM - 12:00 PM"
                value={infoHorario}
                onChange={(e) => setInfoHorario(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Aula / Enlace Virtual</Label>
              <Input
                placeholder="Ej. Laboratorio 204 / Campus Virtual"
                value={infoAula}
                onChange={(e) => setInfoAula(e.target.value)}
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Descripción / Indicaciones del Módulo</Label>
              <Textarea
                placeholder="Objetivos, metodología o materiales requeridos para las sesiones..."
                value={infoDesc}
                onChange={(e) => setInfoDesc(e.target.value)}
                rows={3}
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setModalInfoCursoOpen(false)}
              >
                Cancelar
              </Button>
              <Button type="submit" size="sm" disabled={guardandoInfoCurso}>
                {guardandoInfoCurso ? (
                  <Loader2 className="size-3.5 animate-spin mr-1" />
                ) : (
                  <Save className="size-3.5 mr-1" />
                )}
                Guardar información
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </DocenteLayout>
  );
}
