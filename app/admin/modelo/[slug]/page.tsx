import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { haySesion } from "@/lib/admin-auth";
import { puedeEscribir } from "@/lib/almacen-datos";
import { getProductosDelRepo } from "@/lib/catalogo";
import { FormularioProducto } from "../../FormularioProducto";

export const dynamic = "force-dynamic";

export default async function EditorPage({ params }: { params: Promise<{ slug: string }> }) {
  if (!(await haySesion())) redirect("/admin/ingresar");

  const { slug } = await params;
  const esNuevo = slug === "nuevo";
  const producto = esNuevo ? undefined : (await getProductosDelRepo()).find((p) => p.slug === slug);
  if (!esNuevo && !producto) notFound();

  return (
    <div className="mx-auto flex max-w-[860px] flex-col gap-7 px-4 py-10 lg:px-8">
      <div className="flex flex-col gap-3">
        <Link
          href="/admin"
          className="font-mono text-[12px] uppercase tracking-[0.1em] text-dim-2 transition-colors hover:text-accent"
        >
          ← Inventario
        </Link>
        <h1 className="text-[30px] sm:text-[38px]">
          {esNuevo ? "AGREGAR MODELO" : producto!.nombre.toUpperCase()}
        </h1>
        <p className="text-[15px] text-muted-3">
          {esNuevo
            ? "Todo lo que dejes vacío se muestra como pendiente en la tienda, nunca inventado."
            : "Los cambios se publican en la tienda apenas guardes."}
        </p>
      </div>

      <FormularioProducto producto={producto} puedeSubirFotos={puedeEscribir()} />
    </div>
  );
}
