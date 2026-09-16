import "server-only";
import { escribirCatalogoCrudo, leerCatalogoCrudo } from "./almacen-datos";
import { productosSemilla, type Estado, type Producto, type Tipo } from "./products";

export type { Estado, Producto, Tipo };
export { TIPOS } from "./products";

const ESTADOS: Estado[] = ["bodega", "pedido", "agotado"];
const TIPOS_VALIDOS: Tipo[] = ["semiautomatica", "revolver", "subfusil"];

function texto(v: unknown, porDefecto = ""): string {
  return typeof v === "string" ? v : porDefecto;
}

function lista(v: unknown): string[] {
  return Array.isArray(v) ? v.filter((x): x is string => typeof x === "string") : [];
}

function numeroONulo(v: unknown): number | null {
  return typeof v === "number" && Number.isFinite(v) ? v : null;
}

/**
 * El catálogo guardado es texto que entró por un formulario, así que cada
 * producto se normaliza al leerlo. Un registro corrupto no debe tumbar la tienda.
 */
function normalizar(bruto: unknown): Producto | null {
  if (!bruto || typeof bruto !== "object") return null;
  const p = bruto as Record<string, unknown>;
  const slug = texto(p.slug).trim();
  const nombre = texto(p.nombre).trim();
  if (!slug || !nombre) return null;

  const tipo = texto(p.tipo) as Tipo;
  const estado = texto(p.estado) as Estado;
  const existencias = Number(p.existencias);

  return {
    slug,
    nombre,
    marca: texto(p.marca).trim() || "Sin marca",
    tipo: TIPOS_VALIDOS.includes(tipo) ? tipo : "semiautomatica",
    subtitulo: texto(p.subtitulo),
    descripcion: texto(p.descripcion),
    calibre: texto(p.calibre),
    capacidad: texto(p.capacidad),
    peso: texto(p.peso),
    longitud: texto(p.longitud),
    material: texto(p.material),
    sistema: texto(p.sistema),
    acabado: texto(p.acabado),
    incluye: texto(p.incluye),
    sku: texto(p.sku),
    estado: ESTADOS.includes(estado) ? estado : "bodega",
    existencias: Number.isFinite(existencias) && existencias >= 0 ? Math.floor(existencias) : 0,
    precio: numeroONulo(p.precio),
    abono: numeroONulo(p.abono),
    seriales: lista(p.seriales),
    imagenes: lista(p.imagenes),
  };
}

/** Catálogo vigente. Cae a la semilla mientras el panel no haya guardado nada. */
export async function getProductos(): Promise<Producto[]> {
  const crudo = await leerCatalogoCrudo();
  if (!crudo) return productosSemilla;
  try {
    const datos = JSON.parse(crudo);
    if (!Array.isArray(datos)) return productosSemilla;
    const limpios = datos.map(normalizar).filter((p): p is Producto => p !== null);
    return limpios.length > 0 ? limpios : [];
  } catch {
    // JSON ilegible: mejor mostrar la semilla que dejar la tienda en blanco.
    return productosSemilla;
  }
}

export async function guardarProductos(productos: Producto[]) {
  await escribirCatalogoCrudo(JSON.stringify(productos, null, 2));
}

export async function getProducto(slug: string) {
  return (await getProductos()).find((p) => p.slug === slug);
}

/** Convierte un nombre en un slug usable en la URL. */
export function aSlug(valor: string) {
  return valor
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Añade un sufijo numérico si el slug ya está tomado por otro producto. */
export function slugLibre(base: string, productos: Producto[], exceptoSlug?: string) {
  const tomados = new Set(productos.filter((p) => p.slug !== exceptoSlug).map((p) => p.slug));
  if (!tomados.has(base)) return base;
  let n = 2;
  while (tomados.has(`${base}-${n}`)) n += 1;
  return `${base}-${n}`;
}

export const calibresDe = (ps: Producto[]) => [...new Set(ps.map((p) => p.calibre))].filter(Boolean);
export const marcasDe = (ps: Producto[]) => [...new Set(ps.map((p) => p.marca))].filter(Boolean);
