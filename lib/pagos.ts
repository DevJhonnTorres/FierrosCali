import "server-only";
import type Stripe from "stripe";
import type { Producto } from "./products";
import { nuevaReferencia, type DatosPedido, type Pedido, type PuntoId, type TipoPermiso } from "./pedidos";

/**
 * Cobro del abono de reserva con Stripe.
 *
 * Solo se cobra el abono: el arma se entrega en persona y el saldo se paga
 * allí, así que acá nunca se cobra el total.
 */

export function stripeConfigurado() {
  return Boolean(process.env.STRIPE_SECRET_KEY);
}

export function webhookConfigurado() {
  return Boolean(process.env.STRIPE_WEBHOOK_SECRET);
}

async function cliente() {
  const clave = process.env.STRIPE_SECRET_KEY;
  if (!clave) throw new Error("STRIPE_SECRET_KEY sin configurar");
  const { default: Stripe } = await import("stripe");
  return new Stripe(clave);
}

/**
 * El pedido viaja en la metadata de la sesión, así que Stripe queda como
 * registro del pedido. No se guardan datos personales en el repositorio: el
 * historial de git es permanente y esto incluye cédula y teléfono.
 */
function aMetadata(p: Pedido): Record<string, string> {
  return {
    referencia: p.referencia,
    slug: p.slug,
    nombreModelo: p.nombreModelo,
    serial: p.serial,
    nombre: p.nombre,
    cedula: p.cedula,
    correo: p.correo,
    celular: p.celular,
    tipoPermiso: p.tipoPermiso,
    permiso: p.permiso,
    departamento: p.departamento,
    ciudad: p.ciudad,
    direccion: p.direccion,
    punto: p.punto,
    notas: p.notas.slice(0, 480),
  };
}

export function desdeMetadata(m: Record<string, string>, abonoCentavos: number): Pedido | null {
  if (!m.referencia || !m.correo || !m.nombreModelo) return null;
  return {
    referencia: m.referencia,
    slug: m.slug ?? "",
    nombreModelo: m.nombreModelo,
    serial: m.serial ?? "",
    abonoCentavos,
    nombre: m.nombre ?? "",
    cedula: m.cedula ?? "",
    correo: m.correo,
    celular: m.celular ?? "",
    tipoPermiso: (m.tipoPermiso === "porte" ? "porte" : "tenencia") as TipoPermiso,
    permiso: m.permiso ?? "",
    departamento: m.departamento ?? "",
    ciudad: m.ciudad ?? "",
    direccion: m.direccion ?? "",
    punto: (m.punto === "palmira" ? "palmira" : "tienda") as PuntoId,
    notas: m.notas ?? "",
  };
}

export async function crearCheckout({
  producto,
  serial,
  datos,
  abonoCentavos,
  origen,
}: {
  producto: Producto;
  serial: string;
  datos: DatosPedido;
  abonoCentavos: number;
  origen: string;
}): Promise<{ url: string; referencia: string }> {
  const stripe = await cliente();
  const referencia = nuevaReferencia();
  const pedido: Pedido = {
    ...datos,
    referencia,
    slug: producto.slug,
    nombreModelo: producto.nombre,
    serial,
    abonoCentavos,
  };

  const sesion = await stripe.checkout.sessions.create({
    mode: "payment",
    // Referencia legible en el panel de Stripe y en la conciliación.
    client_reference_id: referencia,
    customer_email: datos.correo,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "cop",
          unit_amount: abonoCentavos,
          product_data: {
            name: `Abono de reserva · ${producto.nombre}`,
            description: [
              serial ? `Serial ${serial}` : null,
              "El saldo se paga en el punto de entrega.",
            ]
              .filter(Boolean)
              .join(" · "),
          },
        },
      },
    ],
    metadata: aMetadata(pedido),
    payment_intent_data: { metadata: aMetadata(pedido) },
    success_url: `${origen}/reserva/listo?ref=${encodeURIComponent(referencia)}`,
    cancel_url: `${origen}/producto/${producto.slug}?reserva=cancelada`,
  });

  if (!sesion.url) throw new Error("Stripe no devolvió la URL de pago.");
  return { url: sesion.url, referencia };
}

/**
 * Comprueba la firma del webhook. Sin esto cualquiera podría avisar de un pago
 * que nunca ocurrió y disparar los correos de confirmación.
 */
export async function eventoVerificado(cuerpo: string, firma: string): Promise<Stripe.Event> {
  const secreto = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secreto) throw new Error("STRIPE_WEBHOOK_SECRET sin configurar");
  const stripe = await cliente();
  return stripe.webhooks.constructEventAsync(cuerpo, firma, secreto);
}
