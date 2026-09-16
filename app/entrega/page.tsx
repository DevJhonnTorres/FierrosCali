import type { Metadata } from "next";
import { pendiente, site } from "@/lib/site";
import { Boton, Contenedor, Migas } from "@/components/ui";
import { IconAlerta, IconEscudo } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Puntos de entrega",
  description: "Dónde y cómo se entrega un arma traumática reservada. Solo al titular, con acta.",
};

export default function EntregaPage() {
  return (
    <Contenedor className="flex max-w-[860px] flex-col gap-8 py-12 lg:py-16">
      <Migas items={[{ href: "/", label: "Inicio" }, { label: "Puntos de entrega" }]} />
      <h1 className="text-[34px] sm:text-[46px]">CÓMO SE ENTREGA</h1>
      <p className="text-[16px] leading-[1.6] text-muted-2">
        La entrega es presencial, siempre. No hay envío a domicilio, ni mensajería, ni entrega a un
        tercero con autorización firmada. Es lo que exige la norma y no hacemos excepciones.
      </p>

      <div className="flex flex-col gap-3.5 border-l-[3px] border-accent bg-amber-panel p-5 sm:p-6">
        <h2 className="flex items-center gap-2.5 text-[16px] font-bold">
          <IconEscudo className="text-accent" />
          Llevá esto el día de la entrega
        </h2>
        <ul className="flex flex-col gap-2.5">
          {[
            "Cédula de ciudadanía original.",
            "Permiso del DCCA original, vigente y a tu nombre.",
            "El comprobante del abono de la reserva.",
          ].map((t) => (
            <li key={t} className="text-[14.5px] leading-[1.5] text-muted">
              {t}
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-[24px] sm:text-[28px]">PUNTOS</h2>
        <div className="flex flex-col gap-2.5">
          <div className="flex flex-col gap-1.5 border border-line-2 bg-surface p-5">
            <span className="text-[16px] font-bold">
              Tienda Fierros Cali · {pendiente(site.direccion, "DIRECCIÓN PENDIENTE")}
            </span>
            <span className="text-[14px] text-muted-3">
              {site.ciudad} · {site.horario}
            </span>
          </div>
          <div className="flex flex-col gap-1.5 border border-line-2 bg-surface p-5">
            <span className="text-[16px] font-bold">Jornada de entrega en Palmira</span>
            <span className="text-[14px] text-muted-3">
              Segundo sábado de cada mes · cupo limitado, se confirma por correo
            </span>
          </div>
        </div>
      </div>

      <div className="flex gap-3 bg-surface-2 p-5">
        <IconAlerta className="mt-0.5 shrink-0 text-danger" size={17} />
        <p className="text-[13.5px] leading-[1.55] text-muted-3">
          Si tu permiso vence entre la reserva y la entrega, la entrega no se puede hacer. Renuévalo
          antes o escribinos para mover la fecha.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Boton href="/catalogo">VER CATÁLOGO</Boton>
        <Boton href="/contacto" variante="secundario">
          Escribinos
        </Boton>
      </div>
    </Contenedor>
  );
}
