import type { Metadata } from "next";
import Link from "next/link";
import { adminHabilitado, haySesion } from "@/lib/admin-auth";
import { estadoAlmacen } from "@/lib/almacen-datos";
import { IconAlerta, IconMarca } from "@/components/Icons";
import { salir } from "./acciones";
import { AvisoAlmacen } from "./EstadoAlmacen";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Panel", robots: { index: false, follow: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  if (!adminHabilitado()) {
    return (
      <div className="mx-auto flex max-w-[620px] flex-col gap-6 px-4 py-20">
        <span className="flex size-12 items-center justify-center bg-bad-bg">
          <IconAlerta className="text-bad" size={24} />
        </span>
        <h1 className="text-[30px] sm:text-[38px]">PANEL DESHABILITADO</h1>
        <p className="text-[16px] leading-[1.6] text-muted-2">
          Falta definir la variable de entorno <span className="font-mono text-ink">ADMIN_PASSWORD</span>.
          Mientras no exista, el panel queda cerrado para todo el mundo.
        </p>
        <Link href="/" className="text-[15px] font-semibold text-accent">
          Volver a la tienda
        </Link>
      </div>
    );
  }

  const sesion = await haySesion();

  return (
    <div className="flex min-h-full flex-col">
      <header className="border-b border-line bg-nav">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-4 px-4 py-4 lg:px-8">
          <Link href="/admin" className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center bg-accent text-bg">
              <IconMarca size={18} />
            </span>
            <span className="font-display text-[16px]">FIERROS CALI</span>
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-dim-2">Panel</span>
          </Link>
          <div className="grow" />
          {sesion && (
            <>
              <Link
                href="/"
                target="_blank"
                className="text-[14px] font-semibold text-muted transition-colors hover:text-accent"
              >
                Ver la tienda ↗
              </Link>
              <form action={salir}>
                <button className="border border-line-5 px-4 py-2.5 text-[14px] font-semibold text-muted transition-colors hover:border-accent hover:text-accent">
                  Salir
                </button>
              </form>
            </>
          )}
        </div>
      </header>

      {sesion && <AvisoAlmacen estado={await estadoAlmacen()} />}

      <main className="flex-1">{children}</main>
    </div>
  );
}
