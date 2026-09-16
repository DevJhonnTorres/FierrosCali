"use client";

import { useFormStatus } from "react-dom";
import { eliminarProducto } from "./acciones";

function Boton({ nombre }: { nombre: string }) {
  const { pending } = useFormStatus();
  return (
    <button
      disabled={pending}
      onClick={(e) => {
        // Borrar un modelo también borra sus fotos, así que se confirma.
        if (!window.confirm(`¿Eliminar "${nombre}" del inventario? También se borran sus fotos.`)) {
          e.preventDefault();
        }
      }}
      className="border border-line-4 px-3 py-2 text-[13px] font-semibold text-muted-3 transition-colors hover:border-danger hover:text-bad disabled:opacity-40"
    >
      {pending ? "Eliminando…" : "Eliminar"}
    </button>
  );
}

export function BotonEliminar({ slug, nombre }: { slug: string; nombre: string }) {
  return (
    <form action={eliminarProducto}>
      <input type="hidden" name="slug" value={slug} />
      <Boton nombre={nombre} />
    </form>
  );
}
