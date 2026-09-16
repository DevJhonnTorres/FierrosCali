import type { Metadata } from "next";
import { CategoriaPendiente } from "@/components/Categoria";

export const metadata: Metadata = { title: "Munición" };

export default function Page() {
  return (
    <CategoriaPendiente
      titulo="Munición"
      descripcion="Cartuchos de salva y de gas para armas traumáticas, en los calibres que manejamos. La munición también queda sujeta a la verificación del permiso."
    />
  );
}
