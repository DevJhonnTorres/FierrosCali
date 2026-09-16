"use client";

import Link from "next/link";
import type { Producto } from "@/lib/products";
import { precio } from "@/lib/site";
import { usePermiso } from "./PermisoProvider";
import { FotoProducto } from "./FotoProducto";
import { Chip } from "./ui";
import { IconCandado } from "./Icons";

const ETIQUETA: Record<Producto["estado"], { texto: (p: Producto) => string; clase: string }> = {
  bodega: {
    texto: (p) => (p.existencias > 0 ? `${p.existencias} EN BODEGA` : "DISPONIBLE"),
    clase: "bg-ok-bg text-ok",
  },
  pedido: { texto: () => "SOBRE PEDIDO", clase: "bg-warn-bg text-warn" },
  agotado: { texto: () => "AGOTADO", clase: "bg-bad-bg text-bad" },
};

export function TarjetaProducto({ producto, detalle = false }: { producto: Producto; detalle?: boolean }) {
  const { estado: permiso } = usePermiso();
  const verificado = permiso === "verificado";
  const agotado = producto.estado === "agotado";
  const etiqueta = ETIQUETA[producto.estado];

  return (
    <Link
      href={`/producto/${producto.slug}`}
      className="group flex flex-col border border-line-2 bg-surface transition-colors hover:border-line-5"
    >
      <div className="relative bg-surface-3 px-5 pb-3.5 pt-6 sm:px-6 sm:pt-7">
        <span
          className={`absolute right-3.5 top-3.5 px-2.5 py-[5px] font-mono text-[10.5px] tracking-[0.08em] ${etiqueta.clase}`}
        >
          {etiqueta.texto(producto)}
        </span>
        <FotoProducto
          imagenes={producto.imagenes}
          tipo={producto.tipo}
          alt={producto.nombre}
          className={`w-full text-dim-2 transition-colors group-hover:text-muted-3 ${agotado ? "opacity-50" : ""}`}
        />
      </div>

      <div className="flex grow flex-col gap-3 border-t border-line-2 p-5 sm:gap-3.5 sm:p-[22px]">
        <div className="flex flex-col gap-1.5">
          <span className={`text-[17.5px] font-bold ${agotado ? "text-muted-3" : ""}`}>
            {producto.nombre}
          </span>
          {detalle && <span className="text-[14px] text-muted-3">{producto.subtitulo}</span>}
        </div>

        <div className="flex flex-wrap gap-1.5">
          <Chip>{producto.calibre}</Chip>
          <Chip>{producto.capacidad}</Chip>
          {detalle && <Chip>{producto.peso}</Chip>}
        </div>

        <div className="mt-auto flex flex-col gap-3 pt-1">
          {verificado ? (
            <>
              <span
                className={`font-mono text-[23px] font-semibold ${agotado ? "text-dim-2" : "text-ink"}`}
              >
                {precio(producto.precio)}
              </span>
              <span
                className={`flex h-[46px] items-center justify-center text-center text-[13px] font-bold sm:text-[14px] ${
                  agotado
                    ? "border border-line-3 text-dim"
                    : producto.estado === "pedido"
                      ? "border border-line-5 text-ink"
                      : "bg-accent text-bg"
                }`}
              >
                {agotado
                  ? "AVISARME CUANDO ENTRE"
                  : producto.estado === "pedido"
                    ? "PEDIR DISPONIBILIDAD"
                    : "RESERVAR SERIAL"}
              </span>
            </>
          ) : (
            <span className="flex items-center gap-2.5 border border-dashed border-line-dash bg-chip px-3.5 py-3">
              <IconCandado className="shrink-0 text-muted-2" />
              <span className="text-[13px] text-muted-2 sm:text-[13.5px]">
                Precio visible con permiso verificado
              </span>
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
