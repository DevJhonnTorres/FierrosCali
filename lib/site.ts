/**
 * Datos del negocio pendientes de llenar.
 * Mientras un valor sea null la interfaz muestra un marcador entre corchetes,
 * para que nunca se publique un dato inventado.
 */
export const site = {
  nombre: "Fierros Cali",
  nit: null as string | null,
  direccion: null as string | null,
  ciudad: "Cali",
  telefono: null as string | null,
  whatsapp: null as string | null,
  horario: "Lunes a sábado, 9:00 a 18:00",
  cobertura: ["Cali", "Palmira", "Jamundí", "Yumbo"],
  stats: [
    { valor: null as string | null, etiqueta: "Permisos acompañados desde [AÑO]" },
    { valor: null as string | null, etiqueta: "Modelos con serial marcado en bodega" },
    { valor: null as string | null, etiqueta: "Municipios del Valle con entrega" },
  ],
};

/** Marcador visible para cualquier dato que el negocio todavía no entregó. */
export function pendiente(valor: string | null | undefined, etiqueta: string) {
  return valor ?? `[${etiqueta}]`;
}

export function precio(valor: number | null | undefined, etiqueta = "PRECIO") {
  if (valor == null) return `$ [${etiqueta}]`;
  return "$ " + valor.toLocaleString("es-CO");
}
