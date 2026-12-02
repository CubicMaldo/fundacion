import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { whatsappLink } from "@/data/funasf";

export function PlataformasEstudio() {
  const [modalAulaOpen, setModalAulaOpen] = useState(false);

  return (
    <>
      <div className="grid gap-10 md:grid-cols-3 md:gap-8">
        <article className="border-brand-green-deep flex flex-col border-t pt-6">
          <h3 className="text-brand-green-deep text-xl">Aulas virtuales y material</h3>
          <p className="text-muted-foreground mt-2 flex-1">
            Ingresa al espacio de aprendizaje virtual dispuesto con tu institución aliada para
            consultar material de clase, actividades y evaluaciones.
          </p>
          <div className="mt-6">
            <Button onClick={() => setModalAulaOpen(true)}>Ver instructivo de acceso</Button>
            <p className="text-muted-foreground mt-2 text-sm">
              Tu usuario es tu documento de identidad.
            </p>
          </div>
        </article>

        <article className="border-brand-green-deep flex flex-col border-t pt-6">
          <h3 className="text-brand-green-deep text-xl">Módulos y pensum oficial</h3>
          <p className="text-muted-foreground mt-2 flex-1">
            Consulta los módulos formativos, perfiles ocupacionales y ejes temáticos de cada uno de
            los programas técnico laborales en convenio.
          </p>
          <div className="mt-6">
            <Button asChild variant="outline">
              <Link to="/programas">
                Consultar módulos por programa
                <ArrowRight aria-hidden="true" strokeWidth={1.5} />
              </Link>
            </Button>
          </div>
        </article>

        <article className="border-brand-green-deep flex flex-col border-t pt-6">
          <h3 className="text-brand-green-deep text-xl">Clases en vivo y tutorías</h3>
          <p className="text-muted-foreground mt-2 flex-1">
            Accede a las sesiones sincrónicas con tus docentes y a las asesorías vocacionales
            grupales programadas por la fundación.
          </p>
          <div className="mt-6">
            <Button asChild variant="outline">
              <a
                href={`${whatsappLink}?text=${encodeURIComponent("Hola FUNASF, deseo consultar el enlace de mi clase sincrónica de hoy.")}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" strokeWidth={1.5} />
                Pedir enlace de la tutoría
              </a>
            </Button>
          </div>
        </article>
      </div>

      <Dialog open={modalAulaOpen} onOpenChange={setModalAulaOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-brand-green-deep text-xl">
              Acceso a las aulas virtuales
            </DialogTitle>
            <DialogDescription>Instrucciones de ingreso a la plataforma Moodle.</DialogDescription>
          </DialogHeader>

          <dl className="border-border divide-border divide-y border-y text-sm">
            <div className="grid gap-1 py-3">
              <dt className="font-semibold">Usuario</dt>
              <dd className="text-muted-foreground">
                Tu número de documento de identidad, sin puntos ni espacios.
              </dd>
            </div>
            <div className="grid gap-1 py-3">
              <dt className="font-semibold">Contraseña inicial</dt>
              <dd className="text-muted-foreground">
                Asignada durante tu inducción o enviada a tu correo institucional.
              </dd>
            </div>
          </dl>

          <p className="text-sm">
            Si tienes dificultades con tu usuario o con el cambio de clave, escribe al soporte
            técnico por WhatsApp.
          </p>

          <div className="flex flex-wrap gap-2">
            <Button asChild>
              <a
                href={`${whatsappLink}?text=${encodeURIComponent("Hola Soporte FUNASF, requiero soporte de acceso a mi Campus Virtual.")}`}
                target="_blank"
                rel="noreferrer"
              >
                <MessageCircle aria-hidden="true" strokeWidth={1.5} />
                Escribir a soporte técnico
              </a>
            </Button>
            <Button variant="outline" onClick={() => setModalAulaOpen(false)}>
              Cerrar
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
