import { redirect } from "next/navigation";
import { haySesion } from "@/lib/admin-auth";
import { FormularioIngreso } from "./FormularioIngreso";

export const dynamic = "force-dynamic";

export default async function IngresarPage() {
  if (await haySesion()) redirect("/admin");
  return (
    <div className="mx-auto flex max-w-[420px] flex-col gap-7 px-4 py-16 sm:py-24">
      <div className="flex flex-col gap-3">
        <h1 className="text-[30px] sm:text-[36px]">ENTRAR AL PANEL</h1>
        <p className="text-[15px] leading-[1.55] text-muted-2">
          Desde acá se gestiona el inventario, las fotos y las fichas técnicas.
        </p>
      </div>
      <FormularioIngreso />
    </div>
  );
}
