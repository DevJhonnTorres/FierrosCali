import type { Metadata } from "next";
import { CategoriaPendiente } from "@/components/Categoria";

export const metadata: Metadata = { title: "Mantenimiento" };

export default function Page() {
  return (
    <CategoriaPendiente
      titulo="Mantenimiento"
      descripcion="Limpieza, lubricación y repuestos originales. También hacemos revisión de funcionamiento antes de que venza tu permiso."
    />
  );
}
