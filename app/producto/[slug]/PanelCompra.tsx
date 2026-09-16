"use client";

import Link from "next/link";
import { useState } from "react";
import type { Producto } from "@/lib/products";
import { precio } from "@/lib/site";
import { usePermiso } from "@/components/PermisoProvider";
import { Boton } from "@/components/ui";
import { IconCandado, IconFlecha } from "@/components/Icons";

export function PanelCompra({ producto }: { producto: Producto }) {
  const { estado } = usePermiso();
  const [serial, setSerial] = useState(producto.seriales[0] ?? "");
  const disponible = producto.estado === "bodega";

  if (estado !== "verificado") {
    return (
      <div className="flex flex-col gap-5 border border-dashed border-line-dash bg-surface-2 p-6">
        <div className="flex items-center gap-3">
          <IconCandado className="text-muted-2" size={18} />
          <span className="text-[16px] font-bold">Precio reservado a permisos verificados</span>
        </div>
        <p className="text-[14.5px] leading-[1.55] text-muted-3">
          Por el Decreto 1417 de 2021 no publicamos precios ni existencias a quien no acredite un
          permiso vigente del DCCA. La verificación tarda menos de 24 horas hábiles.
        </p>
        <Boton href="/verificacion">
          VERIFICAR MI PERMISO
          <IconFlecha />
        </Boton>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-1.5">
        <span className="eyebrow text-[12px] text-dim-2">Precio con permiso verificado</span>
        <div className="flex flex-wrap items-baseline gap-2.5">
          <span className="font-mono text-[32px] font-semibold sm:text-[40px]">
            {precio(producto.precio)}
          </span>
          <span className="text-[14px] text-muted-3">COP · IVA incluido</span>
        </div>
        <span className="text-[13.5px] text-muted-3">
          Abono de reserva: {precio(producto.abono, "ABONO")} · el saldo se paga en tienda al
          recibir
        </span>
      </div>

      {producto.seriales.length > 0 && (
        <fieldset className="flex flex-col gap-2.5">
          <legend className="eyebrow text-[12px] text-dim-2">Serial disponible</legend>
          <div className="flex flex-wrap gap-2.5">
            {producto.seriales.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={serial === s}
                onClick={() => setSerial(s)}
                className={`px-3.5 py-3 font-mono text-[13px] transition-colors ${
                  serial === s
                    ? "border border-accent bg-chip text-ink"
                    : "border border-line-3 bg-surface-2 text-muted hover:border-line-5"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-col gap-3">
        {disponible ? (
          <Boton
            href={`/reserva?modelo=${producto.slug}&serial=${encodeURIComponent(serial)}`}
            className="h-14"
          >
            RESERVAR ESTE SERIAL
            <IconFlecha />
          </Boton>
        ) : (
          <Boton href="/contacto" variante="secundario" className="h-14">
            {producto.estado === "pedido" ? "PEDIR DISPONIBILIDAD" : "AVISARME CUANDO ENTRE"}
          </Boton>
        )}
        <Link
          href="/contacto"
          className="flex min-h-[52px] items-center justify-center border border-line-5 text-[15px] font-semibold transition-colors hover:border-accent hover:text-accent"
        >
          Escribir por WhatsApp
        </Link>
      </div>
    </div>
  );
}
