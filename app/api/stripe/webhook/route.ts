import { NextResponse } from "next/server";
import { avisarComprador, avisarVendedor, correoVendedor, smtpConfigurado } from "@/lib/correo";
import { desdeMetadata, eventoVerificado, webhookConfigurado } from "@/lib/pagos";

/**
 * Stripe avisa acá cuando el abono se pagó de verdad.
 *
 * Los correos se disparan desde este webhook y no desde la página de éxito:
 * el comprador puede cerrar el navegador antes de volver, y la redirección no
 * prueba que el pago se haya completado.
 */
export async function POST(request: Request) {
  if (!webhookConfigurado()) {
    return NextResponse.json({ error: "Webhook sin configurar" }, { status: 503 });
  }

  const firma = request.headers.get("stripe-signature");
  if (!firma) return NextResponse.json({ error: "Falta la firma" }, { status: 400 });

  // El cuerpo se lee crudo: la firma se calcula sobre los bytes exactos.
  const cuerpo = await request.text();

  let evento;
  try {
    evento = await eventoVerificado(cuerpo, firma);
  } catch (e) {
    const detalle = e instanceof Error ? e.message : "firma inválida";
    return NextResponse.json({ error: `Firma rechazada: ${detalle}` }, { status: 400 });
  }

  if (evento.type !== "checkout.session.completed") {
    return NextResponse.json({ recibido: true, ignorado: evento.type });
  }

  const sesion = evento.data.object;
  if (sesion.payment_status !== "paid") {
    return NextResponse.json({ recibido: true, sinPagar: true });
  }

  const pedido = desdeMetadata(
    (sesion.metadata ?? {}) as Record<string, string>,
    sesion.amount_total ?? 0,
  );
  if (!pedido) {
    return NextResponse.json({ error: "La sesión no trae datos del pedido" }, { status: 422 });
  }

  if (!smtpConfigurado() || !correoVendedor()) {
    // El pago ya ocurrió: se acepta el evento y se deja constancia del fallo,
    // porque reintentar no va a arreglar una variable de entorno que falta.
    console.error(
      `Pedido ${pedido.referencia} pagado, pero no se pudo avisar: ` +
        `${smtpConfigurado() ? "" : "SMTP sin configurar. "}` +
        `${correoVendedor() ? "" : "FC_VENDEDOR_EMAIL sin configurar."}`,
    );
    return NextResponse.json({ recibido: true, correosOmitidos: true });
  }

  const fallos: string[] = [];
  for (const [quien, enviar] of [
    ["vendedor", () => avisarVendedor(pedido)],
    ["comprador", () => avisarComprador(pedido)],
  ] as const) {
    try {
      await enviar();
    } catch (e) {
      fallos.push(`${quien}: ${e instanceof Error ? e.message : "error"}`);
    }
  }

  if (fallos.length > 0) {
    // 500 para que Stripe reintente. Un correo repetido es mucho menos grave
    // que un pedido pagado del que nadie se enteró.
    console.error(`Pedido ${pedido.referencia}: ${fallos.join(" | ")}`);
    return NextResponse.json({ error: fallos.join(" | ") }, { status: 500 });
  }

  return NextResponse.json({ recibido: true, referencia: pedido.referencia });
}
