import type { Metadata } from "next";
import { Boton, Contenedor } from "@/components/ui";
import { IconCheckCirculo, IconEscudo, IconInfo } from "@/components/Icons";

export const metadata: Metadata = { title: "Reserva confirmada" };

export default async function ListoPage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string }>;
}) {
  const { ref } = await searchParams;

  return (
    <Contenedor className="py-14 lg:py-20">
      <div className="mx-auto flex max-w-[640px] flex-col gap-7">
        <span className="flex size-14 items-center justify-center bg-ok-bg">
          <IconCheckCirculo className="text-ok" size={28} />
        </span>
        <h1 className="text-[32px] sm:text-[40px]">ABONO RECIBIDO</h1>
        {ref && (
          <div className="flex flex-col gap-1.5 border border-line-2 bg-surface p-5">
            <span className="eyebrow text-[11.5px] text-dim-2">Tu referencia</span>
            <span className="font-mono text-[24px] font-semibold text-accent">{ref}</span>
          </div>
        )}
        <p className="text-[16px] leading-[1.6] text-muted-2">
          El serial quedó apartado a tu nombre. Te mandamos la confirmación al correo con los datos
          del retiro, y el vendedor ya recibió el pedido.
        </p>

        <div className="flex flex-col gap-3.5 border-l-[3px] border-accent bg-amber-panel p-5 sm:p-6">
          <h2 className="flex items-center gap-2.5 text-[16px] font-bold">
            <IconEscudo className="text-accent" />
            Llevá esto el día del retiro
          </h2>
          <ul className="flex flex-col gap-2.5">
            {[
              "Cédula de ciudadanía original.",
              "Permiso del DCCA original, vigente y a tu nombre.",
              "Esta referencia.",
            ].map((t) => (
              <li key={t} className="text-[14.5px] leading-[1.5] text-muted">
                {t}
              </li>
            ))}
          </ul>
        </div>

        <div className="flex gap-3 bg-surface-2 p-5">
          <IconInfo className="mt-0.5 shrink-0 text-dim" />
          <p className="text-[13.5px] leading-[1.55] text-muted-3">
            Si el correo no llega en unos minutos, revisá la carpeta de no deseados y escribinos con
            la referencia. La reserva vale 15 días desde hoy.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <Boton href="/entrega">CÓMO ES LA ENTREGA</Boton>
          <Boton href="/catalogo" variante="secundario">
            Volver al catálogo
          </Boton>
        </div>
      </div>
    </Contenedor>
  );
}
