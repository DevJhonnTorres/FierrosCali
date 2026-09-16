"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { borrarFoto } from "@/lib/almacen-datos";
import { abrirSesion, cerrarSesion, claveCorrecta, exigirAdmin } from "@/lib/admin-auth";
import { aSlug, getProductos, guardarProductos, slugLibre, type Producto } from "@/lib/catalogo";

export type EstadoFormulario = { error?: string };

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

function imagenesDe(f: FormData) {
  try {
    const datos = JSON.parse(campo(f, "imagenes") || "[]");
    return Array.isArray(datos) ? datos.filter((x): x is string => typeof x === "string") : [];
  } catch {
    return [];
  }
}

/** Refresca las vistas públicas que dependen del catálogo. */
function refrescarSitio(slug?: string) {
  revalidatePath("/");
  revalidatePath("/catalogo");
  revalidatePath("/reserva");
  revalidatePath("/admin");
  if (slug) revalidatePath(`/producto/${slug}`);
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

  const nombre = campo(formData, "nombre");
  if (!nombre) return { error: "El nombre del modelo es obligatorio." };

  const slugOriginal = campo(formData, "slugOriginal");
  const productos = await getProductos();
  const anterior = slugOriginal ? productos.find((p) => p.slug === slugOriginal) : undefined;

  if (slugOriginal && !anterior) return { error: "Ese modelo ya no existe en el inventario." };

  const base = aSlug(campo(formData, "slug") || nombre);
  if (!base) return { error: "El nombre no produce una dirección válida. Usá letras o números." };
  const slug = slugLibre(base, productos, anterior?.slug);

  const imagenes = imagenesDe(formData);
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
    imagenes,
  };

  const siguiente = anterior
    ? productos.map((p) => (p.slug === anterior.slug ? producto : p))
    : [producto, ...productos];

  await guardarProductos(siguiente);

  // Las fotos que el usuario quitó del formulario ya no le sirven a nadie.
  const retiradas = (anterior?.imagenes ?? []).filter((url) => !imagenes.includes(url));
  await Promise.all(retiradas.map(borrarFoto));

  refrescarSitio(slug);
  if (anterior && anterior.slug !== slug) refrescarSitio(anterior.slug);
  redirect("/admin?guardado=" + encodeURIComponent(slug));
}

export async function eliminarProducto(formData: FormData) {
  await exigirAdmin();
  const slug = campo(formData, "slug");
  const productos = await getProductos();
  const objetivo = productos.find((p) => p.slug === slug);
  if (!objetivo) redirect("/admin");

  await guardarProductos(productos.filter((p) => p.slug !== slug));
  await Promise.all(objetivo.imagenes.map(borrarFoto));

  refrescarSitio(slug);
  redirect("/admin?eliminado=" + encodeURIComponent(objetivo.nombre));
}
