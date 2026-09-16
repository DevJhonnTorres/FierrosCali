import type { Metadata } from "next";
import { CategoriaPendiente } from "@/components/Categoria";

export const metadata: Metadata = { title: "Fundas y porte" };

export default function Page() {
  return (
    <CategoriaPendiente
      titulo="Fundas y porte"
      descripcion="Fundas de cintura, de hombro y de guantera, más accesorios de transporte. No requieren permiso, pero sí saber qué modelo tenés."
    />
  );
}
