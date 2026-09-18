/**
 * Datos de un pedido.
 *
 * La entrega del arma es presencial por norma, así que acá se captura el punto
 * y la fecha de retiro, no un envío a domicilio. La dirección se pide para la
 * factura y el contacto, no para mandarle el arma a nadie.
 */

export const PUNTOS = [
  { id: "tienda", nombre: "Tienda Fierros Cali", detalle: "Retiro el mismo día, en horario de tienda" },
  { id: "palmira", nombre: "Jornada de entrega en Palmira", detalle: "Segundo sábado de cada mes, cupo limitado" },
] as const;

export type PuntoId = (typeof PUNTOS)[number]["id"];
export type TipoPermiso = "tenencia" | "porte";

export type DatosPedido = {
  nombre: string;
  cedula: string;
  correo: string;
  celular: string;
  tipoPermiso: TipoPermiso;
  permiso: string;
  departamento: string;
  ciudad: string;
  direccion: string;
  punto: PuntoId;
  notas: string;
};

export type Pedido = DatosPedido & {
  referencia: string;
  slug: string;
  nombreModelo: string;
  serial: string;
  abonoCentavos: number;
};

const CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Valida en el servidor, no solo en el navegador: el formulario es alcanzable
 * por POST directo y estos datos alimentan un cobro y una entrega regulada.
 */
export function validar(d: Partial<DatosPedido>): Record<string, string> {
  const e: Record<string, string> = {};
  const texto = (v: unknown) => (typeof v === "string" ? v.trim() : "");

  if (texto(d.nombre).length < 5) e.nombre = "Escribí el nombre completo como aparece en la cédula.";
  if (!/^\d{6,12}$/.test(texto(d.cedula).replace(/[.\s]/g, "")))
    e.cedula = "La cédula debe tener entre 6 y 12 dígitos, sin puntos.";
  if (!CORREO.test(texto(d.correo))) e.correo = "Revisá el correo: ahí llega la confirmación.";
  if (texto(d.celular).replace(/\D/g, "").length < 10)
    e.celular = "El celular debe tener 10 dígitos.";
  if (texto(d.permiso).length < 5) e.permiso = "Escribí el número del permiso del DCCA.";
  if (d.tipoPermiso !== "tenencia" && d.tipoPermiso !== "porte")
    e.tipoPermiso = "Elegí el tipo de permiso.";
  if (!texto(d.departamento)) e.departamento = "Falta el departamento.";
  if (!texto(d.ciudad)) e.ciudad = "Falta la ciudad.";
  if (texto(d.direccion).length < 6) e.direccion = "Escribí la dirección de facturación.";
  if (!PUNTOS.some((p) => p.id === d.punto)) e.punto = "Elegí dónde vas a retirar el arma.";

  return e;
}

export function normalizar(d: DatosPedido): DatosPedido {
  const t = (v: string) => v.trim();
  return {
    nombre: t(d.nombre),
    cedula: t(d.cedula).replace(/[.\s]/g, ""),
    correo: t(d.correo).toLowerCase(),
    celular: t(d.celular).replace(/\D/g, ""),
    tipoPermiso: d.tipoPermiso,
    permiso: t(d.permiso),
    departamento: t(d.departamento),
    ciudad: t(d.ciudad),
    direccion: t(d.direccion),
    punto: d.punto,
    notas: t(d.notas).slice(0, 500),
  };
}

export function nombrePunto(id: string) {
  return PUNTOS.find((p) => p.id === id)?.nombre ?? id;
}

/** Referencia corta y legible por teléfono, para nombrar el pedido. */
export function nuevaReferencia() {
  const f = new Date();
  const fecha = [f.getFullYear() % 100, f.getMonth() + 1, f.getDate()]
    .map((n) => String(n).padStart(2, "0"))
    .join("");
  const azar = Math.random().toString(36).slice(2, 6).toUpperCase();
  return `FC-${fecha}-${azar}`;
}

/** Stripe recibe el peso colombiano en centavos: es moneda de dos decimales. */
export function aCentavos(pesos: number) {
  return Math.round(pesos * 100);
}

export function formatearPesos(centavos: number) {
  return "$ " + Math.round(centavos / 100).toLocaleString("es-CO");
}
