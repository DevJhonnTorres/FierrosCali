import "server-only";
import type { Pedido } from "./pedidos";
import { formatearPesos, nombrePunto } from "./pedidos";

/**
 * Correo por SMTP. Dos avisos por pedido: confirmación al comprador y
 * notificación al vendedor.
 */

export function smtpConfigurado() {
  const { host, usuario, clave, desde } = ajustes();
  return Boolean(host && usuario && clave && desde);
}

export function correoVendedor() {
  return process.env.FC_VENDEDOR_EMAIL ?? "";
}

function ajustes() {
  return {
    host: process.env.SMTP_HOST ?? "",
    puerto: Number(process.env.SMTP_PORT ?? "587"),
    usuario: process.env.SMTP_USER ?? "",
    clave: process.env.SMTP_PASSWORD ?? "",
    desde: process.env.SMTP_DESDE ?? "",
  };
}

async function transporte() {
  const { host, puerto, usuario, clave } = ajustes();
  const nodemailer = await import("nodemailer");
  return nodemailer.createTransport({
    host,
    port: puerto,
    // 465 es SMTP sobre TLS directo; el resto negocia STARTTLS.
    secure: puerto === 465,
    auth: { user: usuario, pass: clave },
  });
}

async function enviar(para: string, asunto: string, texto: string, html: string) {
  if (!smtpConfigurado()) throw new Error("SMTP sin configurar");
  const { desde } = ajustes();
  const t = await transporte();
  await t.sendMail({ from: desde, to: para, subject: asunto, text: texto, html });
}

const ESTILO = `font-family:-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;color:#1c1a18;line-height:1.55`;

function tabla(filas: [string, string][]) {
  return filas
    .map(
      ([k, v]) =>
        `<tr><td style="padding:7px 14px 7px 0;color:#6f6862;white-space:nowrap">${k}</td><td style="padding:7px 0;font-weight:600">${escapar(v)}</td></tr>`,
    )
    .join("");
}

/** El contenido viene de un formulario, así que nunca se inyecta crudo en el HTML. */
function escapar(v: string) {
  return v
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function marco(titulo: string, cuerpo: string) {
  return `<div style="${ESTILO};max-width:600px;margin:0 auto">
<div style="background:#141312;color:#f2efe9;padding:20px 24px">
  <div style="font-size:18px;font-weight:800;letter-spacing:-0.02em">FIERROS CALI</div>
  <div style="font-size:12px;color:#b9b0a6;margin-top:4px">Venta regulada · Decreto 1417 de 2021</div>
</div>
<div style="border:1px solid #e4e0da;border-top:none;padding:24px">
  <h1 style="margin:0 0 16px;font-size:20px">${titulo}</h1>
  ${cuerpo}
</div>
<div style="padding:16px 24px;color:#8d857d;font-size:12px">
  La entrega es presencial y únicamente al titular del permiso. No hay envío a domicilio.
</div>
</div>`;
}

export async function avisarComprador(p: Pedido) {
  const punto = nombrePunto(p.punto);
  const asunto = `Reserva confirmada ${p.referencia} · ${p.nombreModelo}`;

  const texto = [
    `Tu reserva quedó confirmada.`,
    ``,
    `Referencia: ${p.referencia}`,
    `Modelo: ${p.nombreModelo}`,
    p.serial ? `Serial: ${p.serial}` : ``,
    `Abono pagado: ${formatearPesos(p.abonoCentavos)}`,
    `Retiro en: ${punto}`,
    ``,
    `Llevá el día del retiro:`,
    `- Cédula de ciudadanía original`,
    `- Permiso del DCCA original, vigente y a tu nombre`,
    `- Esta referencia: ${p.referencia}`,
    ``,
    `El saldo se paga en el punto de entrega. El arma se entrega solo a vos,`,
    `en persona, tras validar de nuevo tu documentación. No hay envío a domicilio.`,
  ]
    .filter(Boolean)
    .join("\n");

  const html = marco(
    "Tu reserva quedó confirmada",
    `<table style="border-collapse:collapse;font-size:14px">${tabla([
      ["Referencia", p.referencia],
      ["Modelo", p.nombreModelo],
      ...(p.serial ? ([["Serial", p.serial]] as [string, string][]) : []),
      ["Abono pagado", formatearPesos(p.abonoCentavos)],
      ["Retiro en", punto],
    ])}</table>
<div style="margin-top:20px;padding:16px;background:#faf8f5;border-left:3px solid #e08a2e">
  <div style="font-weight:700;margin-bottom:8px">Llevá esto el día del retiro</div>
  <ul style="margin:0;padding-left:18px;font-size:14px">
    <li>Cédula de ciudadanía original</li>
    <li>Permiso del DCCA original, vigente y a tu nombre</li>
    <li>La referencia ${escapar(p.referencia)}</li>
  </ul>
</div>
<p style="font-size:14px;color:#55504a;margin-top:18px">
  El saldo se paga en el punto de entrega, tras validar de nuevo tu documentación.
</p>`,
  );

  await enviar(p.correo, asunto, texto, html);
}

export async function avisarVendedor(p: Pedido) {
  const para = correoVendedor();
  if (!para) throw new Error("FC_VENDEDOR_EMAIL sin configurar");

  const asunto = `Pedido nuevo ${p.referencia} · ${p.nombreModelo} · ${p.nombre}`;
  const filas: [string, string][] = [
    ["Referencia", p.referencia],
    ["Modelo", p.nombreModelo],
    ["Serial", p.serial || "sin asignar"],
    ["Abono pagado", formatearPesos(p.abonoCentavos)],
    ["Retiro en", nombrePunto(p.punto)],
    ["Comprador", p.nombre],
    ["Cédula", p.cedula],
    ["Permiso", `${p.tipoPermiso} · ${p.permiso}`],
    ["Celular", p.celular],
    ["Correo", p.correo],
    ["Facturación", `${p.direccion}, ${p.ciudad}, ${p.departamento}`],
  ];
  if (p.notas) filas.push(["Notas", p.notas]);

  const texto = filas.map(([k, v]) => `${k}: ${v}`).join("\n");
  const html = marco(
    "Pedido nuevo",
    `<table style="border-collapse:collapse;font-size:14px">${tabla(filas)}</table>
<p style="font-size:14px;color:#55504a;margin-top:18px">
  Verificá el permiso contra el registro del DCCA antes de la entrega.
</p>`,
  );

  await enviar(para, asunto, texto, html);
}
