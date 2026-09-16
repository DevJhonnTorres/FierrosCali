import type { Metadata } from "next";
import { Suspense } from "react";
import { getProductos } from "@/lib/catalogo";
import { Contenedor } from "@/components/ui";
import { Reserva } from "./Reserva";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Confirmar reserva",
  description: "Apartá el serial con un abono. El saldo y la entrega se cierran en tienda.",
};

export default async function ReservaPage() {
  const productos = await getProductos();
  return (
    <Contenedor>
      <Suspense fallback={<div className="py-16 text-[15px] text-muted-3">Cargando reserva…</div>}>
        <Reserva productos={productos} />
      </Suspense>
    </Contenedor>
  );
}
