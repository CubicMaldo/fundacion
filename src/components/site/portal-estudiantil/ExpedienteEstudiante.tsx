import { useState } from "react";
import {
  Award,
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FileCheck,
  FileText,
  FileUp,
  GraduationCap,
  KeyRound,
  Loader2,
  LogOut,
  MapPin,
  MessageSquare,
  Printer,
  Save,
  Trash2,
  UploadCloud,
  User as UserIcon,
} from "lucide-react";
import { Badge, tonoEstado } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useAuth } from "@/lib/auth-context";
import {
  subirEntregaTrabajo,
  eliminarEntregaTrabajo,
  obtenerUrlDescargaEvidencia,
  type MatriculaEstudiante,
} from "@/services/academico";
import { toast } from "sonner";

interface ExpedienteEstudianteProps {
  matriculas: MatriculaEstudiante[];
  onRefresh?: () => void;
}

export function ExpedienteEstudiante({ matriculas, onRefresh }: ExpedienteEstudianteProps) {
  const { user, profile, signOut, updateOwnAccount } = useAuth();
  const [matriculaSeleccionadaId, setMatriculaSeleccionadaId] = useState<string>(
    matriculas[0]?.id || "",
  );
  const [boletinModalOpen, setBoletinModalOpen] = useState(false);
  const [constanciaModalOpen, setConstanciaModalOpen] = useState(false);
  const [eliminandoEntregaId, setEliminandoEntregaId] = useState<string | null>(null);

  // Estado para modal de Mi Cuenta / Contraseña
  const [cuentaModalOpen, setCuentaModalOpen] = useState(false);
  const [nombreCuenta, setNombreCuenta] = useState("");
  const [telefonoCuenta, setTelefonoCuenta] = useState("");
  const [passwordCuenta, setPasswordCuenta] = useState("");
  const [guardandoCuenta, setGuardandoCuenta] = useState(false);

  const abrirModalCuenta = () => {
    setNombreCuenta(profile?.nombre_completo || "");
    setTelefonoCuenta(profile?.telefono || "");
    setPasswordCuenta("");
    setCuentaModalOpen(true);
  };

  const handleGuardarCuenta = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordCuenta.trim() && passwordCuenta.trim().length < 6) {
      toast.error("La nueva contraseña debe tener al menos 6 caracteres.");
      return;
    }
    setGuardandoCuenta(true);
    const res = await updateOwnAccount({
      nombre_completo: nombreCuenta.trim() || undefined,
      telefono: telefonoCuenta.trim(),
      password: passwordCuenta.trim() || undefined,
    });
    setGuardandoCuenta(false);
    if (res.error) {
      toast.error(res.error);
    } else {
      toast.success("Datos de cuenta y contraseña actualizados.");
      setCuentaModalOpen(false);
      setPasswordCuenta("");
    }
  };

  const handleAbrirArchivo = async (url: string) => {
    try {
      const signed = await obtenerUrlDescargaEvidencia(url);
      window.open(signed, "_blank", "noopener,noreferrer");
    } catch {
      toast.error("No se pudo obtener el enlace de descarga de la evidencia.");
    }
  };

  const handleEliminarEntrega = async (entregaId: string, archivoUrl: string, titulo: string) => {
    if (!confirm(`¿Deseas retirar la entrega "${titulo}" para subir un nuevo archivo?`)) return;
    setEliminandoEntregaId(entregaId);
    const res = await eliminarEntregaTrabajo({ entregaId, archivoUrl });
    setEliminandoEntregaId(null);
    if (res.ok) {
      toast.success("Entrega retirada. Ahora puedes cargar un nuevo archivo.");
      onRefresh?.();
    } else {
      toast.error(res.error || "No se pudo eliminar la entrega.");
    }
  };

  const matriculaActiva = matriculas.find((m) => m.id === matriculaSeleccionadaId) || matriculas[0];

  // Cálculos estadísticos
  const cursosAprobados = matriculas.filter((m) => m.estado === "aprobado").length;
  const cursosEnCurso = matriculas.filter((m) => m.estado === "cursando").length;

  return (
    <div className="space-y-8">
      {/* Resumen Superior del Estudiante */}
      <div className="rounded-xl border border-border/80 bg-card p-6 ">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex size-14 items-center justify-center rounded-xl bg-brand-green/15 text-brand-green border border-brand-green/20 shrink-0">
              <UserIcon className="size-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-bold font-display text-foreground">
                  {profile?.nombre_completo || "Estudiante FUNASF"}
                </h2>
                <Badge
                  variant="outline"
                  className="bg-brand-green/10 text-brand-green-deep border-brand-green/30 text-xs"
                >
                  Activo
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5">
                {profile?.documento
                  ? `Doc: ${profile.documento}`
                  : user?.email || "estudiante@funasf.org"}
                {profile?.usuario ? ` • Usuario: @${profile.usuario}` : ""}
                {" • "}Código ID: {profile?.id?.slice(0, 8).toUpperCase() || "FUN-2026"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="grid grid-cols-2 gap-2.5 sm:flex sm:items-center">
              <div className="rounded-xl bg-muted/50 px-3.5 py-2 text-center border border-border/60">
                <span className="block text-lg font-bold text-foreground tabular-nums">
                  {cursosEnCurso}
                </span>
                <span className="text-xs uppercase font-semibold text-muted-foreground">
                  Cursando
                </span>
              </div>
              <div className="rounded-xl bg-muted/50 px-3.5 py-2 text-center border border-border/60">
                <span className="block text-lg font-bold text-foreground tabular-nums">
                  {cursosAprobados}
                </span>
                <span className="text-xs uppercase font-semibold text-muted-foreground">
                  Aprobados
                </span>
              </div>
            </div>

            {matriculas.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setConstanciaModalOpen(true)}
                  className="text-xs font-semibold border-border text-foreground hover:bg-muted"
                >
                  <FileText className="size-3.5 text-brand-green" />
                  Constancia
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBoletinModalOpen(true)}
                  className="text-xs font-semibold border-brand-green/30 text-brand-green hover:bg-brand-green/10"
                >
                  <Printer className="size-3.5" />
                  Boletín Oficial
                </Button>
              </>
            )}

            <Button
              variant="outline"
              size="sm"
              onClick={abrirModalCuenta}
              className="text-xs text-foreground hover:bg-muted"
              title="Cambiar contraseña o teléfono"
            >
              <KeyRound className="size-3.5 text-warning-deep" />
              Mi Clave
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut()}
              className="text-xs text-muted-foreground hover:text-destructive hover:border-destructive/30"
            >
              <LogOut className="size-3.5" />
              Cerrar sesión
            </Button>
          </div>
        </div>
      </div>

      {matriculas.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-12 text-center">
          <GraduationCap className="size-12 text-muted-foreground/60 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-foreground">
            No tienes asignaturas registradas aún
          </h3>
          <p className="text-xs text-muted-foreground max-w-md mx-auto mt-1">
            Si acabas de legalizar tu matrícula, la secretaría académica estará asignando tus
            módulos en las próximas 24 horas.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Selector de Asignaturas si hay varias */}
          {matriculas.length > 1 && (
            <div className="flex items-center gap-2 overflow-x-auto pb-2">
              {matriculas.map((mat) => {
                const isSelected = mat.id === matriculaActiva?.id;
                return (
                  <button
                    key={mat.id}
                    onClick={() => setMatriculaSeleccionadaId(mat.id)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold whitespace-nowrap transition-colors border ${
                      isSelected
                        ? "bg-brand-green text-white border-brand-green"
                        : "bg-card text-muted-foreground hover:text-foreground border-border/70"
                    }`}
                  >
                    {mat.curso.nombre} ({mat.curso.codigo})
                  </button>
                );
              })}
            </div>
          )}

          {matriculaActiva && (
            <div className="grid gap-6 lg:grid-cols-12">
              {/* Columna Izquierda: Detalle del Curso y Calificaciones */}
              <div className="lg:col-span-8 space-y-6">
                {/* Cabecera del Curso */}
                <div className="rounded-xl border border-border/80 bg-card p-6 ">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-brand-gold-deep">
                        {matriculaActiva.curso.programaNombre}
                      </span>
                      <h3 className="text-xl font-bold font-display text-foreground mt-1">
                        {matriculaActiva.curso.nombre}
                      </h3>
                      <div className="flex flex-wrap items-center gap-4 text-xs text-muted-foreground mt-2">
                        <span className="flex items-center gap-1">
                          <BookOpen className="size-3.5 text-brand-green" />
                          Código: {matriculaActiva.curso.codigo}
                        </span>
                        <span className="flex items-center gap-1">
                          <Calendar className="size-3.5 text-brand-green" />
                          Periodo: {matriculaActiva.curso.periodo}
                        </span>
                        {matriculaActiva.curso.horarioDescripcion && (
                          <span className="flex items-center gap-1">
                            <Clock className="size-3.5 text-brand-green" />
                            {matriculaActiva.curso.horarioDescripcion}
                          </span>
                        )}
                        {matriculaActiva.curso.aula && (
                          <span className="flex items-center gap-1">
                            <MapPin className="size-3.5 text-brand-green" />
                            {matriculaActiva.curso.aula}
                          </span>
                        )}
                        {matriculaActiva.curso.docenteNombre && (
                          <span className="flex items-center gap-1">
                            <UserIcon className="size-3.5 text-brand-green" />
                            Docente: {matriculaActiva.curso.docenteNombre}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="text-left sm:text-right bg-muted/40 sm:bg-transparent p-3 sm:p-0 rounded-xl">
                      <span className="text-xs text-muted-foreground font-medium block">
                        Nota Definitiva
                      </span>
                      <span
                        className={`text-2xl font-bold tabular-nums ${
                          (matriculaActiva.notaDefinitiva ?? 0) >= 3.0
                            ? "text-success dark:text-success"
                            : "text-warning-deep dark:text-warning-deep"
                        }`}
                      >
                        {matriculaActiva.notaDefinitiva != null
                          ? matriculaActiva.notaDefinitiva.toFixed(1)
                          : "Pendiente"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Tabla de Evaluaciones Parciales y Malla Curricular */}
                <div className="rounded-xl border border-border/80 bg-card overflow-hidden ">
                  <div className="border-b border-border/80 px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-foreground">
                        Malla Evaluativa y Calificaciones
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Ponderación de notas oficiales y aportes a la definitiva
                      </p>
                    </div>
                    {matriculaActiva.desglose && matriculaActiva.desglose.length > 0 && (
                      <span className="text-xs font-mono font-semibold text-success bg-success-soft px-2.5 py-1 rounded-md border border-success-border tabular-nums">
                        {matriculaActiva.desglose.reduce((acc, d) => acc + d.porcentaje, 0)}% Malla
                        Configurada
                      </span>
                    )}
                  </div>

                  {!matriculaActiva.desglose || matriculaActiva.desglose.length === 0 ? (
                    <div className="p-8 text-center text-xs text-muted-foreground">
                      Aún no se han registrado notas evaluativas para este módulo.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-xs">Componente / Evaluación</TableHead>
                          <TableHead className="text-xs text-center w-24">Peso (%)</TableHead>
                          <TableHead className="text-xs text-center w-24">Calificación</TableHead>
                          <TableHead className="text-xs text-center w-28">
                            Aporte Definitiva
                          </TableHead>
                          <TableHead className="text-xs">Retroalimentación Docente</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {matriculaActiva.desglose.map((item) => (
                          <TableRow key={item.componenteId}>
                            <TableCell className="text-xs font-medium text-foreground">
                              {item.nombre}
                            </TableCell>
                            <TableCell className="text-xs text-center text-muted-foreground font-mono">
                              {item.porcentaje}%
                            </TableCell>
                            <TableCell className="text-xs text-center font-bold">
                              {item.nota !== null ? (
                                <span
                                  className={`inline-block rounded-md px-2 py-0.5 font-mono ${
                                    item.nota >= (matriculaActiva.curso.notaMinimaAprobacion || 3.0)
                                      ? "bg-success/10 text-success font-semibold"
                                      : "bg-destructive/10 text-destructive font-semibold"
                                  }`}
                                >
                                  {item.nota.toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-muted-foreground text-xs italic">
                                  Pendiente
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-xs text-center font-mono font-medium text-foreground/80">
                              {item.nota !== null ? `+${item.aportePonderado.toFixed(2)} pts` : "—"}
                            </TableCell>
                            <TableCell className="text-xs text-muted-foreground">
                              {item.retroalimentacion || "Sin observaciones adicionales"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>

                {/* Sección de Entregas de Trabajos y Evidencias */}
                <div className="rounded-xl border border-border/80 bg-card p-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-foreground flex items-center gap-2">
                        <FileCheck className="size-4 text-brand-green" />
                        Evidencias y Trabajos Prácticos
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        Sube tus archivos de tareas y consulta el estado de revisión.
                      </p>
                    </div>

                    <SubirEvidenciaDialog
                      matriculaId={matriculaActiva.id}
                      onSuccess={() => onRefresh?.()}
                    />
                  </div>

                  {matriculaActiva.entregas.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-border/80 p-6 text-center text-xs text-muted-foreground">
                      No has subido evidencias o entregas para esta asignatura.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {matriculaActiva.entregas.map((entrega) => (
                        <div
                          key={entrega.id}
                          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border/60 bg-muted/20 p-3.5 text-xs"
                        >
                          <div className="space-y-1">
                            <span className="font-semibold text-foreground block">
                              {entrega.titulo}
                            </span>
                            {entrega.descripcion && (
                              <p className="text-muted-foreground text-xs">{entrega.descripcion}</p>
                            )}
                            {entrega.retroalimentacion && (
                              <p className="text-xs text-success-deep bg-success-soft border border-success-border rounded px-2 py-0.5 w-fit">
                                Retroalimentación: {entrega.retroalimentacion}
                              </p>
                            )}
                            <span className="text-xs text-muted-foreground flex items-center gap-1">
                              <Clock className="size-3" />
                              Entregado el: {new Date(entrega.fechaEntrega).toLocaleDateString()}
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleAbrirArchivo(entrega.archivoUrl)}
                              className="text-xs h-7 px-2 text-brand-green hover:text-brand-green-deep hover:bg-brand-green/10"
                            >
                              <ExternalLink className="size-3" />
                              Ver archivo
                            </Button>
                            <Badge
                              variant="outline"
                              className={`text-xs uppercase font-semibold ${
                                entrega.estado === "calificado"
                                  ? "bg-success/10 text-success border-success/30"
                                  : "bg-warning/10 text-warning-deep border-warning/30"
                              }`}
                            >
                              {entrega.estado}
                            </Badge>
                            {entrega.nota != null && (
                              <span className="font-bold text-foreground tabular-nums">
                                Nota: {entrega.nota.toFixed(1)}
                              </span>
                            )}
                            {entrega.estado === "entregado" && entrega.nota == null && (
                              <Button
                                size="sm"
                                variant="ghost"
                                disabled={eliminandoEntregaId === entrega.id}
                                onClick={() =>
                                  handleEliminarEntrega(
                                    entrega.id,
                                    entrega.archivoUrl,
                                    entrega.titulo,
                                  )
                                }
                                className="h-7 px-2 text-xs text-muted-foreground hover:text-destructive hover:bg-destructive/10"
                                title="Retirar entrega (disponible mientras no haya sido calificada)"
                              >
                                {eliminandoEntregaId === entrega.id ? (
                                  <Loader2 className="size-3.5 animate-spin" />
                                ) : (
                                  <Trash2 className="size-3.5" />
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* Columna Derecha: Observaciones y Asistencia */}
              <div className="lg:col-span-4 space-y-6">
                <div className="rounded-xl border border-border/80 bg-card p-6 space-y-4">
                  <div className="flex items-center gap-2 text-brand-green font-semibold text-sm">
                    <MessageSquare className="size-4" />
                    <span>Observaciones y Novedades</span>
                  </div>

                  {matriculaActiva.observaciones.length === 0 ? (
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      No hay alertas ni novedades reportadas por tu docente o coordinación.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {matriculaActiva.observaciones.map((obs) => (
                        <div
                          key={obs.id}
                          className="rounded-xl border border-border/60 bg-muted/30 p-3.5 space-y-1 text-xs"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-foreground">{obs.titulo}</span>
                            <span className="text-xs text-muted-foreground">
                              {new Date(obs.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-muted-foreground leading-relaxed text-xs">
                            {obs.detalle}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl bg-brand-cream/50 border border-brand-gold/30 p-6 space-y-2">
                  <div className="flex items-center gap-2 text-brand-gold-deep font-semibold text-sm">
                    <Award className="size-4" />
                    <span>Progreso del Módulo</span>
                  </div>
                  <p className="text-xs text-foreground/80 leading-relaxed">
                    Recuerda que para aprobar debes cumplir con un mínimo del 80% de asistencia y
                    una calificación definitiva igual o superior a 3.0.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* DIÁLOGO: BOLETÍN OFICIAL DE CALIFICACIONES */}
      <Dialog open={boletinModalOpen} onOpenChange={setBoletinModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 sm:p-0">
          <div
            className="p-6 sm:p-8 space-y-6 bg-white text-foreground print:p-0"
            id="boletin-oficial-print"
          >
            {/* Membrete Institucional Oficial FUNASF */}
            <div className="border-b-2 border-foreground pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-wider uppercase text-foreground font-display">
                  Fundación Internacional Amigos Sin Fronteras — FUNASF
                </h2>
                <p className="text-xs font-semibold text-foreground">
                  NIT: 901964394-1 &bull; Personería Jurídica Vigente &bull; Institución de
                  Educación y Desarrollo Humano
                </p>
                <p className="text-xs text-muted-foreground">
                  Sede Principal: CR 96 45 119, Cali, Valle del Cauca &bull; Tel: +57 313 577 9384
                </p>
              </div>
              <div className="rounded-xl border border-border-strong p-2 text-center bg-surface shrink-0">
                <span className="block text-xs uppercase font-bold text-muted-foreground">
                  Documento
                </span>
                <span className="block text-xs font-mono font-bold text-success-deep">
                  BOLETÍN OFICIAL
                </span>
              </div>
            </div>

            {/* Datos del Estudiante */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-surface p-4 rounded-xl border border-border text-xs">
              <div>
                <span className="text-xs text-muted-foreground uppercase block font-semibold">
                  Estudiante
                </span>
                <span className="font-bold text-foreground">
                  {profile?.nombre_completo || "Estudiante FUNASF"}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase block font-semibold">
                  Documento / ID
                </span>
                <span className="font-mono font-bold text-foreground">
                  {profile?.documento || profile?.id?.slice(0, 8).toUpperCase() || "N/A"}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase block font-semibold">
                  Fecha de Emisión
                </span>
                <span className="font-semibold text-foreground">
                  {new Date().toLocaleDateString("es-CO")}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase block font-semibold">
                  Sede y Registro
                </span>
                <span className="font-semibold text-foreground">Valle del Cauca / Atlántico</span>
              </div>
            </div>

            {/* Planilla de Asignaturas y Calificaciones */}
            <div className="space-y-2">
              <h3 className="text-xs font-bold uppercase tracking-wider text-foreground">
                Registro de Módulos Académicos Cursados
              </h3>
              <div className="rounded-xl border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface-strong text-foreground">
                      <TableHead className="text-xs font-bold text-foreground">
                        Código & Módulo
                      </TableHead>
                      <TableHead className="text-xs font-bold text-foreground text-center">
                        Periodo
                      </TableHead>
                      <TableHead className="text-xs font-bold text-foreground text-center">
                        Definitiva (0.0 - 5.0)
                      </TableHead>
                      <TableHead className="text-xs font-bold text-foreground text-center">
                        Nivel de Desempeño
                      </TableHead>
                      <TableHead className="text-xs font-bold text-foreground text-center">
                        Estado
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {matriculas.map((mat) => {
                      const def = mat.notaDefinitiva;
                      const desempeno =
                        def === null || def === undefined
                          ? "En Proceso"
                          : def >= 4.6
                            ? "Excelente"
                            : def >= 4.0
                              ? "Alto"
                              : def >= 3.0
                                ? "Básico"
                                : "Bajo";

                      return (
                        <TableRow key={mat.id} className="text-xs">
                          <TableCell>
                            <div className="font-bold text-foreground">{mat.curso.nombre}</div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {mat.curso.codigo} &bull; {mat.curso.programaNombre}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-mono text-foreground">
                            {mat.curso.periodo}
                          </TableCell>
                          <TableCell className="text-center font-mono font-bold text-base text-foreground">
                            {def !== null && def !== undefined ? def.toFixed(1) : "—"}
                          </TableCell>
                          <TableCell className="text-center font-semibold text-foreground">
                            {desempeno}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`text-xs uppercase font-bold ${
                                mat.estado === "aprobado"
                                  ? tonoEstado.success
                                  : mat.estado === "reprobado"
                                    ? tonoEstado.danger
                                    : tonoEstado.warning
                              }`}
                            >
                              {mat.estado}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </div>

            {/* Firmas de Autoridad Académica */}
            <div className="pt-10 grid grid-cols-2 gap-8 text-center text-xs">
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-bold text-foreground">Coordinación Académica</span>
                <span className="text-xs text-muted-foreground">FUNASF Colombia</span>
              </div>
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-bold text-foreground">
                  Secretaría General y Registro
                </span>
                <span className="text-xs text-muted-foreground">NIT 901964394-1</span>
              </div>
            </div>

            {/* Botones de Acción (no imprimibles) */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border print:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBoletinModalOpen(false)}
                className="text-xs"
              >
                Cerrar
              </Button>
              <Button
                size="sm"
                onClick={() => window.print()}
                className="bg-brand-green hover:bg-brand-green-deep text-white text-xs font-semibold"
              >
                <Printer className="size-3.5 mr-1.5" />
                Imprimir / Guardar como PDF
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: CONSTANCIA OFICIAL DE ESTUDIO */}
      <Dialog open={constanciaModalOpen} onOpenChange={setConstanciaModalOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto p-0 sm:p-0">
          <div className="p-6 sm:p-10 space-y-6 bg-white text-foreground print:p-0">
            <div className="border-b-2 border-foreground pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h2 className="text-base sm:text-lg font-black tracking-wider uppercase text-foreground font-display">
                  Fundación Internacional Amigos Sin Fronteras — FUNASF
                </h2>
                <p className="text-xs font-semibold text-foreground">
                  NIT: 901964394-1 &bull; Institución de Educación y Desarrollo Humano
                </p>
              </div>
              <div className="rounded-xl border border-border-strong p-2 text-center bg-surface shrink-0">
                <span className="block text-xs uppercase font-bold text-muted-foreground">
                  Certificación
                </span>
                <span className="block text-xs font-mono font-bold text-success-deep">
                  CONSTANCIA DE ESTUDIO
                </span>
              </div>
            </div>

            <div className="py-4 space-y-4 text-xs sm:text-sm text-foreground leading-relaxed text-justify">
              <p className="font-bold text-center uppercase tracking-wide text-foreground">
                LA SECRETARÍA ACADÉMICA DE LA FUNDACIÓN INTERNACIONAL AMIGOS SIN FRONTERAS (FUNASF)
              </p>
              <p className="font-bold text-center uppercase tracking-widest text-foreground py-1">
                HACE CONSTAR QUE:
              </p>
              <p>
                El(la) estudiante <strong>{profile?.nombre_completo || "Estudiante FUNASF"}</strong>
                , identificado(a) con documento y/o registro estudiantil No.{" "}
                <strong className="font-mono">
                  {profile?.documento || profile?.id?.slice(0, 8).toUpperCase() || "FUN-2026"}
                </strong>
                , se encuentra formalmente registrado(a) en nuestra plataforma académica
                institucional y cursa / ha cursado los siguientes módulos formativos:
              </p>

              <ul className="list-disc pl-6 space-y-1.5 font-medium text-foreground">
                {matriculas.map((mat) => (
                  <li key={mat.id}>
                    <strong>{mat.curso.nombre}</strong> ({mat.curso.programaNombre}) — Código:{" "}
                    <span className="font-mono">{mat.curso.codigo}</span>, Periodo:{" "}
                    <span className="font-mono">{mat.curso.periodo}</span>, Estado:{" "}
                    <span className="uppercase font-bold">{mat.estado}</span>.
                  </li>
                ))}
              </ul>

              <p>
                La presente constancia se expide por solicitud del interesado(a) a los{" "}
                <strong>{new Date().getDate()}</strong> días del mes de{" "}
                <strong>{new Date().toLocaleDateString("es-CO", { month: "long" })}</strong> de{" "}
                <strong>{new Date().getFullYear()}</strong>.
              </p>
            </div>

            <div className="pt-8 grid grid-cols-2 gap-8 text-center text-xs">
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-bold text-foreground">Secretaría Académica</span>
                <span className="text-xs text-muted-foreground">FUNASF — NIT 901964394-1</span>
              </div>
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-bold text-foreground">Código de Verificación</span>
                <span className="text-xs font-mono text-muted-foreground">
                  FUNASF-{profile?.id?.slice(0, 8).toUpperCase() || "2026"}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border print:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setConstanciaModalOpen(false)}
                className="text-xs"
              >
                Cerrar
              </Button>
              <Button
                size="sm"
                onClick={() => window.print()}
                className="bg-brand-green hover:bg-brand-green-deep text-white text-xs font-semibold"
              >
                <Printer className="size-3.5 mr-1.5" />
                Imprimir Constancia
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* DIÁLOGO: MI CUENTA Y CAMBIO DE CONTRASEÑA */}
      <Dialog open={cuentaModalOpen} onOpenChange={setCuentaModalOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleGuardarCuenta} className="space-y-4">
            <DialogHeader>
              <DialogTitle className="text-base font-bold font-display text-foreground flex items-center gap-2">
                <KeyRound className="size-4 text-brand-green" />
                Mi Perfil y Contraseña
              </DialogTitle>
              <DialogDescription className="text-xs text-muted-foreground">
                Actualiza tu número de contacto o personaliza tu contraseña de acceso al Portal
                Estudiantil.
              </DialogDescription>
            </DialogHeader>

            <div className="rounded-xl bg-muted/50 border border-border/70 p-3 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Documento / Usuario:</span>
                <span className="font-mono font-semibold text-foreground">
                  {profile?.documento || profile?.usuario || user?.email}
                </span>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Nombre Completo</Label>
              <Input
                value={nombreCuenta}
                onChange={(e) => setNombreCuenta(e.target.value)}
                required
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold">Teléfono / WhatsApp</Label>
              <Input
                value={telefonoCuenta}
                onChange={(e) => setTelefonoCuenta(e.target.value)}
                placeholder="Ej. 300 000 0000"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-border/60">
              <Label className="text-xs font-semibold">Nueva Contraseña (Opcional)</Label>
              <Input
                type="password"
                value={passwordCuenta}
                onChange={(e) => setPasswordCuenta(e.target.value)}
                placeholder="Dejar en blanco para mantener la actual"
                className="text-xs h-9 font-mono"
              />
              <p className="text-xs text-muted-foreground">
                Mínimo 6 caracteres. Si la cambias, úsala la próxima vez que ingreses.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCuentaModalOpen(false)}
                className="text-xs"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={guardandoCuenta}
                className="bg-brand-green hover:bg-brand-green-deep text-white text-xs font-semibold"
              >
                {guardandoCuenta ? (
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                ) : (
                  <Save className="size-3.5 mr-1.5" />
                )}
                Guardar Cambios
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function SubirEvidenciaDialog({
  matriculaId,
  onSuccess,
}: {
  matriculaId: string;
  onSuccess?: () => void;
}) {
  const [open, setOpen] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [descripcion, setDescripcion] = useState("");
  const [archivo, setArchivo] = useState<File | null>(null);
  const [subiendo, setSubiendo] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!archivo) {
      setErrorMsg("Debes seleccionar un archivo para adjuntar.");
      return;
    }

    setSubiendo(true);
    setErrorMsg(null);

    const res = await subirEntregaTrabajo({
      matriculaId,
      titulo,
      descripcion: descripcion || undefined,
      archivo,
    });

    setSubiendo(false);
    if (res.ok) {
      setOpen(false);
      setTitulo("");
      setDescripcion("");
      setArchivo(null);
      onSuccess?.();
    } else {
      setErrorMsg(res.error || "No se pudo subir la evidencia.");
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" className="bg-brand-green hover:bg-brand-green-deep text-white text-xs">
          <UploadCloud className="size-3.5 mr-1.5" />
          Subir Evidencia
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-base font-bold font-display text-foreground flex items-center gap-2">
            <FileUp className="size-4 text-brand-green" />
            Cargar Trabajo o Evidencia
          </DialogTitle>
          <DialogDescription className="text-xs text-muted-foreground">
            Adjunta tu archivo en formato PDF, Word o imagen (máximo 15MB).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {errorMsg && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 p-2.5 text-xs text-destructive">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="evi-titulo" className="text-xs font-semibold">
              Título de la tarea o práctica *
            </Label>
            <Input
              id="evi-titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Taller Práctico de Signos Vitales"
              required
              className="h-9 text-xs"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="evi-desc" className="text-xs font-semibold">
              Descripción o comentarios (opcional)
            </Label>
            <Textarea
              id="evi-desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Anotaciones para el docente..."
              rows={2}
              className="text-xs resize-none"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="evi-file" className="text-xs font-semibold">
              Archivo adjunto *
            </Label>
            <Input
              id="evi-file"
              type="file"
              onChange={(e) => setArchivo(e.target.files?.[0] || null)}
              required
              className="h-9 text-xs"
            />
          </div>

          <Button
            type="submit"
            disabled={subiendo}
            className="w-full bg-brand-green hover:bg-brand-green-deep text-white font-semibold h-10 text-xs "
          >
            {subiendo ? (
              <>
                <Loader2 className="size-3.5 animate-spin mr-1.5" />
                Subiendo archivo...
              </>
            ) : (
              "Confirmar entrega de evidencia"
            )}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
