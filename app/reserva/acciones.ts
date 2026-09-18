"use server";

import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { getProducto } from "@/lib/catalogo";
import { aCentavos, normalizar, validar, type DatosPedido, type PuntoId, type TipoPermiso } from "@/lib/pedidos";
import { crearCheckout, stripeConfigurado } from "@/lib/pagos";

export type EstadoReserva = { error?: string; campos?: Record<string, string> };

function campo(f: FormData, nombre: string) {
  const v = f.get(nombre);
  return typeof v === "string" ? v.trim() : "";
}

/** Origen real de la petición, para que Stripe vuelva al dominio correcto. */
async function origen() {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const protocolo = h.get("x-forwarded-proto") ?? "https";
  return `${protocolo}://${host}`;
}

export async function iniciarPago(
  _previo: EstadoReserva,
  formData: FormData,
): Promise<EstadoReserva> {
  if (!stripeConfigurado()) {
    return {
      error:
        "El cobro todavía no está habilitado: falta STRIPE_SECRET_KEY. Escribinos y apartamos el serial a mano.",
    };
  }

  const producto = getProducto(campo(formData, "slug"));
  if (!producto) return { error: "Ese modelo ya no está en el catálogo." };
  if (producto.estado !== "bodega") return { error: "Ese modelo no está disponible para reserva." };
  if (producto.abono == null) {
    return { error: "Este modelo todavía no tiene abono definido. Escribinos y lo coordinamos." };
  }

  const datos: DatosPedido = {
    nombre: campo(formData, "nombre"),
    cedula: campo(formData, "cedula"),
    correo: campo(formData, "correo"),
    celular: campo(formData, "celular"),
    tipoPermiso: campo(formData, "tipoPermiso") as TipoPermiso,
    permiso: campo(formData, "permiso"),
    departamento: campo(formData, "departamento"),
    ciudad: campo(formData, "ciudad"),
    direccion: campo(formData, "direccion"),
    punto: campo(formData, "punto") as PuntoId,
    notas: campo(formData, "notas"),
  };

  const campos = validar(datos);
  if (Object.keys(campos).length > 0) {
    return { error: "Revisá los datos marcados.", campos };
  }

  if (formData.get("condiciones") !== "todas") {
    return { error: "Tenés que aceptar las tres condiciones de entrega." };
  }

  const serial = campo(formData, "serial");
  if (serial && !producto.seriales.includes(serial)) {
    return { error: "Ese serial ya no está disponible. Elegí otro." };
  }

  let url: string;
  try {
    const sesion = await crearCheckout({
      producto,
      serial,
      datos: normalizar(datos),
      abonoCentavos: aCentavos(producto.abono),
      origen: await origen(),
    });
    url = sesion.url;
  } catch (e) {
    // El detalle va al registro del servidor: un error de configuración de
    // Stripe no es asunto del comprador, y puede revelar datos de la cuenta.
    console.error("Fallo al crear la sesión de pago:", e);
    return {
      error:
        "No pudimos abrir la pasarela de pago. Volvé a intentar en un momento, o escribinos y apartamos el serial a mano.",
    };
  }

  redirect(url);
}
