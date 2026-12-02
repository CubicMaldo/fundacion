import { useState } from "react";
import { CheckCircle2, FileText, Loader2, MessageCircle, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { whatsappLink } from "@/data/funasf";
import { useAuth, LOGIN_EMAIL_DOMAIN } from "@/lib/auth-context";
import { enviarMensajeContacto } from "@/services/api";

export type TipoTramite =
  | "Constancia de Estudio"
  | "Renovación de Beca"
  | "Certificado de Notas"
  | "Peticiones y Consultas";

interface TramitesEstudianteDialogProps {
  tipoInicial?: TipoTramite;
  trigger?: React.ReactNode;
}

export function TramitesEstudianteDialog({
  tipoInicial = "Constancia de Estudio",
  trigger,
}: TramitesEstudianteDialogProps) {
  const { user, profile } = useAuth();
  const [open, setOpen] = useState(false);
  const [tipo, setTipo] = useState<TipoTramite>(tipoInicial);
  const [nombre, setNombre] = useState(profile?.nombre_completo || "");
  const [correo, setCorreo] = useState("");
  const [telefono, setTelefono] = useState(profile?.telefono || "");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleOpenChange = (next: boolean) => {
    if (next) {
      if (!nombre) setNombre(profile?.nombre_completo || "");
      if (!telefono) setTelefono(profile?.telefono || "");
      const rawEmail = profile?.email || user?.email || "";
      if (!correo && !rawEmail.endsWith(`@${LOGIN_EMAIL_DOMAIN}`)) setCorreo(rawEmail);
    }
    setOpen(next);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnviando(true);
    setErrorMsg(null);

    const docInfo = profile?.documento ? `\nDocumento: ${profile.documento}` : "";
    const res = await enviarMensajeContacto({
      nombre: nombre || "Estudiante FUNASF",
      correo,
      telefono: telefono || undefined,
      asunto: `[Trámite Estudiantil] ${tipo}`,
      mensaje: `Solicitud de trámite: ${tipo}\nEstudiante: ${nombre}${docInfo}\nDetalle:\n${mensaje}`,
    });

    setEnviando(false);
    if (res.ok) {
      setEnviado(true);
    } else {
      setErrorMsg(
        res.error || "No se pudo radicar la solicitud. Intenta por WhatsApp o nuevamente.",
      );
    }
  };

  const handleReset = () => {
    setEnviado(false);
    setMensaje("");
    setOpen(false);
  };

  const waMensaje = encodeURIComponent(
    `Hola FUNASF, soy el estudiante ${nombre || ""}${profile?.documento ? ` (Doc: ${profile.documento})` : ""}. Deseo radicar la solicitud de: "${tipo}".`,
  );
  const waUrl = `${whatsappLink}?text=${waMensaje}`;

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <FileText className="size-4 mr-2" />
            Radicar {tipo}
          </Button>
        )}
      </DialogTrigger>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Ventanilla de trámites y solicitudes</DialogTitle>
          <DialogDescription>
            Radica tu requerimiento académico directamente ante la secretaría y coordinación de
            FUNASF.
          </DialogDescription>
        </DialogHeader>

        {enviado ? (
          <div role="status" className="space-y-4 py-2">
            <div className="space-y-1">
              <h4 className="text-success-deep flex items-center gap-2 font-sans text-base font-semibold">
                <CheckCircle2 aria-hidden="true" strokeWidth={1.5} className="size-5" />
                Solicitud radicada
              </h4>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Hemos recibido tu solicitud de <strong>{tipo}</strong>. Tu número de radicación
                interno se enviará a tu correo electrónico en un plazo máximo de 24 a 48 horas
                hábiles.
              </p>
            </div>
            <div className="flex flex-wrap gap-2 pt-2">
              <Button asChild size="sm" className="">
                <a href={waUrl} target="_blank" rel="noreferrer">
                  <MessageCircle className="size-4 mr-1.5" />
                  Notificar por WhatsApp
                </a>
              </Button>
              <Button variant="outline" size="sm" onClick={handleReset}>
                Cerrar
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-3.5 mt-2">
            {errorMsg && (
              <div className="rounded-md bg-destructive/10 border border-destructive/20 p-2.5 text-sm text-destructive">
                {errorMsg}
              </div>
            )}

            <div className="space-y-1">
              <Label htmlFor="tramite-tipo" className="text-sm font-semibold">
                Tipo de solicitud *
              </Label>
              <select
                id="tramite-tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoTramite)}
                className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              >
                <option value="Constancia de Estudio">Constancia de estudio</option>
                <option value="Renovación de Beca">Renovación o postulación de beca</option>
                <option value="Certificado de Notas">Certificado oficial de calificaciones</option>
                <option value="Peticiones y Consultas">Petición, queja o consulta académica</option>
              </select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="tramite-nombre" className="text-sm font-semibold">
                Nombre del estudiante *
              </Label>
              <Input
                id="tramite-nombre"
                value={nombre}
                onChange={(e) => setNombre(e.target.value)}
                placeholder="Nombre completo"
                required
                className="h-9 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-1">
                <Label htmlFor="tramite-correo" className="text-sm font-semibold">
                  Correo electrónico *
                </Label>
                <Input
                  id="tramite-correo"
                  type="email"
                  value={correo}
                  onChange={(e) => setCorreo(e.target.value)}
                  placeholder="correo@ejemplo.com"
                  required
                  className="h-9 text-sm"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="tramite-tel" className="text-sm font-semibold">
                  Teléfono / WhatsApp *
                </Label>
                <Input
                  id="tramite-tel"
                  type="tel"
                  value={telefono}
                  onChange={(e) => setTelefono(e.target.value)}
                  placeholder="313..."
                  required
                  className="h-9 text-sm"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="tramite-mensaje" className="text-sm font-semibold">
                Detalle del requerimiento o programa cursado *
              </Label>
              <Textarea
                id="tramite-mensaje"
                value={mensaje}
                onChange={(e) => setMensaje(e.target.value)}
                placeholder="Describe tu solicitud, semestre o jornada actual..."
                rows={3}
                required
                className="text-sm resize-none"
              />
            </div>

            <div className="pt-2">
              <Button
                type="submit"
                disabled={enviando}
                className="w-full font-semibold h-10 text-sm"
              >
                {enviando ? (
                  <>
                    <Loader2 className="size-3.5 animate-spin mr-2" />
                    Radicando solicitud...
                  </>
                ) : (
                  <>
                    <Send className="size-3.5 mr-2" />
                    Radicar solicitud
                  </>
                )}
              </Button>
            </div>
          </form>
        )}
      </DialogContent>
    </Dialog>
  );
}
