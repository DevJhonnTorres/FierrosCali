"use client";

import { useState } from "react";
import { Schematic } from "@/components/Schematic";
import type { Producto } from "@/lib/products";

/**
 * Miniatura del inventario.
 * Entre el commit y el final del despliegue la foto todavía no se sirve, así
 * que si falla se cae al esquema en vez de mostrar una imagen rota.
 */
export function Miniatura({ producto }: { producto: Producto }) {
  const [fallo, setFallo] = useState(false);
  const foto = producto.imagenes[0];

  if (!foto || fallo) {
    return (
      <Schematic
        variante={producto.tipo === "revolver" ? "revolver" : "pistola"}
        strokeWidth={6}
        className="w-full text-dim-2"
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- sin optimizar: la foto puede no existir todavía
    <img
      src={foto}
      alt={producto.nombre}
      onError={() => setFallo(true)}
      className="absolute inset-0 size-full object-contain"
    />
  );
}
