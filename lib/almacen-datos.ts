import "server-only";
import { commitear, leerArchivo, repoConfigurado, repoDescripcion } from "./repo-github";
import type { Producto } from "./products";

/**
 * El catálogo y las fotos viven en el repositorio.
 *
 * Guardar desde el panel hace un commit; ese commit dispara el redeploy en
 * Vercel y el sitio publicado se actualiza. Los datos quedan versionados y en
 * manos del dueño, a cambio de que publicar tarde lo que tarde el build.
 */

export const RUTA_CATALOGO = "datos/productos.json";
/** Carpeta pública: lo que se escribe acá se sirve como archivo estático. */
export const CARPETA_FOTOS = "public/productos";

export { repoConfigurado, repoDescripcion };

/**
 * Escribir en el checkout local es solo para desarrollo, y hay que pedirlo
 * explícitamente. Así, en producción sin token, el panel avisa y no finge
 * haber guardado en un disco que el próximo despliegue borra.
 */
function enLocal() {
  return process.env.FC_ALMACEN === "local";
}

export function puedeEscribir() {
  return enLocal() || repoConfigurado();
}

/** Lee el catálogo vigente del repositorio, para que el panel no muestre datos viejos. */
export async function leerCatalogoVivo(): Promise<Producto[] | null> {
  if (enLocal()) {
    const { readFile } = await import("node:fs/promises");
    try {
      return JSON.parse(await readFile(RUTA_CATALOGO, "utf8"));
    } catch {
      return null;
    }
  }
  if (!repoConfigurado()) return null;
  try {
    const crudo = await leerArchivo(RUTA_CATALOGO);
    return crudo ? JSON.parse(crudo) : null;
  } catch {
    // Un token vencido o sin permiso no debe tumbar el panel: se cae al
    // catálogo del despliegue y el aviso de arriba explica qué pasa.
    return null;
  }
}

export type EstadoAlmacen = {
  modo: "repo" | "local" | "sin-configurar";
  repo: string;
  tokenDefinido: boolean;
  /** Resultado de una lectura real contra GitHub, para no adivinar. */
  prueba: { ok: true } | { ok: false; detalle: string } | null;
};

/**
 * Comprueba de verdad si el panel puede escribir: no basta con que la variable
 * exista, el token tiene que tener permiso sobre este repositorio.
 */
export async function estadoAlmacen(): Promise<EstadoAlmacen> {
  const repo = repoDescripcion();
  const tokenDefinido = repoConfigurado();

  if (enLocal()) return { modo: "local", repo, tokenDefinido, prueba: null };
  if (!tokenDefinido) return { modo: "sin-configurar", repo, tokenDefinido, prueba: null };

  try {
    await leerArchivo(RUTA_CATALOGO);
    return { modo: "repo", repo, tokenDefinido, prueba: { ok: true } };
  } catch (e) {
    return {
      modo: "repo",
      repo,
      tokenDefinido,
      prueba: { ok: false, detalle: e instanceof Error ? e.message : "Error desconocido" },
    };
  }
}

export type FotoNueva = { nombreArchivo: string; contenidoBase64: string };

/**
 * Publica un cambio completo: catálogo, fotos nuevas y fotos retiradas,
 * todo en un único commit para que se dispare un solo redeploy.
 */
export async function publicarCambio({
  productos,
  mensaje,
  fotosNuevas = [],
  fotosBorradas = [],
}: {
  productos: Producto[];
  mensaje: string;
  fotosNuevas?: FotoNueva[];
  fotosBorradas?: string[];
}): Promise<{ sha: string; url: string } | null> {
  const catalogo = JSON.stringify(productos, null, 2) + "\n";

  // Las rutas guardadas son públicas (/productos/...); en el repo viven en public/.
  const aRutaRepo = (publica: string) => "public" + publica;

  if (enLocal()) {
    const { mkdir, writeFile, rm } = await import("node:fs/promises");
    const { dirname, join } = await import("node:path");
    await mkdir(dirname(RUTA_CATALOGO), { recursive: true });
    await writeFile(RUTA_CATALOGO, catalogo, "utf8");
    for (const foto of fotosNuevas) {
      const destino = join(CARPETA_FOTOS, foto.nombreArchivo);
      await mkdir(dirname(destino), { recursive: true });
      await writeFile(destino, Buffer.from(foto.contenidoBase64, "base64"));
    }
    for (const publica of fotosBorradas) {
      await rm(aRutaRepo(publica), { force: true });
    }
    return null;
  }

  return commitear({
    mensaje,
    escribir: [
      { ruta: RUTA_CATALOGO, contenidoBase64: Buffer.from(catalogo, "utf8").toString("base64") },
      ...fotosNuevas.map((f) => ({
        ruta: `${CARPETA_FOTOS}/${f.nombreArchivo}`,
        contenidoBase64: f.contenidoBase64,
      })),
    ],
    borrar: fotosBorradas.map(aRutaRepo),
  });
}
