"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import type { Producto } from "@/lib/products";
import { pendiente, precio, site } from "@/lib/site";
import { usePermiso } from "@/components/PermisoProvider";
import { FotoProducto } from "@/components/FotoProducto";
import { Boton, Chip } from "@/components/ui";
import {
  IconBanco,
  IconCandado,
  IconCheck,
  IconCheckCirculo,
  IconEfectivo,
  IconInfo,
  IconTarjeta,
} from "@/components/Icons";

type Entrega = "tienda" | "jornada";
type Pago = "tarjeta" | "pse" | "efectivo";

const PAGOS: { id: Pago; label: string; nota: string; Icono: typeof IconTarjeta }[] = [
  { id: "tarjeta", label: "Tarjeta", nota: "Crédito o débito", Icono: IconTarjeta },
  { id: "pse", label: "PSE", nota: "Débito a cuenta", Icono: IconBanco },
  { id: "efectivo", label: "Efectivo", nota: "En tienda, 48 h", Icono: IconEfectivo },
];

const CONDICIONES = [
  "Entiendo que el arma se entrega solo a mí, presentando cédula y permiso originales. No se entrega a terceros ni con poder.",
  "Entiendo que modificar o recargar el arma es delito, y que portarla sin permiso de porte acarrea incautación y sanción penal.",
  "Acepto que el abono no se devuelve si no me presento dentro de los 15 días de la reserva.",
];

function Seccion({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4.5">
      <h2 className="flex items-center gap-3">
        <span className="flex size-[26px] shrink-0 items-center justify-center bg-accent font-mono text-[13px] font-semibold text-bg">
          {n}
        </span>
        <span className="text-[18px] sm:text-[19px]">{titulo}</span>
      </h2>
      {children}
    </section>
  );
}

export function Reserva({ productos }: { productos: Producto[] }) {
  const params = useSearchParams();
  const { estado } = usePermiso();
  const [entrega, setEntrega] = useState<Entrega>("tienda");
  const [pago, setPago] = useState<Pago>("tarjeta");
  const [acepta, setAcepta] = useState<boolean[]>([false, false, false]);

  const pedido = params.get("modelo");
  const producto = productos.find((p) => p.slug === pedido) ?? productos[0];
  const serial = params.get("serial") ?? producto?.seriales[0] ?? "";
  const todas = acepta.every(Boolean);

  if (!producto) {
    return (
      <div className="mx-auto flex max-w-[620px] flex-col gap-6 py-16">
        <h1 className="text-[30px] sm:text-[38px]">NO HAY NADA QUE RESERVAR</h1>
        <p className="text-[16px] leading-[1.6] text-muted-2">El catálogo está vacío por ahora. Escribinos y te decimos qué podemos conseguir.</p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Boton href="/contacto">ESCRIBINOS</Boton>
        </div>
      </div>
    );
  }

  if (estado !== "verificado") {
    return (
      <div className="mx-auto flex max-w-[620px] flex-col gap-6 py-16">
        <span className="flex size-14 items-center justify-center bg-chip">
          <IconCandado className="text-muted-2" size={26} />
        </span>
        <h1 className="text-[30px] sm:text-[38px]">NO PODÉS RESERVAR TODAVÍA</h1>
        <p className="text-[16px] leading-[1.6] text-muted-2">
          La reserva de un serial está reservada a titulares con permiso vigente verificado. Es lo
          que exige el Decreto 1417 de 2021, y no lo saltamos ni con abono.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Boton href="/verificacion">VERIFICAR MI PERMISO</Boton>
          <Boton href="/catalogo" variante="secundario">
            Volver al catálogo
          </Boton>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-9 py-10">
      <div className="flex flex-col gap-2.5">
        <h1 className="text-[32px] sm:text-[40px]">CONFIRMAR RESERVA</h1>
        <p className="text-[15.5px] text-muted-3">
          Apartás el serial con un abono. El saldo y la entrega se cierran presencialmente.
        </p>
      </div>

      <div className="flex flex-col gap-9 lg:flex-row">
        <div className="flex grow flex-col gap-7">
          <div className="flex items-start gap-3 border border-ok-bg bg-ok-band p-4 sm:px-5">
            <IconCheckCirculo className="mt-0.5 shrink-0 text-ok" size={17} />
            <span className="text-[14.5px] text-ok-ink">
              Permiso de tenencia N.º [NÚMERO] verificado · vigente hasta [FECHA]
            </span>
          </div>

          <Seccion n={1} titulo="Punto y fecha de entrega">
            <div className="flex flex-col gap-2.5">
              {(
                [
                  {
                    id: "tienda" as Entrega,
                    titulo: `Tienda Fierros Cali · ${pendiente(site.direccion, "DIRECCIÓN PENDIENTE")}`,
                    nota: `${site.horario} · entrega con acta el mismo día`,
                    costo: "SIN COSTO",
                    costoClase: "text-ok",
                  },
                  {
                    id: "jornada" as Entrega,
                    titulo: "Jornada de entrega en Palmira",
                    nota: "Segundo sábado de cada mes · cupo limitado",
                    costo: "$ [COSTO]",
                    costoClase: "text-muted-3",
                  },
                ]
              ).map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={entrega === o.id}
                  onClick={() => setEntrega(o.id)}
                  className={`flex items-center gap-4 p-5 text-left transition-colors ${
                    entrega === o.id
                      ? "border border-accent bg-amber-panel"
                      : "border border-line-3 bg-surface-2 hover:border-line-5"
                  }`}
                >
                  <span
                    className={`size-[17px] shrink-0 rounded-full ${
                      entrega === o.id ? "border-[5px] border-accent" : "border border-line-5"
                    }`}
                  />
                  <span className="flex grow flex-col gap-1">
                    <span
                      className={`text-[15px] font-bold sm:text-[15.5px] ${entrega === o.id ? "" : "text-muted"}`}
                    >
                      {o.titulo}
                    </span>
                    <span className="text-[13.5px] text-muted-3">{o.nota}</span>
                  </span>
                  <span className={`shrink-0 font-mono text-[13px] ${o.costoClase}`}>{o.costo}</span>
                </button>
              ))}

              <div className="flex items-center gap-4 border border-dashed border-line-4 bg-surface p-5 opacity-60">
                <span className="size-[17px] shrink-0 rounded-full border border-line-4" />
                <span className="flex flex-col gap-1">
                  <span className="text-[15px] font-bold text-dim sm:text-[15.5px]">
                    Envío a domicilio
                  </span>
                  <span className="text-[13.5px] text-dim-2">
                    No disponible: la ley exige entrega presencial al titular
                  </span>
                </span>
              </div>
            </div>
          </Seccion>

          <Seccion n={2} titulo="Abono de reserva">
            <div className="grid gap-2.5 sm:grid-cols-3">
              {PAGOS.map(({ id, label, nota, Icono }) => (
                <button
                  key={id}
                  type="button"
                  aria-pressed={pago === id}
                  onClick={() => setPago(id)}
                  className={`flex flex-col gap-2.5 p-5 text-left transition-colors ${
                    pago === id
                      ? "border border-accent bg-amber-panel"
                      : "border border-line-3 bg-surface-2 hover:border-line-5"
                  }`}
                >
                  <Icono className={pago === id ? "text-accent" : "text-dim"} />
                  <span className={`text-[14.5px] font-bold ${pago === id ? "" : "text-muted"}`}>
                    {label}
                  </span>
                  <span className="text-[12.5px] text-muted-3">{nota}</span>
                </button>
              ))}
            </div>
          </Seccion>

          <Seccion n={3} titulo="Condiciones de entrega">
            <div className="flex flex-col gap-3.5 border-l-[3px] border-danger bg-surface p-5 sm:p-6">
              {CONDICIONES.map((c, i) => (
                <label key={c} className="flex cursor-pointer gap-3">
                  <input
                    type="checkbox"
                    checked={acepta[i]}
                    onChange={(e) =>
                      setAcepta((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))
                    }
                    className="sr-only"
                  />
                  <span
                    className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center ${
                      acepta[i] ? "bg-accent text-bg" : "border border-line-5"
                    }`}
                  >
                    {acepta[i] && <IconCheck />}
                  </span>
                  <span
                    className={`text-[14.5px] leading-[1.5] ${acepta[i] ? "text-ink-3" : "text-muted"}`}
                  >
                    {c}
                  </span>
                </label>
              ))}
            </div>
          </Seccion>
        </div>

        {/* Resumen */}
        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[380px]">
          <div className="flex flex-col border border-line-2 bg-surface">
            <h2 className="border-b border-line-2 bg-surface-2 px-[22px] py-[18px] text-[16px] font-bold">
              Tu reserva
            </h2>

            <div className="flex gap-4 border-b border-chip p-[22px]">
              <span className="w-24 shrink-0 bg-surface-3 p-2.5">
                <FotoProducto
                  imagenes={producto.imagenes}
                  tipo={producto.tipo}
                  alt={producto.nombre}
                  strokeWidth={5}
                  sizes="96px"
                  className="w-full text-dim-2"
                />
              </span>
              <span className="flex flex-col gap-1.5">
                <Link href={`/producto/${producto.slug}`} className="text-[16px] font-bold">
                  {producto.nombre}
                </Link>
                <span className="text-[13.5px] text-muted-3">
                  {producto.calibre} · {producto.capacidad}
                </span>
                {serial && (
                  <span className="self-start">
                    <Chip>SERIAL {serial}</Chip>
                  </span>
                )}
              </span>
            </div>

            <dl className="flex flex-col gap-3 border-b border-chip p-[22px]">
              {[
                ["Valor del arma", precio(producto.precio)],
                ["Marcación y registro", precio(null, "VALOR")],
                ["Entrega en tienda", entrega === "tienda" ? "$ 0" : "$ [COSTO]"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-3">
                  <dt className="text-[14.5px] text-muted-3">{k}</dt>
                  <dd
                    className={`font-mono text-[14.5px] ${
                      v === "$ 0" ? "text-ok" : ""
                    }`}
                  >
                    {v}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="flex flex-col gap-3.5 p-[22px]">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-[15px] font-semibold text-muted">Total</span>
                <span className="font-mono text-[20px] font-semibold">{precio(null, "TOTAL")}</span>
              </div>
              <div className="flex items-baseline justify-between gap-3 bg-amber-panel px-4 py-3.5">
                <span className="text-[15px] font-bold">Pagás ahora</span>
                <span className="font-mono text-[24px] font-semibold text-accent">
                  {precio(producto.abono, "ABONO")}
                </span>
              </div>
              <p className="text-[13px] leading-[1.5] text-muted-3">
                El saldo de {precio(null, "SALDO")} se paga en tienda al momento de la entrega.
              </p>
            </div>
          </div>

          <Boton
            className="h-14 disabled:cursor-not-allowed disabled:opacity-40"
            disabled={!todas}
            onClick={() => {}}
          >
            PAGAR ABONO Y RESERVAR
          </Boton>
          {!todas && (
            <p className="text-[13px] text-dim">
              Marcá las tres condiciones de entrega para continuar.
            </p>
          )}

          <div className="flex gap-3 bg-surface-2 p-4 sm:px-[18px]">
            <IconInfo className="mt-0.5 shrink-0 text-dim" />
            <p className="text-[12.5px] leading-[1.55] text-dim">
              El pago del abono no transfiere la propiedad del arma. La venta se perfecciona en el
              punto de entrega, tras validar de nuevo tu documentación.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
}
