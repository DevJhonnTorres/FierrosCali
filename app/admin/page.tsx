import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { haySesion } from "@/lib/admin-auth";
import { getProductos } from "@/lib/catalogo";
import { precio } from "@/lib/site";
import { Schematic } from "@/components/Schematic";
import { IconCheckCirculo } from "@/components/Icons";
import { BotonEliminar } from "./BotonEliminar";

export const dynamic = "force-dynamic";

const ETIQUETA = {
  bodega: { texto: "En bodega", clase: "bg-ok-bg text-ok" },
  pedido: { texto: "Sobre pedido", clase: "bg-warn-bg text-warn" },
  agotado: { texto: "Agotado", clase: "bg-bad-bg text-bad" },
} as const;

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ guardado?: string; eliminado?: string }>;
}) {
  if (!(await haySesion())) redirect("/admin/ingresar");

  const [productos, params] = await Promise.all([getProductos(), searchParams]);

  return (
    <div className="mx-auto flex max-w-[1200px] flex-col gap-7 px-4 py-10 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="flex flex-col gap-2">
          <h1 className="text-[30px] sm:text-[38px]">INVENTARIO</h1>
          <p className="text-[15px] text-muted-3">
            {productos.length} {productos.length === 1 ? "modelo" : "modelos"} en el catálogo
          </p>
        </div>
        <Link
          href="/admin/modelo/nuevo"
          className="flex min-h-[50px] items-center justify-center bg-accent px-6 text-[15px] font-bold text-bg transition-colors hover:bg-accent-hi"
        >
          AGREGAR MODELO
        </Link>
      </div>

      {(params.guardado || params.eliminado) && (
        <div className="flex items-start gap-2.5 border border-ok-bg bg-ok-band p-4">
          <IconCheckCirculo className="mt-0.5 shrink-0 text-ok" />
          <span className="text-[14px] text-ok-ink">
            {params.guardado ? "Modelo guardado y publicado en la tienda." : `Se eliminó "${params.eliminado}".`}
          </span>
        </div>
      )}

      {productos.length === 0 ? (
        <div className="flex flex-col items-start gap-3 border border-line-2 bg-surface p-10">
          <span className="text-[18px] font-bold">El inventario está vacío</span>
          <p className="text-[14.5px] text-muted-3">
            Agregá el primer modelo y aparece en la tienda al instante.
          </p>
        </div>
      ) : (
        <ul className="flex flex-col border border-line-2">
          {productos.map((p, i) => (
            <li
              key={p.slug}
              className={`flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 ${
                i < productos.length - 1 ? "border-b border-line-2" : ""
              } ${i % 2 === 0 ? "bg-surface" : ""}`}
            >
              <span className="relative flex h-16 w-24 shrink-0 items-center justify-center overflow-hidden bg-surface-3">
                {p.imagenes[0] ? (
                  <Image src={p.imagenes[0]} alt={p.nombre} fill sizes="96px" className="object-contain" />
                ) : (
                  <Schematic
                    variante={p.tipo === "revolver" ? "revolver" : "pistola"}
                    strokeWidth={6}
                    className="w-full text-dim-2"
                  />
                )}
              </span>

              <span className="flex min-w-0 grow flex-col gap-1.5">
                <span className="text-[16.5px] font-bold">{p.nombre}</span>
                <span className="flex flex-wrap items-center gap-2 text-[13px] text-muted-3">
                  <span className={`px-2 py-1 font-mono text-[10.5px] ${ETIQUETA[p.estado].clase}`}>
                    {ETIQUETA[p.estado].texto}
                  </span>
                  <span className="font-mono">{p.calibre || "sin calibre"}</span>
                  <span>·</span>
                  <span>{p.existencias} en stock</span>
                  <span>·</span>
                  <span className="font-mono">{precio(p.precio)}</span>
                  <span>·</span>
                  <span>{p.imagenes.length} {p.imagenes.length === 1 ? "foto" : "fotos"}</span>
                </span>
              </span>

              <span className="flex shrink-0 items-center gap-2">
                <Link
                  href={`/producto/${p.slug}`}
                  target="_blank"
                  className="border border-line-4 px-3 py-2 text-[13px] font-semibold text-muted-3 transition-colors hover:border-accent hover:text-accent"
                >
                  Ver
                </Link>
                <Link
                  href={`/admin/modelo/${p.slug}`}
                  className="bg-accent px-4 py-2 text-[13px] font-bold text-bg transition-colors hover:bg-accent-hi"
                >
                  Editar
                </Link>
                <BotonEliminar slug={p.slug} nombre={p.nombre} />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
