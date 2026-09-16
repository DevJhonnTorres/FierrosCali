"use client";

import { usePermiso } from "@/components/PermisoProvider";
import { IconCheck } from "@/components/Icons";

export function Pasos({ actual }: { actual: 2 | 3 }) {
  const { estado } = usePermiso();
  const pasos = [
    { n: 1, label: "Edad confirmada", hecho: true },
    { n: 2, label: "Identidad y permiso", hecho: estado !== "sin_verificar" },
    { n: 3, label: "Revisión", hecho: estado === "verificado" },
  ];

  return (
    <div className="flex gap-0 overflow-x-auto border-b border-line bg-nav">
      <div className="mx-auto flex w-full max-w-[1440px] px-4 lg:px-14">
        {pasos.map((p) => {
          const activo = p.n === actual;
          const listo = p.hecho && !activo;
          return (
            <div
              key={p.n}
              className={`flex shrink-0 items-center gap-3 py-[22px] pr-7 sm:pr-[30px] ${
                p.n > 1 ? "pl-0 sm:pl-[30px]" : ""
              } ${activo ? "border-b-[3px] border-accent" : ""}`}
            >
              <span
                className={`flex size-[26px] shrink-0 items-center justify-center font-mono text-[13px] ${
                  listo
                    ? "bg-ok-bg text-ok"
                    : activo
                      ? "bg-accent font-semibold text-bg"
                      : "border border-line-5 text-dim-2"
                }`}
              >
                {listo ? <IconCheck size={15} /> : p.n}
              </span>
              <span
                className={`whitespace-nowrap text-[13.5px] sm:text-[14.5px] ${
                  activo
                    ? "font-bold"
                    : listo
                      ? "font-semibold text-ok"
                      : "font-semibold text-dim-2"
                }`}
              >
                {p.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
