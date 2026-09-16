import type { Metadata } from "next";
import { Contenedor } from "@/components/ui";
import { Formulario } from "./Formulario";
import { Pasos } from "./Pasos";

export const metadata: Metadata = {
  title: "Verificación del permiso",
  description:
    "Verificá tu permiso vigente del DCCA para ver precios, existencias y reservar un serial.",
};

export default function VerificacionPage() {
  return (
    <>
      <Pasos actual={2} />
      <Contenedor>
        <Formulario />
      </Contenedor>
    </>
  );
}
