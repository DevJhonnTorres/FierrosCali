"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { pendiente, site } from "@/lib/site";
import { usePermiso } from "./PermisoProvider";
import { IconMarca } from "./Icons";

const COLUMNAS = [
  {
    titulo: "Tienda",
    enlaces: [
      { href: "/catalogo", label: "Traumáticas" },
      { href: "/municion", label: "Munición" },
      { href: "/fundas", label: "Fundas y porte" },
      { href: "/mantenimiento", label: "Mantenimiento" },
    ],
  },
  {
    titulo: "Legal",
    enlaces: [
      { href: "/legal/decreto-1417", label: "Decreto 1417 de 2021" },
      { href: "/legal/datos", label: "Política de tratamiento de datos" },
      { href: "/legal/reserva", label: "Términos de reserva" },
      { href: "/legal/devoluciones", label: "Devoluciones" },
    ],
  },
  {
    titulo: "Ayuda",
    enlaces: [
      { href: "/tramite", label: "Trámite del permiso" },
      { href: "/verificacion", label: "Estado de mi verificación" },
      { href: "/entrega", label: "Puntos de entrega" },
      { href: "/contacto", label: "Contacto" },
    ],
  },
];

/**
 * Interruptor de demostración.
 * Existe porque todavía no hay backend que apruebe permisos, y sin él no se
 * puede revisar el catálogo con precios ni la reserva. Se elimina junto con
 * este bloque en cuanto entre la verificación real (fase 3).
 */
function SwitchDemo() {
  const { estado, setEstado, listo } = usePermiso();
  if (!listo) return null;
  const verificado = estado === "verificado";
  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 border border-dashed border-line-5 px-4 py-3">
      <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-dim-2">
        Vista de demostración
      </span>
      <button
        type="button"
        onClick={() => setEstado(verificado ? "sin_verificar" : "verificado")}
        className="font-mono text-[12px] font-semibold text-accent underline underline-offset-4 transition-colors hover:text-accent-hi"
      >
        {verificado ? "Volver a permiso sin verificar" : "Simular permiso aprobado"}
      </button>
    </div>
  );
}

export function Footer() {
  if (usePathname().startsWith("/admin")) return null;
  return (
    <footer className="mt-auto bg-nav">
      <div className="mx-auto flex max-w-[1440px] flex-col gap-10 px-4 pb-10 pt-12 lg:flex-row lg:gap-[72px] lg:px-14 lg:pt-14">
        <div className="flex w-full flex-col gap-4 lg:w-[380px]">
          <div className="flex items-center gap-3">
            <span className="flex size-[30px] items-center justify-center bg-accent text-bg">
              <IconMarca size={18} />
            </span>
            <span className="font-display text-[17px]">FIERROS CALI</span>
          </div>
          <p className="text-[14px] leading-[1.6] text-dim">
            Comercializadora de armas traumáticas y munición no letal. Toda venta queda sujeta a la
            verificación del permiso vigente expedido por el Departamento Control Comercio de Armas.
          </p>
          <div className="flex flex-col gap-1 pt-1.5 font-mono text-[12.5px] text-dim-2">
            <span>NIT {pendiente(site.nit, "NIT PENDIENTE")}</span>
            <span>
              {pendiente(site.direccion, "DIRECCIÓN PENDIENTE")}, {site.ciudad}
            </span>
            <span>{pendiente(site.telefono, "TELÉFONO PENDIENTE")}</span>
          </div>
          <div className="pt-2">
            <SwitchDemo />
          </div>
        </div>

        <div className="grid grow grid-cols-2 gap-8 sm:grid-cols-3 lg:gap-[72px]">
          {COLUMNAS.map((c) => (
            <div key={c.titulo} className="flex flex-col gap-3">
              <span className="eyebrow text-[11.5px] text-dim-2">{c.titulo}</span>
              {c.enlaces.map((e) => (
                <Link
                  key={e.href}
                  href={e.href}
                  className="text-[14.5px] text-muted transition-colors hover:text-accent"
                >
                  {e.label}
                </Link>
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col items-start gap-3 px-4 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-14">
          <span className="font-mono text-[12px] text-dim-3">
            © {new Date().getFullYear()} Fierros Cali · Prohibida la venta a menores de edad
          </span>
          <span className="flex items-center gap-2.5">
            <span className="flex size-6 items-center justify-center border border-line-4 text-[11px] font-bold text-dim">
              18+
            </span>
            <span className="font-mono text-[12px] text-dim-3">
              Sitio restringido a mayores de edad
            </span>
          </span>
        </div>
      </div>
    </footer>
  );
}
