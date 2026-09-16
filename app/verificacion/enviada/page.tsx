import type { Metadata } from "next";
import { Contenedor } from "@/components/ui";
import { Boton } from "@/components/ui";
import { IconCheckCirculo, IconInfo } from "@/components/Icons";
import { Pasos } from "../Pasos";

export const metadata: Metadata = { title: "Verificación enviada" };

export default function EnviadaPage() {
  return (
    <>
      <Pasos actual={3} />
      <Contenedor className="py-14">
        <div className="mx-auto flex max-w-[640px] flex-col gap-7">
          <span className="flex size-14 items-center justify-center bg-ok-bg">
            <IconCheckCirculo className="text-ok" size={28} />
          </span>
          <h1 className="text-[32px] sm:text-[40px]">QUEDÓ EN REVISIÓN</h1>
          <p className="text-[16px] leading-[1.6] text-muted-2">
            Recibimos tus documentos. Un asesor los coteja contra el registro del DCCA y te escribe
            al correo en menos de 24 horas hábiles. Si algo falta te decimos exactamente qué
            corregir, no te toca volver a empezar.
          </p>

          <div className="flex gap-3 border-l-[3px] border-accent bg-amber-panel p-5">
            <IconInfo className="mt-0.5 shrink-0 text-accent" />
            <p className="text-[14px] leading-[1.55] text-muted">
              Mientras tanto podés ver el catálogo y las fichas técnicas. Los precios y los seriales
              se abren cuando el permiso quede aprobado.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <Boton href="/catalogo">VER CATÁLOGO</Boton>
            <Boton href="/tramite" variante="secundario">
              Requisitos del permiso
            </Boton>
          </div>
        </div>
      </Contenedor>
    </>
  );
}
