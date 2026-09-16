"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { usePermiso } from "./PermisoProvider";
import { IconAlerta, IconBolsa, IconBuscar, IconCerrar, IconMarca, IconMenu } from "./Icons";

const ENLACES = [
  { href: "/catalogo", label: "Traumáticas" },
  { href: "/municion", label: "Munición" },
  { href: "/fundas", label: "Fundas y porte" },
  { href: "/mantenimiento", label: "Mantenimiento" },
  { href: "/tramite", label: "Trámite del permiso" },
];

function Insignia() {
  const { estado, listo } = usePermiso();
  if (!listo || estado === "sin_verificar") {
    return (
      <Link
        href="/verificacion"
        className="flex h-11 items-center gap-2.5 whitespace-nowrap border border-line-4 bg-surface-2 px-4 transition-colors hover:border-accent"
      >
        <span className="size-[7px] rounded-full bg-danger" />
        <span className="font-mono text-[12.5px] font-medium text-ink-2">Permiso sin verificar</span>
      </Link>
    );
  }
  if (estado === "en_revision") {
    return (
      <Link
        href="/verificacion/enviada"
        className="flex h-11 items-center gap-2.5 whitespace-nowrap border border-warn-bg bg-warn-bg/40 px-4"
      >
        <span className="size-[7px] rounded-full bg-warn" />
        <span className="font-mono text-[12.5px] font-medium text-warn">Permiso en revisión</span>
      </Link>
    );
  }
  return (
    <span className="flex h-11 items-center gap-2.5 whitespace-nowrap border border-ok-bg bg-ok-band px-4">
      <span className="size-[7px] rounded-full bg-ok" />
      <span className="font-mono text-[12.5px] font-medium text-ok">Permiso verificado</span>
    </span>
  );
}

export function LegalStrip() {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return (
    <div className="flex items-center justify-center gap-2.5 border-b border-line-3 bg-strip px-4 py-2.5 text-center">
      <IconAlerta className="hidden shrink-0 text-accent sm:block" size={14} />
      <span className="font-mono text-[10.5px] uppercase leading-tight tracking-[0.06em] text-muted sm:text-[12px]">
        Venta regulada · Decreto 1417 de 2021 · Exige permiso vigente para adquirir
      </span>
    </div>
  );
}

export function Nav() {
  const pathname = usePathname();
  const [abierto, setAbierto] = useState(false);
  if (pathname.startsWith("/admin")) return null;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-nav/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-[1440px] items-center gap-4 px-4 lg:h-[78px] lg:gap-10 lg:px-14">
        <button
          type="button"
          aria-label={abierto ? "Cerrar menú" : "Abrir menú"}
          aria-expanded={abierto}
          onClick={() => setAbierto((v) => !v)}
          className="-ml-2.5 flex size-11 items-center justify-center xl:hidden"
        >
          {abierto ? <IconCerrar /> : <IconMenu />}
        </button>

        <Link href="/" className="flex items-center gap-3">
          <span className="flex size-[27px] items-center justify-center bg-accent text-bg lg:size-[34px]">
            <IconMarca size={16} className="lg:hidden" />
            <IconMarca size={20} className="hidden lg:block" />
          </span>
          <span className="whitespace-nowrap font-display text-[15px] tracking-[-0.02em] lg:text-[20px]">
            FIERROS CALI
          </span>
        </Link>

        <nav className="hidden gap-[26px] whitespace-nowrap text-[14.5px] font-semibold xl:flex 2xl:gap-[30px]">
          {ENLACES.map((e) => {
            const activo = pathname === e.href || pathname.startsWith(e.href + "/");
            return (
              <Link
                key={e.href}
                href={e.href}
                className={
                  activo
                    ? "border-b-2 border-accent pb-[3px] text-ink"
                    : "text-muted transition-colors hover:text-ink"
                }
              >
                {e.label}
              </Link>
            );
          })}
        </nav>

        <div className="grow" />

        <div className="hidden items-center gap-3.5 2xl:flex">
          <span className="flex h-11 items-center gap-2 whitespace-nowrap border border-line-3 bg-surface-2 px-3.5">
            <IconBuscar className="text-dim" />
            <span className="text-[14px] text-dim">Buscar modelo o calibre</span>
          </span>
        </div>
        <div className="hidden lg:block">
          <Insignia />
        </div>
        <Link
          href="/reserva"
          aria-label="Ver reserva"
          className="flex size-11 items-center justify-center border border-line-3 bg-surface-2 text-ink-2 transition-colors hover:border-accent"
        >
          <IconBolsa />
        </Link>
      </div>

      {abierto && (
        <div className="border-t border-line bg-nav xl:hidden">
          <nav className="mx-auto flex max-w-[1440px] flex-col px-4 py-2 lg:px-14">
            {ENLACES.map((e) => (
              <Link
                key={e.href}
                href={e.href}
                onClick={() => setAbierto(false)}
                className="flex min-h-[52px] items-center border-b border-line text-[15.5px] font-semibold text-muted"
              >
                {e.label}
              </Link>
            ))}
            <div className="py-4">
              <Insignia />
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
