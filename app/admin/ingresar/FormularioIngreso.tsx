"use client";

import { useActionState } from "react";
import { ingresar, type EstadoFormulario } from "../acciones";

const inicial: EstadoFormulario = {};

export function FormularioIngreso() {
  const [estado, accion, pendiente] = useActionState(ingresar, inicial);

  return (
    <form action={accion} className="flex flex-col gap-4">
      <label className="flex flex-col gap-2">
        <span className="text-[13.5px] font-semibold text-muted">Contraseña</span>
        <input
          required
          autoFocus
          type="password"
          name="clave"
          autoComplete="current-password"
          className="h-[50px] w-full border border-line-3 bg-surface-2 px-[15px] text-[15px] text-ink focus:border-accent focus:outline-none"
        />
      </label>
      {estado.error && (
        <p role="alert" className="text-[13.5px] text-bad">
          {estado.error}
        </p>
      )}
      <button
        disabled={pendiente}
        className="flex min-h-[52px] items-center justify-center bg-accent text-[15px] font-bold tracking-[0.02em] text-bg transition-colors hover:bg-accent-hi disabled:opacity-40"
      >
        {pendiente ? "ENTRANDO…" : "ENTRAR"}
      </button>
    </form>
  );
}
