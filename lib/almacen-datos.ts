import "server-only";

/**
 * Almacenamiento del catálogo y de las fotos.
 *
 * En producción usa Vercel Blob, que es lo único persistente en un entorno
 * serverless. En local, si no hay token, cae a una carpeta en disco para
 * poder trabajar sin depender de la nube.
 */

const CLAVE_CATALOGO = "catalogo/productos.json";

export function blobConfigurado() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Carpeta de respaldo para desarrollo local. Nunca se usa en Vercel. */
function rutaLocal() {
  return process.env.FC_DATOS_DIR ?? ".datos";
}

async function leerLocal(): Promise<string | null> {
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  try {
    return await readFile(join(rutaLocal(), "productos.json"), "utf8");
  } catch {
    return null;
  }
}

async function escribirLocal(contenido: string) {
  const { mkdir, writeFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  await mkdir(rutaLocal(), { recursive: true });
  await writeFile(join(rutaLocal(), "productos.json"), contenido, "utf8");
}

/** Devuelve el JSON crudo del catálogo, o null si todavía no se ha guardado nada. */
export async function leerCatalogoCrudo(): Promise<string | null> {
  if (!blobConfigurado()) return leerLocal();

  const { list } = await import("@vercel/blob");
  const { blobs } = await list({ prefix: CLAVE_CATALOGO, limit: 1 });
  const encontrado = blobs.find((b) => b.pathname === CLAVE_CATALOGO);
  if (!encontrado) return null;

  // Sin caché: el panel tiene que ver siempre el último guardado.
  const res = await fetch(encontrado.url, { cache: "no-store" });
  if (!res.ok) throw new Error(`No se pudo leer el catálogo (${res.status})`);
  return res.text();
}

export async function escribirCatalogoCrudo(contenido: string) {
  if (!blobConfigurado()) return escribirLocal(contenido);

  const { put } = await import("@vercel/blob");
  await put(CLAVE_CATALOGO, contenido, {
    access: "public",
    contentType: "application/json",
    addRandomSuffix: false,
    allowOverwrite: true,
    cacheControlMaxAge: 0,
  });
}

/** Borra una foto del almacenamiento. Silencioso si ya no existe. */
export async function borrarFoto(url: string) {
  if (!blobConfigurado()) return;
  const { del } = await import("@vercel/blob");
  try {
    await del(url);
  } catch {
    // Una foto que ya no está no debe impedir guardar el producto.
  }
}
