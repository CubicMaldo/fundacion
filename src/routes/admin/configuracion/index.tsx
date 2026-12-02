import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
  Check,
  Globe,
  Instagram,
  Loader2,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Save,
  Shield,
  Sliders,
  Trash2,
} from "lucide-react";
import { AdminLayout } from "@/components/admin/AdminLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { useSiteSettings } from "@/lib/site-settings-context";
import { saveLocalSiteSettingsOverride, getLocalSiteSettingsOverride } from "@/services/api";
import { toast } from "sonner";
import { org, becas, sedes } from "@/data/funasf";

export const Route = createFileRoute("/admin/configuracion/")({
  head: () => ({
    meta: [{ title: "Configuración Institucional | FUNASF Admin" }],
  }),
  component: AdminConfiguracionPage,
});

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}

function readString(r: Record<string, unknown>, key: string): string | undefined {
  const v = r[key];
  return typeof v === "string" ? v : undefined;
}

function readStringArray(r: Record<string, unknown>, key: string): string[] | undefined {
  const v = r[key];
  return Array.isArray(v) && v.every((x): x is string => typeof x === "string") ? v : undefined;
}

interface ConfigForm {
  telefonos: string[];
  correo: string;
  instagram: string;
  instagramUrl: string;
  direccionPrincipal: string;
  ciudadPrincipal: string;
  formularioInscripcion: string;
  horario: string;
  nombre: string;
  sigla: string;
  nit: string;
  eslogan: string;
  esloganSecundario: string;
  porcentajeBeca: string;
  tituloBecas: string;
  introBecas: string;
  aclaracionBecas: string;
  beneficios: string[];
}

const DEFAULT_CONFIG: ConfigForm = {
  telefonos: org.telefonos,
  correo: org.correo,
  instagram: org.instagram,
  instagramUrl: org.instagramUrl,
  direccionPrincipal: org.direccionPrincipal,
  ciudadPrincipal: org.ciudadPrincipal,
  formularioInscripcion: org.formularioInscripcion,
  horario: "Lunes a Viernes 8:00 AM - 5:00 PM",
  nombre: org.nombre,
  sigla: org.sigla,
  nit: org.nit,
  eslogan: org.eslogan,
  esloganSecundario: org.esloganSecundario,
  porcentajeBeca: becas.porcentaje,
  tituloBecas: becas.titulo,
  introBecas: becas.intro,
  aclaracionBecas: becas.aclaracion,
  beneficios: becas.beneficios,
};

const CONFIG_QUERY_KEY = ["admin", "configuracion"];

async function fetchConfiguracion(isConfigured: boolean): Promise<ConfigForm> {
  const local = getLocalSiteSettingsOverride();
  const remote = new Map<string, Record<string, unknown>>();

  if (isConfigured) {
    try {
      const { data, error } = await supabase.from("configuracion").select("*");
      if (!error && data) {
        data.forEach((row) => {
          if (isRecord(row.valor)) remote.set(row.clave, row.valor);
        });
      }
    } catch (err) {
      console.warn("Error cargando configuración:", err);
    }
  }

  const c = local?.contacto;
  const inst = local?.institucional;
  const b = local?.becas;
  const rc = remote.get("contacto") ?? {};
  const ri = remote.get("institucional") ?? {};
  const rb = remote.get("becas") ?? {};

  return {
    telefonos: c?.telefonos || readStringArray(rc, "telefonos") || DEFAULT_CONFIG.telefonos,
    correo: c?.correo || readString(rc, "correo") || DEFAULT_CONFIG.correo,
    instagram: c?.instagram || readString(rc, "instagram") || DEFAULT_CONFIG.instagram,
    instagramUrl: c?.instagramUrl || readString(rc, "instagramUrl") || DEFAULT_CONFIG.instagramUrl,
    direccionPrincipal:
      c?.direccionPrincipal ||
      readString(rc, "direccionPrincipal") ||
      DEFAULT_CONFIG.direccionPrincipal,
    ciudadPrincipal:
      c?.ciudadPrincipal || readString(rc, "ciudadPrincipal") || DEFAULT_CONFIG.ciudadPrincipal,
    formularioInscripcion:
      c?.formularioInscripcion ||
      readString(rc, "formularioInscripcion") ||
      DEFAULT_CONFIG.formularioInscripcion,
    horario: c?.horario || readString(rc, "horario") || DEFAULT_CONFIG.horario,
    nombre: inst?.nombre || readString(ri, "nombre") || DEFAULT_CONFIG.nombre,
    sigla: inst?.sigla || readString(ri, "sigla") || DEFAULT_CONFIG.sigla,
    nit: inst?.nit || readString(ri, "nit") || DEFAULT_CONFIG.nit,
    eslogan: inst?.eslogan || readString(ri, "eslogan") || DEFAULT_CONFIG.eslogan,
    esloganSecundario:
      inst?.esloganSecundario ||
      readString(ri, "esloganSecundario") ||
      DEFAULT_CONFIG.esloganSecundario,
    porcentajeBeca: b?.porcentaje || readString(rb, "porcentaje") || DEFAULT_CONFIG.porcentajeBeca,
    tituloBecas: b?.titulo || readString(rb, "titulo") || DEFAULT_CONFIG.tituloBecas,
    introBecas: b?.intro || readString(rb, "intro") || DEFAULT_CONFIG.introBecas,
    aclaracionBecas:
      b?.aclaracion || readString(rb, "aclaracion") || DEFAULT_CONFIG.aclaracionBecas,
    beneficios: b?.beneficios || readStringArray(rb, "beneficios") || DEFAULT_CONFIG.beneficios,
  };
}

function AdminConfiguracionPage() {
  const { isConfigured } = useAuth();
  const { data, isFetchedAfterMount } = useQuery({
    queryKey: CONFIG_QUERY_KEY,
    queryFn: () => fetchConfiguracion(isConfigured),
  });

  return (
    <ConfiguracionForm
      key={isFetchedAfterMount ? "fetched" : "initial"}
      initial={data ?? DEFAULT_CONFIG}
    />
  );
}

function ConfiguracionForm({ initial }: { initial: ConfigForm }) {
  const { isConfigured, isAdmin } = useAuth();
  const { refreshSettings } = useSiteSettings();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("contacto");
  const [saving, setSaving] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const [telefonos, setTelefonos] = useState(initial.telefonos);
  const [correo, setCorreo] = useState(initial.correo);
  const [instagram, setInstagram] = useState(initial.instagram);
  const [instagramUrl, setInstagramUrl] = useState(initial.instagramUrl);
  const [direccionPrincipal, setDireccionPrincipal] = useState(initial.direccionPrincipal);
  const [ciudadPrincipal, setCiudadPrincipal] = useState(initial.ciudadPrincipal);
  const [formularioInscripcion, setFormularioInscripcion] = useState(initial.formularioInscripcion);
  const [horario, setHorario] = useState(initial.horario);

  const [nombre, setNombre] = useState(initial.nombre);
  const [sigla, setSigla] = useState(initial.sigla);
  const [nit, setNit] = useState(initial.nit);
  const [eslogan, setEslogan] = useState(initial.eslogan);
  const [esloganSecundario, setEsloganSecundario] = useState(initial.esloganSecundario);

  const [porcentajeBeca, setPorcentajeBeca] = useState(initial.porcentajeBeca);
  const [tituloBecas, setTituloBecas] = useState(initial.tituloBecas);
  const [introBecas, setIntroBecas] = useState(initial.introBecas);
  const [aclaracionBecas, setAclaracionBecas] = useState(initial.aclaracionBecas);
  const [beneficios, setBeneficios] = useState(initial.beneficios);

  const handleAddTelefono = () => {
    setTelefonos((prev) => [...prev, ""]);
  };

  const handleRemoveTelefono = (index: number) => {
    setTelefonos((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateTelefono = (index: number, val: string) => {
    const updated = [...telefonos];
    updated[index] = val;
    setTelefonos(updated);
  };

  const handleAddBeneficio = () => {
    setBeneficios((prev) => [...prev, ""]);
  };

  const handleRemoveBeneficio = (index: number) => {
    setBeneficios((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpdateBeneficio = (index: number, val: string) => {
    const updated = [...beneficios];
    updated[index] = val;
    setBeneficios(updated);
  };

  const handleSave = async () => {
    setSaving(true);

    const configContacto = {
      telefonos: telefonos.filter((t) => t.trim().length > 0),
      correo,
      instagram,
      instagramUrl,
      direccionPrincipal,
      ciudadPrincipal,
      formularioInscripcion,
      horario,
    };

    const configInstitucional = {
      nombre,
      sigla,
      nit,
      eslogan,
      esloganSecundario,
    };

    const configBecas = {
      porcentaje: porcentajeBeca,
      titulo: tituloBecas,
      intro: introBecas,
      aclaracion: aclaracionBecas,
      beneficios: beneficios.filter((b) => b.trim().length > 0),
    };

    saveLocalSiteSettingsOverride({
      contacto: configContacto,
      institucional: configInstitucional,
      becas: configBecas,
    });

    if (isConfigured) {
      try {
        await Promise.all([
          supabase.from("configuracion").upsert({ clave: "contacto", valor: configContacto }),
          supabase
            .from("configuracion")
            .upsert({ clave: "institucional", valor: configInstitucional }),
          supabase.from("configuracion").upsert({ clave: "becas", valor: configBecas }),
        ]);
        await refreshSettings();
        toast.success("¡Configuración guardada y sincronizada en toda la web!");
      } catch (err) {
        console.error("Error guardando configuración:", err);
        await refreshSettings();
        toast.success("¡Configuración guardada localmente!");
      }
    } else {
      await refreshSettings();
      toast.success("¡Configuración guardada localmente!");
    }

    void queryClient.invalidateQueries({ queryKey: CONFIG_QUERY_KEY });
    setSaving(false);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <AdminLayout
      title="Configuración institucional"
      subtitle="Actualiza los canales de contacto oficiales, enlaces de redes, sedes y datos institucionales."
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-4">
        <div>
          <h2 className="font-sans text-lg font-semibold text-foreground">
            Configuración centralizada
          </h2>
          <p className="text-sm text-muted-foreground">
            Los cambios se reflejarán en la cabecera, pie de página, sección de contacto y
            recorridos de inscripción.
          </p>
        </div>

        <Button
          onClick={handleSave}
          disabled={saving || !isAdmin}
          className="bg-brand-green hover:bg-brand-green-deep text-primary-foreground min-w-[150px]"
        >
          {saving ? (
            <>
              <Loader2 className="size-4 animate-spin mr-2" /> Guardando...
            </>
          ) : savedSuccess ? (
            <>
              <Check className="size-4 mr-2" /> ¡Cambios guardados!
            </>
          ) : (
            <>
              <Save className="size-4 mr-2" /> Guardar Cambios
            </>
          )}
        </Button>
      </div>

      {!isAdmin && (
        <div role="note" className="text-warning-deep mt-4 text-sm">
          Estás conectado con rol de editor. Solo los administradores pueden modificar la
          configuración institucional.
        </div>
      )}

      <Tabs value={activeTab} onValueChange={setActiveTab} className="mt-6">
        <TabsList className="grid w-full grid-cols-3 max-w-md">
          <TabsTrigger value="contacto">Contacto & canales</TabsTrigger>
          <TabsTrigger value="institucional">Institucional</TabsTrigger>
          <TabsTrigger value="becas">Becas & apoyos</TabsTrigger>
        </TabsList>

        {/* TAB 1: CONTACTO */}
        <TabsContent value="contacto" className="mt-6 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-6">
            <h3 className="font-sans font-semibold text-base text-foreground">
              Líneas de atención y canales digitales
            </h3>

            {/* Teléfonos */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <Label className="font-medium">Líneas telefónicas de atención</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddTelefono}
                  disabled={!isAdmin}
                >
                  <Plus className="size-3.5 mr-1" /> Añadir teléfono
                </Button>
              </div>
              <div className="space-y-2">
                {telefonos.map((tel, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Phone className="size-4 text-brand-green shrink-0 ml-1" />
                    <Input
                      value={tel}
                      onChange={(e) => handleUpdateTelefono(idx, e.target.value)}
                      placeholder="Ej. +57 313 577 9384"
                      disabled={!isAdmin}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveTelefono(idx)}
                      disabled={!isAdmin || telefonos.length <= 1}
                      className="text-muted-foreground hover:text-destructive shrink-0 size-9"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="correo">Correo electrónico oficial</Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="correo"
                    type="email"
                    value={correo}
                    onChange={(e) => setCorreo(e.target.value)}
                    disabled={!isAdmin}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="horario">Horario de atención</Label>
                <Input
                  id="horario"
                  value={horario}
                  onChange={(e) => setHorario(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="instagram">Usuario de Instagram</Label>
                <div className="relative">
                  <Instagram className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="instagram"
                    value={instagram}
                    onChange={(e) => setInstagram(e.target.value)}
                    disabled={!isAdmin}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="instagramUrl">URL de Instagram</Label>
                <Input
                  id="instagramUrl"
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="formInscripcion">
                Enlace al formulario de Google Forms (Inscripción)
              </Label>
              <Input
                id="formInscripcion"
                value={formularioInscripcion}
                onChange={(e) => setFormularioInscripcion(e.target.value)}
                disabled={!isAdmin}
                className="font-mono text-sm"
              />
              <p className="text-sm text-muted-foreground">
                Botón externo de respaldo en la navegación y pie de página.
              </p>
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="direccion">Dirección sede principal (Cali)</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    id="direccion"
                    value={direccionPrincipal}
                    onChange={(e) => setDireccionPrincipal(e.target.value)}
                    disabled={!isAdmin}
                    className="pl-9"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="ciudad">Ciudad principal</Label>
                <Input
                  id="ciudad"
                  value={ciudadPrincipal}
                  onChange={(e) => setCiudadPrincipal(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
            </div>
          </div>
        </TabsContent>

        {/* TAB 2: INSTITUCIONAL */}
        <TabsContent value="institucional" className="mt-6 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-sans font-semibold text-base text-foreground">
              Identidad legal y eslóganes
            </h3>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="nombreInst">Nombre institucional</Label>
                <Input
                  id="nombreInst"
                  value={nombre}
                  onChange={(e) => setNombre(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="siglaInst">Sigla</Label>
                <Input
                  id="siglaInst"
                  value={sigla}
                  onChange={(e) => setSigla(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="nitInst">NIT / Identificación tributaria</Label>
              <Input
                id="nitInst"
                value={nit}
                onChange={(e) => setNit(e.target.value)}
                disabled={!isAdmin}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="esloganInst">Eslógan principal</Label>
              <Input
                id="esloganInst"
                value={eslogan}
                onChange={(e) => setEslogan(e.target.value)}
                disabled={!isAdmin}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="esloganSec">Eslógan secundario</Label>
              <Input
                id="esloganSec"
                value={esloganSecundario}
                onChange={(e) => setEsloganSecundario(e.target.value)}
                disabled={!isAdmin}
              />
            </div>
          </div>
        </TabsContent>

        {/* TAB 3: BECAS */}
        <TabsContent value="becas" className="mt-6 space-y-6">
          <div className="rounded-xl border border-border bg-card p-6 space-y-4">
            <h3 className="font-sans font-semibold text-base text-foreground">
              Parámetros del programa de becas
            </h3>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="pctBeca">Porcentaje de cobertura</Label>
                <Input
                  id="pctBeca"
                  value={porcentajeBeca}
                  onChange={(e) => setPorcentajeBeca(e.target.value)}
                  disabled={!isAdmin}
                  placeholder="Ej. Becas de hasta el 90 %"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tituloBeca">Título de la convocatoria</Label>
                <Input
                  id="tituloBeca"
                  value={tituloBecas}
                  onChange={(e) => setTituloBecas(e.target.value)}
                  disabled={!isAdmin}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="introBeca">Texto introductorio</Label>
              <Textarea
                id="introBeca"
                value={introBecas}
                onChange={(e) => setIntroBecas(e.target.value)}
                disabled={!isAdmin}
                rows={2}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="aclaracionBeca">Aclaración normativa</Label>
              <Input
                id="aclaracionBeca"
                value={aclaracionBecas}
                onChange={(e) => setAclaracionBecas(e.target.value)}
                disabled={!isAdmin}
              />
            </div>

            <div className="space-y-3 pt-3 border-t border-border">
              <div className="flex items-center justify-between">
                <Label className="font-medium">Beneficios clave del programa</Label>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddBeneficio}
                  disabled={!isAdmin}
                >
                  <Plus className="size-3.5 mr-1" /> Añadir beneficio
                </Button>
              </div>

              <div className="space-y-2">
                {beneficios.map((b, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-brand-gold shrink-0 ml-1" />
                    <Input
                      value={b}
                      onChange={(e) => handleUpdateBeneficio(idx, e.target.value)}
                      disabled={!isAdmin}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => handleRemoveBeneficio(idx)}
                      disabled={!isAdmin || beneficios.length <= 1}
                      className="text-muted-foreground hover:text-destructive shrink-0 size-9"
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </AdminLayout>
  );
}
