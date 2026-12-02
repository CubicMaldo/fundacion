import { useState } from "react";
import {
  BookOpen,
  Calendar,
  Clock,
  ExternalLink,
  FileText,
  KeyRound,
  Loader2,
  MapPin,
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

const ESTADO_ENTREGA = {
  entregado: "Entregado",
  revisado: "Revisado",
  calificado: "Calificado",
} as const;

interface ExpedienteEstudianteProps {
  matriculas: MatriculaEstudiante[];
  onRefresh?: () => void;
}

export function ExpedienteEstudiante({ matriculas, onRefresh }: ExpedienteEstudianteProps) {
  const { user, profile, updateOwnAccount } = useAuth();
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
      <div className="border-brand-green-deep flex flex-col gap-6 border-y py-6 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-brand-green-deep text-2xl">
              {profile?.nombre_completo || "Estudiante FUNASF"}
            </h2>
            <Badge variant="success">Activo</Badge>
          </div>
          <p className="text-muted-foreground mt-1 text-sm">
            {profile?.documento
              ? `Documento ${profile.documento}`
              : user?.email || "estudiante@funasf.org"}
            {profile?.usuario ? ` · Usuario @${profile.usuario}` : ""}
            {" · "}Código {profile?.id?.slice(0, 8).toUpperCase() || "FUN-2026"}
          </p>
          <dl className="mt-3 flex gap-6 text-sm">
            <div className="flex items-baseline gap-1.5">
              <dt className="text-muted-foreground">Cursando</dt>
              <dd className="font-semibold tabular-nums">{cursosEnCurso}</dd>
            </div>
            <div className="flex items-baseline gap-1.5">
              <dt className="text-muted-foreground">Aprobados</dt>
              <dd className="font-semibold tabular-nums">{cursosAprobados}</dd>
            </div>
          </dl>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {matriculas.length > 0 && (
            <>
              <Button variant="outline" size="sm" onClick={() => setConstanciaModalOpen(true)}>
                <FileText aria-hidden="true" strokeWidth={1.5} />
                Constancia
              </Button>
              <Button variant="outline" size="sm" onClick={() => setBoletinModalOpen(true)}>
                <Printer aria-hidden="true" strokeWidth={1.5} />
                Boletín oficial
              </Button>
            </>
          )}
          <Button
            variant="outline"
            size="sm"
            onClick={abrirModalCuenta}
            title="Cambiar contraseña o teléfono"
          >
            <KeyRound aria-hidden="true" strokeWidth={1.5} />
            Mi cuenta
          </Button>
        </div>
      </div>

      {matriculas.length === 0 ? (
        <div className="border-border border-b pb-10">
          <h3 className="text-brand-green-deep text-xl">Aún no tienes asignaturas registradas</h3>
          <p className="text-muted-foreground mt-2 max-w-xl">
            Si acabas de legalizar tu matrícula, la secretaría académica estará asignando tus
            módulos en las próximas 24 horas.
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Selector de Asignaturas si hay varias */}
          {matriculas.length > 1 && (
            <div
              role="tablist"
              aria-label="Asignaturas"
              className="flex gap-6 overflow-x-auto shadow-[inset_0_-1px_0_var(--color-border)] [scrollbar-width:none]"
            >
              {matriculas.map((mat) => {
                const isSelected = mat.id === matriculaActiva?.id;
                return (
                  <button
                    key={mat.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setMatriculaSeleccionadaId(mat.id)}
                    className={`shrink-0 border-b-2 py-3 text-sm font-medium whitespace-nowrap transition-colors ${
                      isSelected
                        ? "border-brand-green-deep text-brand-green-deep"
                        : "text-muted-foreground hover:text-foreground border-transparent"
                    }`}
                  >
                    {mat.curso.nombre} ({mat.curso.codigo})
                  </button>
                );
              })}
            </div>
          )}

          {matriculaActiva && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Columna Izquierda: Detalle del Curso y Calificaciones */}
              <div className="min-w-0 space-y-6 lg:col-span-8">
                {/* Cabecera del Curso */}
                <div className="card-institucional">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-brand-green-deep text-2xl">
                        {matriculaActiva.curso.nombre}
                      </h3>
                      <p className="text-muted-foreground mt-1">
                        {matriculaActiva.curso.programaNombre}
                      </p>
                      <div className="text-muted-foreground mt-3 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                        <span className="flex items-center gap-1.5">
                          <BookOpen aria-hidden="true" strokeWidth={1.5} className="size-4" />
                          Código {matriculaActiva.curso.codigo}
                        </span>
                        <span className="flex items-center gap-1.5">
                          <Calendar aria-hidden="true" strokeWidth={1.5} className="size-4" />
                          Periodo {matriculaActiva.curso.periodo}
                        </span>
                        {matriculaActiva.curso.horarioDescripcion && (
                          <span className="flex items-center gap-1.5">
                            <Clock aria-hidden="true" strokeWidth={1.5} className="size-4" />
                            {matriculaActiva.curso.horarioDescripcion}
                          </span>
                        )}
                        {matriculaActiva.curso.aula && (
                          <span className="flex items-center gap-1.5">
                            <MapPin aria-hidden="true" strokeWidth={1.5} className="size-4" />
                            {matriculaActiva.curso.aula}
                          </span>
                        )}
                        {matriculaActiva.curso.docenteNombre && (
                          <span className="flex items-center gap-1.5">
                            <UserIcon aria-hidden="true" strokeWidth={1.5} className="size-4" />
                            {matriculaActiva.curso.docenteNombre}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="shrink-0 sm:text-right">
                      <span className="text-muted-foreground block text-sm">Nota definitiva</span>
                      <span
                        className={`font-display text-4xl tabular-nums ${
                          (matriculaActiva.notaDefinitiva ?? 0) >= 3.0
                            ? "text-success-deep"
                            : "text-warning-deep"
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
                <div className="border-border bg-card overflow-hidden rounded-xl border">
                  <div className="border-border flex flex-col justify-between gap-2 border-b px-6 py-4 sm:flex-row sm:items-center">
                    <div>
                      <h4 className="font-sans text-base font-semibold">
                        Malla evaluativa y calificaciones
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Ponderación de notas oficiales y aportes a la definitiva
                      </p>
                    </div>
                    {matriculaActiva.desglose && matriculaActiva.desglose.length > 0 && (
                      <span className="text-muted-foreground text-sm tabular-nums">
                        Malla configurada:{" "}
                        {matriculaActiva.desglose.reduce((acc, d) => acc + d.porcentaje, 0)}
                        {" "}%
                      </span>
                    )}
                  </div>

                  {!matriculaActiva.desglose || matriculaActiva.desglose.length === 0 ? (
                    <div className="text-muted-foreground p-8 text-sm">
                      Aún no se han registrado notas evaluativas para este módulo.
                    </div>
                  ) : (
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead className="text-sm">Componente</TableHead>
                          <TableHead className="text-sm text-center w-24">Peso (%)</TableHead>
                          <TableHead className="text-sm text-center w-24">Calificación</TableHead>
                          <TableHead className="text-sm text-center w-28">
                            Aporte a la definitiva
                          </TableHead>
                          <TableHead className="text-sm">Retroalimentación docente</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {matriculaActiva.desglose.map((item) => (
                          <TableRow key={item.componenteId}>
                            <TableCell className="text-sm font-medium text-foreground">
                              {item.nombre}
                            </TableCell>
                            <TableCell className="text-muted-foreground text-center text-sm tabular-nums">
                              {item.porcentaje}%
                            </TableCell>
                            <TableCell className="text-sm text-center font-semibold">
                              {item.nota !== null ? (
                                <span
                                  className={`inline-block rounded-md px-2 py-0.5 tabular-nums ${
                                    item.nota >= (matriculaActiva.curso.notaMinimaAprobacion || 3.0)
                                      ? "bg-success-soft text-success-deep font-semibold"
                                      : "bg-danger-soft text-danger-deep font-semibold"
                                  }`}
                                >
                                  {item.nota.toFixed(1)}
                                </span>
                              ) : (
                                <span className="text-muted-foreground text-sm italic">
                                  Pendiente
                                </span>
                              )}
                            </TableCell>
                            <TableCell className="text-center text-sm tabular-nums">
                              {item.nota !== null ? `+${item.aportePonderado.toFixed(2)} pts` : "—"}
                            </TableCell>
                            <TableCell className="text-sm text-muted-foreground">
                              {item.retroalimentacion || "Sin observaciones adicionales"}
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  )}
                </div>

                <div className="card-institucional space-y-5">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h4 className="font-sans text-base font-semibold">
                        Evidencias y trabajos prácticos
                      </h4>
                      <p className="text-muted-foreground text-sm">
                        Sube tus archivos de tareas y consulta el estado de revisión.
                      </p>
                    </div>
                    <SubirEvidenciaDialog
                      matriculaId={matriculaActiva.id}
                      onSuccess={() => onRefresh?.()}
                    />
                  </div>

                  {matriculaActiva.entregas.length === 0 ? (
                    <p className="text-muted-foreground border-border border-t pt-5 text-sm">
                      Aún no has subido evidencias para esta asignatura.
                    </p>
                  ) : (
                    <ul className="divide-border border-border divide-y border-t">
                      {matriculaActiva.entregas.map((entrega) => (
                        <li
                          key={entrega.id}
                          className="flex flex-col justify-between gap-3 py-4 text-sm sm:flex-row sm:items-center"
                        >
                          <div className="space-y-1">
                            <p className="font-semibold">{entrega.titulo}</p>
                            {entrega.descripcion && (
                              <p className="text-muted-foreground">{entrega.descripcion}</p>
                            )}
                            {entrega.retroalimentacion && (
                              <p className="text-success-deep">
                                Retroalimentación: {entrega.retroalimentacion}
                              </p>
                            )}
                            <p className="text-muted-foreground flex items-center gap-1.5 tabular-nums">
                              <Clock aria-hidden="true" strokeWidth={1.5} className="size-3.5" />
                              Entregado el {new Date(entrega.fechaEntrega).toLocaleDateString()}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-2">
                            <Badge
                              variant={entrega.estado === "calificado" ? "success" : "warning"}
                            >
                              {ESTADO_ENTREGA[entrega.estado]}
                            </Badge>
                            {entrega.nota != null && (
                              <span className="font-semibold tabular-nums">
                                {entrega.nota.toFixed(1)}
                              </span>
                            )}
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => handleAbrirArchivo(entrega.archivoUrl)}
                            >
                              <ExternalLink aria-hidden="true" strokeWidth={1.5} />
                              Ver archivo
                            </Button>
                            {entrega.estado === "entregado" && entrega.nota == null && (
                              <Button
                                size="icon"
                                variant="ghost"
                                disabled={eliminandoEntregaId === entrega.id}
                                onClick={() =>
                                  handleEliminarEntrega(
                                    entrega.id,
                                    entrega.archivoUrl,
                                    entrega.titulo,
                                  )
                                }
                                className="hover:text-destructive"
                                aria-label={`Retirar la entrega ${entrega.titulo}`}
                                title="Retirar entrega (disponible mientras no haya sido calificada)"
                              >
                                {eliminandoEntregaId === entrega.id ? (
                                  <Loader2 className="animate-spin" />
                                ) : (
                                  <Trash2 strokeWidth={1.5} />
                                )}
                              </Button>
                            )}
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <aside className="min-w-0 space-y-8 lg:col-span-4">
                <section>
                  <h4 className="font-sans text-base font-semibold">Observaciones y novedades</h4>
                  {matriculaActiva.observaciones.length === 0 ? (
                    <p className="text-muted-foreground border-border mt-3 border-t pt-3 text-sm">
                      No hay alertas ni novedades reportadas por tu docente o coordinación.
                    </p>
                  ) : (
                    <ul className="divide-border border-border mt-3 divide-y border-t">
                      {matriculaActiva.observaciones.map((obs) => (
                        <li key={obs.id} className="space-y-1 py-3 text-sm">
                          <div className="flex items-baseline justify-between gap-3">
                            <span className="font-semibold">{obs.titulo}</span>
                            <span className="text-muted-foreground shrink-0 text-sm tabular-nums">
                              {new Date(obs.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-muted-foreground">{obs.detalle}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </section>

                <section className="bg-surface rounded-xl p-6">
                  <h4 className="font-sans text-base font-semibold">Para aprobar el módulo</h4>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Necesitas un mínimo del 80{" "}% de asistencia y una calificación definitiva
                    igual o superior a 3.0.
                  </p>
                </section>
              </aside>
            </div>
          )}
        </div>
      )}

      {/* DIÁLOGO: BOLETÍN OFICIAL DE CALIFICACIONES */}
      <Dialog open={boletinModalOpen} onOpenChange={setBoletinModalOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto p-0 sm:p-0">
          <div
            className="p-6 sm:p-8 space-y-6 bg-card text-foreground print:p-0"
            id="boletin-oficial-print"
          >
            {/* Membrete Institucional Oficial FUNASF */}
            <div className="border-b-2 border-foreground pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h2 className="text-base sm:text-lg tracking-wider uppercase text-foreground font-display">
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
                <span className="block text-xs uppercase font-semibold text-muted-foreground">
                  Documento
                </span>
                <span className="block text-xs font-mono font-semibold text-success-deep">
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
                <span className="font-semibold text-foreground">
                  {profile?.nombre_completo || "Estudiante FUNASF"}
                </span>
              </div>
              <div>
                <span className="text-xs text-muted-foreground uppercase block font-semibold">
                  Documento / ID
                </span>
                <span className="font-mono font-semibold text-foreground">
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
              <h3 className="text-xs font-semibold text-foreground">
                Registro de Módulos Académicos Cursados
              </h3>
              <div className="rounded-xl border border-border overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-surface-strong text-foreground">
                      <TableHead className="text-xs font-semibold text-foreground">
                        Código & Módulo
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-foreground text-center">
                        Periodo
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-foreground text-center">
                        Definitiva (0.0 - 5.0)
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-foreground text-center">
                        Nivel de Desempeño
                      </TableHead>
                      <TableHead className="text-xs font-semibold text-foreground text-center">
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
                            <div className="font-semibold text-foreground">{mat.curso.nombre}</div>
                            <div className="text-xs text-muted-foreground font-mono">
                              {mat.curso.codigo} &bull; {mat.curso.programaNombre}
                            </div>
                          </TableCell>
                          <TableCell className="text-center font-mono text-foreground">
                            {mat.curso.periodo}
                          </TableCell>
                          <TableCell className="text-center font-mono font-semibold text-base text-foreground">
                            {def !== null && def !== undefined ? def.toFixed(1) : "—"}
                          </TableCell>
                          <TableCell className="text-center font-semibold text-foreground">
                            {desempeno}
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`text-sm uppercase font-semibold ${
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
            <div className="pt-10 grid grid-cols-2 gap-8 text-center text-sm">
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-semibold text-foreground">Coordinación Académica</span>
                <span className="text-sm text-muted-foreground">FUNASF Colombia</span>
              </div>
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-semibold text-foreground">
                  Secretaría General y Registro
                </span>
                <span className="text-sm text-muted-foreground">NIT 901964394-1</span>
              </div>
            </div>

            {/* Botones de Acción (no imprimibles) */}
            <div className="flex items-center justify-end gap-3 pt-4 border-t border-border print:hidden">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setBoletinModalOpen(false)}
                className="text-sm"
              >
                Cerrar
              </Button>
              <Button size="sm" onClick={() => window.print()} className="text-sm font-semibold">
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
          <div className="p-6 sm:p-10 space-y-6 bg-card text-foreground print:p-0">
            <div className="border-b-2 border-foreground pb-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div>
                <h2 className="text-base sm:text-lg tracking-wider uppercase text-foreground font-display">
                  Fundación Internacional Amigos Sin Fronteras — FUNASF
                </h2>
                <p className="text-xs font-semibold text-foreground">
                  NIT: 901964394-1 &bull; Institución de Educación y Desarrollo Humano
                </p>
              </div>
              <div className="rounded-xl border border-border-strong p-2 text-center bg-surface shrink-0">
                <span className="block text-xs uppercase font-semibold text-muted-foreground">
                  Certificación
                </span>
                <span className="block text-xs font-mono font-semibold text-success-deep">
                  CONSTANCIA DE ESTUDIO
                </span>
              </div>
            </div>

            <div className="py-4 space-y-4 text-xs sm:text-sm text-foreground leading-relaxed text-justify">
              <p className="font-semibold text-center uppercase tracking-wide text-foreground">
                LA SECRETARÍA ACADÉMICA DE LA FUNDACIÓN INTERNACIONAL AMIGOS SIN FRONTERAS (FUNASF)
              </p>
              <p className="font-semibold text-center uppercase tracking-widest text-foreground py-1">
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
                    <span className="uppercase font-semibold">{mat.estado}</span>.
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
                <span className="block font-semibold text-foreground">Secretaría Académica</span>
                <span className="text-xs text-muted-foreground">FUNASF — NIT 901964394-1</span>
              </div>
              <div className="border-t border-muted-foreground pt-2">
                <span className="block font-semibold text-foreground">Código de Verificación</span>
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
              <Button size="sm" onClick={() => window.print()} className="text-xs font-semibold">
                <Printer className="size-3.5 mr-1.5" />
                Imprimir constancia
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
              <DialogTitle>Mi perfil y contraseña</DialogTitle>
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
              <Label className="text-xs font-semibold">Nombre completo</Label>
              <Input
                value={nombreCuenta}
                onChange={(e) => setNombreCuenta(e.target.value)}
                required
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Teléfono / WhatsApp</Label>
              <Input
                value={telefonoCuenta}
                onChange={(e) => setTelefonoCuenta(e.target.value)}
                placeholder="Ej. 300 000 0000"
                className="text-sm h-9"
              />
            </div>

            <div className="space-y-1.5 pt-2 border-t border-border/60">
              <Label className="text-sm font-semibold">Nueva contraseña (opcional)</Label>
              <Input
                type="password"
                value={passwordCuenta}
                onChange={(e) => setPasswordCuenta(e.target.value)}
                placeholder="Dejar en blanco para mantener la actual"
                className="text-sm h-9 font-mono"
              />
              <p className="text-sm text-muted-foreground">
                Mínimo 6 caracteres. Si la cambias, úsala la próxima vez que ingreses.
              </p>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCuentaModalOpen(false)}
                className="text-sm"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={guardandoCuenta}
                className="text-sm font-semibold"
              >
                {guardandoCuenta ? (
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                ) : (
                  <Save className="size-3.5 mr-1.5" />
                )}
                Guardar cambios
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
        <Button size="sm" className="text-sm">
          <UploadCloud className="size-3.5 mr-1.5" />
          Subir evidencia
        </Button>
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Cargar trabajo o evidencia</DialogTitle>
          <DialogDescription>
            Adjunta tu archivo en formato PDF, Word o imagen (máximo 15MB).
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {errorMsg && (
            <div className="rounded-md bg-destructive/10 border border-destructive/20 p-2.5 text-sm text-destructive">
              {errorMsg}
            </div>
          )}

          <div className="space-y-1">
            <Label htmlFor="evi-titulo" className="text-sm font-semibold">
              Título de la tarea o práctica *
            </Label>
            <Input
              id="evi-titulo"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              placeholder="Ej. Taller Práctico de Signos Vitales"
              required
              className="h-9 text-sm"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="evi-desc" className="text-sm font-semibold">
              Descripción o comentarios (opcional)
            </Label>
            <Textarea
              id="evi-desc"
              value={descripcion}
              onChange={(e) => setDescripcion(e.target.value)}
              placeholder="Anotaciones para el docente..."
              rows={2}
              className="text-sm resize-none"
            />
          </div>

          <div className="space-y-1">
            <Label htmlFor="evi-file" className="text-sm font-semibold">
              Archivo adjunto *
            </Label>
            <Input
              id="evi-file"
              type="file"
              onChange={(e) => setArchivo(e.target.files?.[0] || null)}
              required
              className="h-9 text-sm"
            />
          </div>

          <Button type="submit" disabled={subiendo} className="w-full font-semibold h-10 text-sm">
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
