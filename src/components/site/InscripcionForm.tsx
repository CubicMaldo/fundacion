import { useState, type FormEvent } from "react";
import { Link } from "@tanstack/react-router";
import { CheckCircle2, ChevronDown, ExternalLink, Loader2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteSettings } from "@/lib/site-settings-context";
import { toWhatsAppHref } from "@/lib/format";
import { programasAcademicos } from "@/data/programas";
import { crearInscripcion } from "@/services/api";

export interface InscripcionFormProps {
  programaNombre?: string | undefined;
  programaId?: string | undefined;
  onSuccess?: (() => void) | undefined;
  onReset?: (() => void) | undefined;
  showHeader?: boolean | undefined;
  className?: string | undefined;
}

const SELECT_CLASS =
  "border-input bg-card text-foreground h-11 w-full appearance-none rounded-md border py-2 pr-9 pl-3 text-sm leading-normal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function InscripcionForm({
  programaNombre,
  programaId,
  onSuccess,
  onReset,
  showHeader = false,
  className = "",
}: InscripcionFormProps) {
  const { settings } = useSiteSettings();
  const { org, contacto } = settings;

  const [programaSeleccionado, setProgramaSeleccionado] = useState(
    programaNombre || programasAcademicos[0]?.nombre || "Auxiliar de Enfermería",
  );
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [documentoTipo, setDocumentoTipo] = useState("CC");
  const [documentoNumero, setDocumentoNumero] = useState("");
  const [telefono, setTelefono] = useState("");
  const [correo, setCorreo] = useState("");
  const [ciudad, setCiudad] = useState("");
  const [modalidadDeseada, setModalidadDeseada] = useState("Virtual");
  const [honeypot, setHoneypot] = useState("");
  const [aceptaHabeasData, setAceptaHabeasData] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [enviadoExito, setEnviadoExito] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const effectivePrograma = programaNombre || programaSeleccionado;

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (honeypot) {
      setEnviadoExito(true);
      return;
    }

    if (!aceptaHabeasData) {
      setErrorMsg(
        "Debes autorizar el tratamiento de datos personales conforme a la Ley 1581 de 2012.",
      );
      return;
    }

    setEnviando(true);
    setErrorMsg(null);

    const res = await crearInscripcion({
      nombreCompleto,
      documentoTipo,
      documentoNumero,
      telefono,
      correo,
      ciudad,
      modalidad: modalidadDeseada,
      aceptaTratamientoDatos: aceptaHabeasData,
      programaNombre: effectivePrograma,
      programaId: programaId || undefined,
      website_empresa: honeypot || undefined,
    });

    setEnviando(false);
    if (res.ok) {
      setEnviadoExito(true);
      onSuccess?.();
    } else {
      setErrorMsg(res.error || "No fue posible registrar la postulación. Intenta nuevamente.");
    }
  };

  const handleResetForm = () => {
    setEnviadoExito(false);
    setNombreCompleto("");
    setDocumentoNumero("");
    setTelefono("");
    setCorreo("");
    setCiudad("");
    setHoneypot("");
    setAceptaHabeasData(false);
    onReset?.();
  };

  const waUrl = toWhatsAppHref(
    contacto.telefonoPrincipal,
    `Hola FUNASF, acabo de diligenciar el formulario de postulación a beca para el programa "${effectivePrograma}". Mi nombre es ${nombreCompleto || ""}. Quisiera validar los requisitos y fechas de inicio.`,
  );

  if (enviadoExito) {
    return (
      <div className="space-y-6 py-8">
        <div className="text-brand-green-deep inline-flex items-center gap-2 text-sm font-semibold">
          <CheckCircle2 aria-hidden="true" strokeWidth={1.5} className="size-5" />
          <span>Registro completado</span>
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-brand-green-deep text-3xl">
            Tu inscripción ha sido registrada
          </h3>
          <p className="text-muted-foreground max-w-lg text-base leading-relaxed">
            Recibimos tus datos para el programa{" "}
            <strong className="text-foreground font-semibold">{effectivePrograma}</strong>. Un
            orientador de la fundación se comunicará contigo por WhatsApp o llamada telefónica.
          </p>
        </div>

        <div className="flex flex-wrap gap-3 pt-2">
          <Button asChild size="lg" variant="gold">
            <a href={waUrl} target="_blank" rel="noreferrer">
              <MessageCircle aria-hidden="true" strokeWidth={1.5} className="size-4" />
              Continuar por WhatsApp
            </a>
          </Button>
          <Button variant="outline" size="lg" onClick={handleResetForm}>
            Registrar otra postulación
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className={`space-y-5 ${className}`}>
      {showHeader ? (
        <div className="mb-2">
          <h2 className="font-display text-brand-green-deep text-2xl">Datos del postulante</h2>
          <p className="text-muted-foreground mt-1 text-sm">
            Los campos marcados con (*) son obligatorios para iniciar tu solicitud de beca.
          </p>
        </div>
      ) : null}

      <div className="hidden" aria-hidden="true">
        <input
          type="text"
          name="website_empresa"
          tabIndex={-1}
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          autoComplete="off"
        />
      </div>

      {errorMsg ? (
        <div
          role="alert"
          className="border-danger-border bg-danger-soft text-danger-deep rounded-md border p-3.5 text-sm"
        >
          {errorMsg}
        </div>
      ) : null}

      {!programaNombre ? (
        <div className="space-y-2">
          <Label htmlFor="form-programa" className="text-sm font-semibold">
            Programa académico de interés <span aria-hidden="true">*</span>
          </Label>
          <div className="relative">
            <select
              id="form-programa"
              value={programaSeleccionado}
              onChange={(e) => setProgramaSeleccionado(e.target.value)}
              className={SELECT_CLASS}
              required
            >
              {programasAcademicos.map((prog) => (
                <option key={prog.slug} value={prog.nombre}>
                  {prog.nombre} ({prog.categoria})
                </option>
              ))}
              <option value="Validación del Bachillerato">
                Validación del Bachillerato (Básica y Media)
              </option>
              <option value="Orientación Vocacional General">
                Aún no sé qué estudiar, deseo orientación
              </option>
            </select>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            />
          </div>
        </div>
      ) : null}

      <div className="space-y-2">
        <Label htmlFor="form-nombre" className="text-sm font-semibold">
          Nombre completo <span aria-hidden="true">*</span>
        </Label>
        <Input
          id="form-nombre"
          value={nombreCompleto}
          onChange={(e) => setNombreCompleto(e.target.value)}
          placeholder="Nombres y apellidos"
          required
          className="bg-card h-11"
        />
      </div>

      <div className="grid grid-cols-3 gap-3">
        <div className="space-y-2">
          <Label htmlFor="form-tipo-doc" className="text-sm font-semibold">
            Tipo doc. <span aria-hidden="true">*</span>
          </Label>
          <div className="relative">
            <select
              id="form-tipo-doc"
              value={documentoTipo}
              onChange={(e) => setDocumentoTipo(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="CC">C.C.</option>
              <option value="TI">T.I.</option>
              <option value="CE">C.E.</option>
              <option value="PPT">PPT</option>
              <option value="PAS">Pasaporte</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            />
          </div>
        </div>

        <div className="col-span-2 space-y-2">
          <Label htmlFor="form-num-doc" className="text-sm font-semibold">
            Número de documento <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="form-num-doc"
            value={documentoNumero}
            onChange={(e) => setDocumentoNumero(e.target.value)}
            placeholder="Número de identidad"
            required
            className="bg-card h-11 tabular-nums"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="form-telefono" className="text-sm font-semibold">
            Teléfono o WhatsApp <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="form-telefono"
            type="tel"
            value={telefono}
            onChange={(e) => setTelefono(e.target.value)}
            placeholder="Ej. 313 577 9384"
            required
            className="bg-card h-11 tabular-nums"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-ciudad" className="text-sm font-semibold">
            Ciudad o municipio <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="form-ciudad"
            value={ciudad}
            onChange={(e) => setCiudad(e.target.value)}
            placeholder="Cali, Soledad, Santo Tomás..."
            required
            className="bg-card h-11"
          />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="form-correo" className="text-sm font-semibold">
            Correo electrónico <span aria-hidden="true">*</span>
          </Label>
          <Input
            id="form-correo"
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            placeholder="nombre@correo.com"
            required
            className="bg-card h-11"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="form-modalidad" className="text-sm font-semibold">
            Modalidad preferida
          </Label>
          <div className="relative">
            <select
              id="form-modalidad"
              value={modalidadDeseada}
              onChange={(e) => setModalidadDeseada(e.target.value)}
              className={SELECT_CLASS}
            >
              <option value="Virtual">Virtual / A distancia</option>
              <option value="Presencial Cali">Presencial (Sede Cali)</option>
              <option value="Presencial Atlántico">Presencial (Sedes Atlántico)</option>
              <option value="Flexible">Horario flexible / Fines de semana</option>
            </select>
            <ChevronDown
              aria-hidden="true"
              strokeWidth={1.5}
              className="text-muted-foreground pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            />
          </div>
        </div>
      </div>

      <div className="flex items-start gap-3 pt-1">
        <Checkbox
          id="habeas-data-inscripcion"
          checked={aceptaHabeasData}
          onCheckedChange={(checked) => setAceptaHabeasData(checked === true)}
          className="mt-0.5"
        />
        <div className="text-muted-foreground text-sm leading-snug">
          <label htmlFor="habeas-data-inscripcion" className="cursor-pointer select-none">
            Autorizo a FUNASF el tratamiento de mis datos personales para fines de admisión y
            orientación conforme a la Ley 1581 de 2012. *
          </label>{" "}
          <Link
            to="/tratamiento-datos"
            target="_blank"
            className="text-brand-green-deep font-semibold underline underline-offset-4"
          >
            Ver política de tratamiento de datos
          </Link>
        </div>
      </div>

      <div className="space-y-3 pt-2">
        <Button
          type="submit"
          disabled={enviando}
          variant="gold"
          size="lg"
          className="h-12 w-full text-base"
        >
          {enviando ? (
            <>
              <Loader2 aria-hidden="true" className="size-4 animate-spin" />
              Registrando postulación...
            </>
          ) : (
            "Enviar solicitud de inscripción y beca"
          )}
        </Button>

        <p className="text-muted-foreground text-center text-sm">
          ¿Prefieres el formulario externo?{" "}
          <a
            href={org.formularioInscripcion}
            target="_blank"
            rel="noreferrer"
            className="text-brand-green-deep font-semibold underline underline-offset-4"
          >
            Abrir en Google Forms <ExternalLink aria-hidden="true" className="inline size-3" />
          </a>
        </p>
      </div>
    </form>
  );
}
