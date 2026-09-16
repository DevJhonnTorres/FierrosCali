import type { Metadata } from "next";
import { getProductos } from "@/lib/catalogo";
import { Contenedor, Migas } from "@/components/ui";
import { Filtros } from "./Filtros";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Armas traumáticas",
  description:
    "Catálogo de armas traumáticas con serial marcado y reportado al DCCA. Precios visibles tras verificar el permiso.",
};

export default async function CatalogoPage() {
  const productos = await getProductos();
  return (
    <>
      <section className="border-b border-line">
        <Contenedor className="flex flex-col gap-6 pb-8 pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="flex flex-col gap-3.5">
            <Migas items={[{ href: "/", label: "Inicio" }, { label: "Traumáticas" }]} />
            <h1 className="text-[34px] sm:text-[46px]">ARMAS TRAUMÁTICAS</h1>
            <p className="text-[15px] text-muted-3">
              {productos.length} modelos · todos con serial marcado y reportado al DCCA
            </p>
          </div>
        </Contenedor>
      </section>
      <Contenedor>
        <Filtros productos={productos} />
      </Contenedor>
    </>
  );
}
