"use client";

import { createContext, useCallback, useContext, useSyncExternalStore } from "react";
import { crearAlmacen } from "@/lib/almacen";

export type EstadoPermiso = "sin_verificar" | "en_revision" | "verificado";

const almacen = crearAlmacen<EstadoPermiso>("fc.permiso", (crudo) =>
  crudo === "en_revision" || crudo === "verificado" ? crudo : "sin_verificar",
);

type Ctx = {
  estado: EstadoPermiso;
  /** false durante el render del servidor y la primera pasada de hidratación. */
  listo: boolean;
  setEstado: (e: EstadoPermiso) => void;
};

const PermisoCtx = createContext<Ctx>({
  estado: "sin_verificar",
  listo: false,
  setEstado: () => {},
});

export function PermisoProvider({ children }: { children: React.ReactNode }) {
  const estado = useSyncExternalStore(
    almacen.suscribir,
    almacen.leer,
    () => "sin_verificar" as const,
  );
  const listo = useSyncExternalStore(
    almacen.suscribir,
    () => true,
    () => false,
  );

  const setEstado = useCallback((e: EstadoPermiso) => {
    almacen.escribir(e === "sin_verificar" ? null : e);
  }, []);

  return (
    <PermisoCtx.Provider value={{ estado, listo, setEstado }}>{children}</PermisoCtx.Provider>
  );
}

export const usePermiso = () => useContext(PermisoCtx);
