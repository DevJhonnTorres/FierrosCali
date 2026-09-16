import { Boton, Contenedor, Migas } from "@/components/ui";
import { IconInfo } from "@/components/Icons";

/** Categoría anunciada en el menú cuyo inventario todavía no se cargó. */
export function CategoriaPendiente({
  titulo,
  descripcion,
}: {
  titulo: string;
  descripcion: string;
}) {
  return (
    <Contenedor className="flex flex-col gap-7 py-12 lg:py-16">
      <Migas items={[{ href: "/", label: "Inicio" }, { label: titulo }]} />
      <h1 className="text-[34px] sm:text-[46px]">{titulo.toUpperCase()}</h1>
      <p className="max-w-[620px] text-[16px] leading-[1.6] text-muted-2">{descripcion}</p>
      <div className="flex max-w-[620px] gap-3 border-l-[3px] border-accent bg-amber-panel p-5">
        <IconInfo className="mt-0.5 shrink-0 text-accent" />
        <p className="text-[14px] leading-[1.55] text-muted">
          Todavía no cargamos el inventario de esta categoría. Escribinos y te decimos qué hay
          disponible hoy.
        </p>
      </div>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Boton href="/contacto">ESCRIBINOS</Boton>
        <Boton href="/catalogo" variante="secundario">
          Ver traumáticas
        </Boton>
      </div>
    </Contenedor>
  );
}
