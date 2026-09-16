"use client";

import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import { crearAlmacen } from "@/lib/almacen";
import { IconAlerta, IconMarca } from "./Icons";

type Edad = "confirmada" | "pendiente";

const almacen = crearAlmacen<Edad>("fc.edad", (crudo) =>
  crudo === "confirmada" ? "confirmada" : "pendiente",
);

export function PuertaEdad() {
  const enPanel = usePathname().startsWith("/admin");
  const edad = useSyncExternalStore(
    almacen.suscribir,
    almacen.leer,
    () => "confirmada" as const,
  );
  // En el servidor no sabemos si ya confirmó, así que la puerta no se pinta
  // hasta hidratar. Evita un parpadeo en quien ya entró antes.
  const abierta = edad === "pendiente";

  useEffect(() => {
    if (!abierta || enPanel) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previo;
    };
  }, [abierta, enPanel]);

  if (!abierta || enPanel) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="puerta-edad-titulo"
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-bg-deep/95 p-4 backdrop-blur-sm sm:p-8"
    >
      <div className="flex w-full max-w-[560px] flex-col gap-6 border border-line-3 bg-surface p-6 sm:gap-7 sm:p-10">
        <div className="flex items-center gap-3">
          <span className="flex size-8 items-center justify-center bg-accent text-bg">
            <IconMarca size={19} />
          </span>
          <span className="font-display text-[17px]">FIERROS CALI</span>
        </div>

        <div className="h-px bg-line-2" />

        <div className="mx-auto flex size-[88px] items-center justify-center border-[3px] border-accent">
          <span className="font-display text-[32px] text-accent">18+</span>
        </div>

        <div className="flex flex-col gap-3.5 text-center">
          <h2 id="puerta-edad-titulo" className="text-[26px] leading-[1.06] sm:text-[30px]">
            ESTE SITIO ES SOLO
            <br />
            PARA MAYORES DE EDAD
          </h2>
          <p className="text-[15px] leading-[1.55] text-muted-2 sm:text-[15.5px]">
            Vendemos armas traumáticas y munición no letal bajo el Decreto 1417 de 2021. Para
            entrar tenés que ser mayor de 18 años.
          </p>
        </div>

        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => almacen.escribir("confirmada")}
            className="flex h-14 items-center justify-center bg-accent text-[15px] font-bold tracking-[0.02em] text-bg transition-colors hover:bg-accent-hi sm:text-[15.5px]"
          >
            SÍ, SOY MAYOR DE 18 AÑOS
          </button>
          <a
            href="https://www.google.com"
            className="flex min-h-[52px] items-center justify-center border border-line-5 text-[15px] font-semibold text-muted transition-colors hover:text-ink"
          >
            No, salir del sitio
          </a>
        </div>

        <div className="flex gap-3 bg-amber-panel p-4">
          <IconAlerta className="mt-0.5 shrink-0 text-accent" size={17} />
          <p className="text-[12.5px] leading-[1.55] text-muted-3">
            Confirmar la edad no habilita la compra. Para ver precios y reservar necesitás además
            un permiso vigente del DCCA verificado por nosotros.
          </p>
        </div>
      </div>
    </div>
  );
}
