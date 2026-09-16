import "server-only";

/**
 * Escribe en el repositorio de GitHub usando la Git Data API.
 *
 * Todo lo que cambia en un guardado (el catálogo y las fotos nuevas o
 * borradas) viaja en UN solo commit. Con la Contents API sería un commit por
 * archivo, y cada commit dispararía su propio redeploy.
 */

const API = "https://api.github.com";

export type ArchivoNuevo = { ruta: string; contenidoBase64: string };

function config() {
  const token = process.env.FC_GITHUB_TOKEN ?? "";
  const repo = process.env.FC_GITHUB_REPO ?? "DevJhonnTorres/FierrosCali";
  const rama = process.env.FC_GITHUB_RAMA ?? "main";
  const [duenio, nombre] = repo.split("/");
  return { token, duenio, nombre, rama, repo };
}

export function repoConfigurado() {
  const { token, duenio, nombre } = config();
  return Boolean(token && duenio && nombre);
}

export function repoDescripcion() {
  const { repo, rama } = config();
  return `${repo}@${rama}`;
}

async function gh<T>(ruta: string, init?: RequestInit): Promise<T> {
  const { token } = config();
  const res = await fetch(API + ruta, {
    ...init,
    cache: "no-store",
    headers: {
      accept: "application/vnd.github+json",
      authorization: `Bearer ${token}`,
      "x-github-api-version": "2022-11-28",
      "content-type": "application/json",
      ...init?.headers,
    },
  });
  if (!res.ok) {
    const cuerpo = await res.text();
    // El token es el fallo más probable, así que se nombra explícitamente.
    if (res.status === 401 || res.status === 403) {
      throw new Error(
        `GitHub rechazó la petición (${res.status}). Revisá que FC_GITHUB_TOKEN sea un token válido con permiso Contents: read and write sobre este repositorio.`,
      );
    }
    throw new Error(`GitHub respondió ${res.status}: ${cuerpo.slice(0, 300)}`);
  }
  return res.json() as Promise<T>;
}

/** Lee un archivo de texto del repositorio. null si todavía no existe. */
export async function leerArchivo(ruta: string): Promise<string | null> {
  const { duenio, nombre, rama } = config();
  try {
    const datos = await gh<{ content?: string; encoding?: string }>(
      `/repos/${duenio}/${nombre}/contents/${encodeURI(ruta)}?ref=${encodeURIComponent(rama)}`,
    );
    if (!datos.content) return null;
    return Buffer.from(datos.content, "base64").toString("utf8");
  } catch (e) {
    if (e instanceof Error && e.message.includes("404")) return null;
    throw e;
  }
}

/**
 * Crea un commit con varios cambios a la vez.
 * `borrar` elimina rutas del árbol; `escribir` las crea o reemplaza.
 */
export async function commitear({
  mensaje,
  escribir = [],
  borrar = [],
}: {
  mensaje: string;
  escribir?: ArchivoNuevo[];
  borrar?: string[];
}): Promise<{ sha: string; url: string }> {
  const { duenio, nombre, rama } = config();
  const base = `/repos/${duenio}/${nombre}`;

  const ref = await gh<{ object: { sha: string } }>(
    `${base}/git/ref/heads/${encodeURIComponent(rama)}`,
  );
  const commitBase = await gh<{ tree: { sha: string } }>(
    `${base}/git/commits/${ref.object.sha}`,
  );

  // Cada archivo se sube como blob y luego se referencia por sha en el árbol.
  const entradas: Record<string, unknown>[] = [];
  for (const archivo of escribir) {
    const blob = await gh<{ sha: string }>(`${base}/git/blobs`, {
      method: "POST",
      body: JSON.stringify({ content: archivo.contenidoBase64, encoding: "base64" }),
    });
    entradas.push({ path: archivo.ruta, mode: "100644", type: "blob", sha: blob.sha });
  }
  for (const ruta of borrar) {
    entradas.push({ path: ruta, mode: "100644", type: "blob", sha: null });
  }
  if (entradas.length === 0) throw new Error("No hay nada que guardar.");

  const arbol = await gh<{ sha: string }>(`${base}/git/trees`, {
    method: "POST",
    body: JSON.stringify({ base_tree: commitBase.tree.sha, tree: entradas }),
  });

  const commit = await gh<{ sha: string; html_url: string }>(`${base}/git/commits`, {
    method: "POST",
    body: JSON.stringify({ message: mensaje, tree: arbol.sha, parents: [ref.object.sha] }),
  });

  await gh(`${base}/git/refs/heads/${encodeURIComponent(rama)}`, {
    method: "PATCH",
    body: JSON.stringify({ sha: commit.sha }),
  });

  return { sha: commit.sha.slice(0, 7), url: commit.html_url };
}
