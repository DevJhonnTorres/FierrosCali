"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { publicarCambio, puedeEscribir, type FotoNueva } from "@/lib/almacen-datos";
import { abrirSesion, cerrarSesion, claveCorrecta, exigirAdmin } from "@/lib/admin-auth";
import { aSlug, getProductosDelRepo, slugLibre, type Producto } from "@/lib/catalogo";

export type EstadoFormulario = { error?: string };

/** Una entrada de la galería: o ya estaba publicada, o viene recién subida. */
type EntradaFoto = { url?: string; nombre?: string; base64?: string };

const EXTENSIONES: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function campo(f: FormData, nombre: string) {
  const v = f.get(nombre);
  return typeof v === "string" ? v.trim() : "";
}

function numeroOpcional(f: FormData, nombre: string): number | null {
  const bruto = campo(f, nombre).replace(/[.\s]/g, "").replace(",", ".");
  if (!bruto) return null;
  const n = Number(bruto);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function porLineas(f: FormData, nombre: string) {
  return campo(f, nombre)
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
}

function refrescar(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/producto/${slug}`);
}

/**
 * Separa la galería enviada en rutas que ya existen y fotos por subir.
 * Conserva el orden, porque la primera es la principal.
 */
function prepararFotos(bruto: string, slug: string) {
  let entradas: EntradaFoto[] = [];
  try {
    const datos = JSON.parse(bruto || "[]");
    if (Array.isArray(datos)) entradas = datos;
  } catch {
    entradas = [];
  }

  const rutas: string[] = [];
  const nuevas: FotoNueva[] = [];
  const marca = Date.now();

  entradas.forEach((entrada, i) => {
    if (typeof entrada?.url === "string" && entrada.url.startsWith("/productos/")) {
      rutas.push(entrada.url);
      return;
    }
    if (typeof entrada?.base64 !== "string" || !entrada.base64) return;
    const coincide = /^data:(image\/[a-z+]+);base64,([\s\S]+)$/.exec(entrada.base64);
    if (!coincide) return;
    const ext = EXTENSIONES[coincide[1]];
    if (!ext) return;
    const nombreArchivo = `${slug}/${marca}-${i + 1}.${ext}`;
    nuevas.push({ nombreArchivo, contenidoBase64: coincide[2] });
    rutas.push(`/productos/${nombreArchivo}`);
  });

  return { rutas, nuevas };
}

export async function ingresar(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  const clave = campo(formData, "clave");
  if (!clave) return { error: "Escribí la contraseña." };
  if (!claveCorrecta(clave)) return { error: "Contraseña incorrecta." };
  await abrirSesion();
  redirect("/admin");
}

export async function salir() {
  await cerrarSesion();
  redirect("/admin/ingresar");
}

export async function guardarProducto(
  _previo: EstadoFormulario,
  formData: FormData,
): Promise<EstadoFormulario> {
  await exigirAdmin();
  if (!puedeEscribir()) {
    return {
      error:
        "No está definida FC_GITHUB_TOKEN. Si ya la agregaste en Vercel, falta volver a desplegar: las variables de entorno solo entran en vigor en un despliegue nuevo.",
    };
  }

  const nombre = campo(formData, "nombre");
  if (!nombre) return { error: "El nombre del modelo es obligatorio." };

  const slugOriginal = campo(formData, "slugOriginal");
  const productos = await getProductosDelRepo();
  const anterior = slugOriginal ? productos.find((p) => p.slug === slugOriginal) : undefined;
  if (slugOriginal && !anterior) return { error: "Ese modelo ya no existe en el inventario." };

  const base = aSlug(campo(formData, "slug") || nombre);
  if (!base) return { error: "El nombre no produce una dirección válida. Usá letras o números." };
  const slug = slugLibre(base, productos, anterior?.slug);

  const { rutas, nuevas } = prepararFotos(campo(formData, "fotos"), slug);
  const tipo = campo(formData, "tipo");
  const estado = campo(formData, "estado");
  const existencias = Number(campo(formData, "existencias") || "0");

  const producto: Producto = {
    slug,
    nombre,
    marca: campo(formData, "marca") || "Sin marca",
    tipo: (["semiautomatica", "revolver", "subfusil"].includes(tipo) ? tipo : "semiautomatica") as Producto["tipo"],
    subtitulo: campo(formData, "subtitulo"),
    descripcion: campo(formData, "descripcion"),
    calibre: campo(formData, "calibre"),
    capacidad: campo(formData, "capacidad"),
    peso: campo(formData, "peso"),
    longitud: campo(formData, "longitud"),
    material: campo(formData, "material"),
    sistema: campo(formData, "sistema"),
    acabado: campo(formData, "acabado"),
    incluye: campo(formData, "incluye"),
    sku: campo(formData, "sku"),
    estado: (["bodega", "pedido", "agotado"].includes(estado) ? estado : "bodega") as Producto["estado"],
    existencias: Number.isFinite(existencias) && existencias >= 0 ? Math.floor(existencias) : 0,
    precio: numeroOpcional(formData, "precio"),
    abono: numeroOpcional(formData, "abono"),
    seriales: porLineas(formData, "seriales"),
    imagenes: rutas,
  };

  const siguiente = anterior
    ? productos.map((p) => (p.slug === anterior.slug ? producto : p))
    : [producto, ...productos];

  const retiradas = (anterior?.imagenes ?? []).filter((url) => !rutas.includes(url));

  let commit: { sha: string; url: string } | null = null;
  try {
    commit = await publicarCambio({
      productos: siguiente,
      mensaje: anterior
        ? `Actualizar ${producto.nombre} desde el panel`
        : `Agregar ${producto.nombre} al inventario`,
      fotosNuevas: nuevas,
      fotosBorradas: retiradas,
    });
  } catch (e) {
    return { error: e instanceof Error ? e.message : "No se pudo guardar en el repositorio." };
  }

  refrescar(slug);
  if (anterior && anterior.slug !== slug) refrescar(anterior.slug);
  const sufijo = commit ? "&commit=" + encodeURIComponent(commit.sha) : "";
  redirect("/admin?guardado=" + encodeURIComponent(producto.nombre) + sufijo);
}

export async function eliminarProducto(formData: FormData) {
  await exigirAdmin();
  const slug = campo(formData, "slug");
  const productos = await getProductosDelRepo();
  const objetivo = productos.find((p) => p.slug === slug);
  if (!objetivo || !puedeEscribir()) redirect("/admin");

  await publicarCambio({
    productos: productos.filter((p) => p.slug !== slug),
    mensaje: `Eliminar ${objetivo.nombre} del inventario`,
    fotosBorradas: objetivo.imagenes,
  });

  refrescar(slug);
  redirect("/admin?eliminado=" + encodeURIComponent(objetivo.nombre));
}
