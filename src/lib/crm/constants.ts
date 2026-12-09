// Catálogos del CRM: estados, tipos, modelos y ciudades (compartidos por cliente y servidor).

export const ESTADOS = [
  { id: "nuevo", label: "Nuevo", color: "oklch(88.5% 0.178 169)" },
  { id: "contactado", label: "Contactado", color: "oklch(80% 0.12 235)" },
  { id: "agendado", label: "Cita agendada", color: "oklch(84% 0.13 85)" },
  { id: "vendido", label: "Vendido", color: "oklch(78% 0.17 145)" },
  { id: "perdido", label: "Perdido", color: "oklch(68% 0.12 25)" },
] as const;
export type Estado = (typeof ESTADOS)[number]["id"];
export const estadoInfo = (id: string) => ESTADOS.find((e) => e.id === id) ?? ESTADOS[0];

export const TIPOS = [
  { id: "test_drive", label: "Test drive" },
  { id: "cotizacion", label: "Cotización" },
  { id: "consulta", label: "Consulta" },
] as const;
export const tipoLabel = (id: string) => TIPOS.find((t) => t.id === id)?.label ?? id;

export const MODELOS = [
  { id: "z20", label: "Lynk & Co Z20", short: "Z20", versiones: [{ id: "430-pro", label: "430 Pro" }, { id: "530-pro", label: "530 Pro" }] },
  { id: "08", label: "Lynk & Co 08", short: "08", versiones: [{ id: "160-max", label: "160 Max" }, { id: "230-ultra", label: "230 Ultra" }] },
] as const;
export const modeloLabel = (id?: string | null) => MODELOS.find((m) => m.id === id)?.short ?? "—";
export const versionLabel = (modelo?: string | null, v?: string | null) =>
  (MODELOS.find((m) => m.id === modelo)?.versiones as readonly { id: string; label: string }[] | undefined)?.find((x) => x.id === v)?.label ?? (v || "—");

export const CIUDADES = ["Santa Cruz", "La Paz", "El Alto", "Cochabamba", "Potosí", "Otra ciudad"];

export const CANALES = [
  { id: "web", label: "Sitio web" },
  { id: "correo", label: "Correo" },
  { id: "whatsapp", label: "WhatsApp" },
  { id: "telefono", label: "Teléfono" },
  { id: "showroom", label: "Showroom" },
  { id: "otro", label: "Otro" },
] as const;
export const canalLabel = (id: string) => CANALES.find((c) => c.id === id)?.label ?? id;

export const FORMA_COMPRA: Record<string, string> = {
  contado: "Contado",
  financiamiento: "Financiamiento",
  "credito-bancario": "Crédito bancario",
  leasing: "Leasing",
  "no-se": "Aún no sabe",
};

export const MOTIVOS_PERDIDA = ["Precio", "Compró otra marca", "Sin financiamiento", "No responde", "Solo averiguaba", "Otro"];

export type Lead = {
  id: string;
  codigo: number;
  created_at: string;
  updated_at: string;
  tipo: string;
  estado: Estado;
  nombre: string;
  celular: string | null;
  correo: string | null;
  modelo: string | null;
  version: string | null;
  ciudad: string | null;
  fecha_preferida: string | null;
  hora_preferida: string | null;
  forma_compra: string | null;
  parte_pago: string | null;
  comentarios: string | null;
  consentimiento: boolean;
  origen: Record<string, string>;
  asignado_a: string | null;
  notas: string | null;
  fuente: string;
  canal: string;
  motivo_perdida: string | null;
  ultimo_contacto: string | null;
  creado_por: string | null;
};

export type Perfil = {
  id: string;
  nombre: string;
  correo: string;
  rol: "admin" | "asesor";
  telefono: string | null;
  ciudad: string | null;
  activo: boolean;
  color: string | null;
  firma: string | null;
};

export type Evento = {
  id: string;
  lead_id: string;
  created_at: string;
  autor: string | null;
  tipo: string;
  texto: string | null;
  datos: Record<string, unknown>;
};

export const codigoLead = (n: number) => `L-${String(n).padStart(4, "0")}`;
