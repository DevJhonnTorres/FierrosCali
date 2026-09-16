import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE = "fc_admin";
const DURACION_MS = 8 * 60 * 60 * 1000;

/**
 * El panel se habilita únicamente con ADMIN_PASSWORD en el entorno.
 * Sin esa variable queda cerrado: nunca se abre "porque no hay clave puesta".
 */
export function adminHabilitado() {
  return (process.env.ADMIN_PASSWORD ?? "").length > 0;
}

function clave() {
  const secreto = process.env.ADMIN_PASSWORD;
  if (!secreto) throw new Error("ADMIN_PASSWORD no está configurada");
  // La firma se deriva de la contraseña: cambiarla invalida las sesiones abiertas.
  return createHmac("sha256", secreto).update("fierros-cali/sesion").digest();
}

function firmar(expira: number) {
  return createHmac("sha256", clave()).update(String(expira)).digest("hex");
}

function igualesSinFiltrarTiempo(a: string, b: string) {
  const ba = Buffer.from(a);
  const bb = Buffer.from(b);
  if (ba.length !== bb.length) return false;
  return timingSafeEqual(ba, bb);
}

export function claveCorrecta(intento: string) {
  const real = process.env.ADMIN_PASSWORD;
  if (!real) return false;
  return igualesSinFiltrarTiempo(intento, real);
}

export async function abrirSesion() {
  const expira = Date.now() + DURACION_MS;
  const galletas = await cookies();
  galletas.set(COOKIE, `${expira}.${firmar(expira)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    expires: new Date(expira),
  });
}

export async function cerrarSesion() {
  (await cookies()).delete(COOKIE);
}

export async function haySesion() {
  if (!adminHabilitado()) return false;
  const bruto = (await cookies()).get(COOKIE)?.value;
  if (!bruto) return false;
  const [expiraTexto, firma] = bruto.split(".");
  const expira = Number(expiraTexto);
  if (!Number.isFinite(expira) || expira < Date.now() || !firma) return false;
  try {
    return igualesSinFiltrarTiempo(firma, firmar(expira));
  } catch {
    return false;
  }
}

/**
 * Corta la ejecución si quien llama no tiene sesión.
 * Se invoca dentro de cada Server Action y de cada ruta del panel, porque una
 * acción es alcanzable por POST directo aunque la interfaz no la muestre.
 */
export async function exigirAdmin() {
  if (!(await haySesion())) throw new Error("No autorizado");
}
