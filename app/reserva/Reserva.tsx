"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState, useState } from "react";
import type { Producto } from "@/lib/products";
import { PUNTOS, formatearPesos } from "@/lib/pedidos";
import { precio } from "@/lib/site";
import { usePermiso } from "@/components/PermisoProvider";
import { FotoProducto } from "@/components/FotoProducto";
import { Boton, Chip } from "@/components/ui";
import { IconAlerta, IconCandado, IconCheck, IconCheckCirculo, IconInfo } from "@/components/Icons";
import { iniciarPago, type EstadoReserva } from "./acciones";

const CONDICIONES = [
  "Entiendo que el arma se entrega solo a mí, presentando cédula y permiso originales. No se entrega a terceros ni con poder.",
  "Entiendo que modificar o recargar el arma es delito, y que portarla sin permiso de porte acarrea incautación y sanción penal.",
  "Acepto que el abono no se devuelve si no me presento dentro de los 15 días de la reserva.",
];

const inicial: EstadoReserva = {};

const entrada =
  "h-[50px] w-full border bg-surface-2 px-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none";

function Campo({
  etiqueta,
  nombre,
  error,
  pista,
  children,
}: {
  etiqueta: string;
  nombre: string;
  error?: string;
  pista?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2" htmlFor={nombre}>
      <span className="text-[13.5px] font-semibold text-muted">{etiqueta}</span>
      {children}
      {error ? (
        <span role="alert" className="text-[12.5px] text-bad">
          {error}
        </span>
      ) : (
        pista && <span className="text-[12.5px] text-dim-2">{pista}</span>
      )}
    </label>
  );
}

function Seccion({ n, titulo, children }: { n: number; titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4">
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
  const { estado: permiso } = usePermiso();
  const [estado, accion, pendiente] = useActionState(iniciarPago, inicial);
  const [punto, setPunto] = useState<string>(PUNTOS[0].id);
  const [tipoPermiso, setTipoPermiso] = useState<"tenencia" | "porte">("tenencia");
  const [acepta, setAcepta] = useState([false, false, false]);

  const pedido = params.get("modelo");
  const producto = productos.find((p) => p.slug === pedido) ?? productos[0];
  const serial = params.get("serial") ?? producto?.seriales[0] ?? "";
  const todas = acepta.every(Boolean);
  const err = estado.campos ?? {};
  const borde = (c: string) => (err[c] ? "border-danger" : "border-line-3");

  if (!producto) {
    return (
      <div className="mx-auto flex max-w-[620px] flex-col gap-6 py-16">
        <h1 className="text-[30px] sm:text-[38px]">NO HAY NADA QUE RESERVAR</h1>
        <p className="text-[16px] leading-[1.6] text-muted-2">
          El catálogo está vacío por ahora. Escribinos y te decimos qué podemos conseguir.
        </p>
        <Boton href="/contacto">ESCRIBINOS</Boton>
      </div>
    );
  }

  if (permiso !== "verificado") {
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

  const abono = producto.abono != null ? formatearPesos(producto.abono * 100) : precio(null, "ABONO");

  return (
    <form action={accion} className="flex flex-col gap-9 py-10">
      <input type="hidden" name="slug" value={producto.slug} />
      <input type="hidden" name="serial" value={serial} />
      <input type="hidden" name="condiciones" value={todas ? "todas" : ""} />

      <div className="flex flex-col gap-2.5">
        <h1 className="text-[32px] sm:text-[40px]">CONFIRMAR RESERVA</h1>
        <p className="text-[15.5px] text-muted-3">
          Pagás el abono en línea y apartás el serial. El saldo y la entrega se cierran en persona.
        </p>
      </div>

      <div className="flex flex-col gap-9 lg:flex-row">
        <div className="flex grow flex-col gap-7">
          <Seccion n={1} titulo="Datos del titular">
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Nombre completo" nombre="nombre" error={err.nombre} pista="Como aparece en la cédula.">
                <input id="nombre" name="nombre" autoComplete="name" className={`${entrada} ${borde("nombre")}`} />
              </Campo>
              <Campo etiqueta="Cédula" nombre="cedula" error={err.cedula}>
                <input id="cedula" name="cedula" inputMode="numeric" placeholder="Sin puntos" className={`${entrada} ${borde("cedula")} font-mono`} />
              </Campo>
              <Campo etiqueta="Correo" nombre="correo" error={err.correo} pista="Ahí llega la confirmación.">
                <input id="correo" name="correo" type="email" autoComplete="email" className={`${entrada} ${borde("correo")}`} />
              </Campo>
              <Campo etiqueta="Celular" nombre="celular" error={err.celular}>
                <input id="celular" name="celular" type="tel" autoComplete="tel" placeholder="300 000 0000" className={`${entrada} ${borde("celular")}`} />
              </Campo>
            </div>

            <div className="flex flex-col gap-2">
              <span className="text-[13.5px] font-semibold text-muted">Tipo de permiso</span>
              <input type="hidden" name="tipoPermiso" value={tipoPermiso} />
              <div className="flex flex-wrap gap-2.5">
                {(["tenencia", "porte"] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    aria-pressed={tipoPermiso === t}
                    onClick={() => setTipoPermiso(t)}
                    className={`flex h-[50px] items-center gap-2.5 px-4 transition-colors sm:px-[18px] ${
                      tipoPermiso === t ? "border border-accent bg-amber-panel" : "border border-line-3 bg-surface-2"
                    }`}
                  >
                    <span className={`size-[15px] rounded-full ${tipoPermiso === t ? "border-4 border-accent" : "border border-line-5"}`} />
                    <span className={`text-[14.5px] font-semibold capitalize ${tipoPermiso === t ? "" : "text-muted"}`}>{t}</span>
                  </button>
                ))}
              </div>
            </div>
            <Campo etiqueta="Número del permiso" nombre="permiso" error={err.permiso}>
              <input id="permiso" name="permiso" placeholder="000-000-000000" className={`${entrada} ${borde("permiso")} font-mono`} />
            </Campo>
          </Seccion>

          <Seccion n={2} titulo="Datos de facturación">
            <div className="flex gap-3 bg-surface-2 p-4">
              <IconInfo className="mt-0.5 shrink-0 text-dim" />
              <p className="text-[13px] leading-[1.55] text-dim">
                Esta dirección es para la factura y el contacto. El arma no se envía: se retira en
                persona en el punto que elijas abajo.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <Campo etiqueta="Departamento" nombre="departamento" error={err.departamento}>
                <input id="departamento" name="departamento" defaultValue="Valle del Cauca" className={`${entrada} ${borde("departamento")}`} />
              </Campo>
              <Campo etiqueta="Ciudad" nombre="ciudad" error={err.ciudad}>
                <input id="ciudad" name="ciudad" defaultValue="Cali" autoComplete="address-level2" className={`${entrada} ${borde("ciudad")}`} />
              </Campo>
            </div>
            <Campo etiqueta="Dirección" nombre="direccion" error={err.direccion}>
              <input id="direccion" name="direccion" autoComplete="street-address" placeholder="Calle 00 # 00-00, apto 000" className={`${entrada} ${borde("direccion")}`} />
            </Campo>
          </Seccion>

          <Seccion n={3} titulo="Dónde retirás el arma">
            <input type="hidden" name="punto" value={punto} />
            <div className="flex flex-col gap-2.5">
              {PUNTOS.map((o) => (
                <button
                  key={o.id}
                  type="button"
                  aria-pressed={punto === o.id}
                  onClick={() => setPunto(o.id)}
                  className={`flex items-center gap-4 p-5 text-left transition-colors ${
                    punto === o.id ? "border border-accent bg-amber-panel" : "border border-line-3 bg-surface-2 hover:border-line-5"
                  }`}
                >
                  <span className={`size-[17px] shrink-0 rounded-full ${punto === o.id ? "border-[5px] border-accent" : "border border-line-5"}`} />
                  <span className="flex grow flex-col gap-1">
                    <span className={`text-[15px] font-bold sm:text-[15.5px] ${punto === o.id ? "" : "text-muted"}`}>{o.nombre}</span>
                    <span className="text-[13.5px] text-muted-3">{o.detalle}</span>
                  </span>
                </button>
              ))}
              <div className="flex items-center gap-4 border border-dashed border-line-4 bg-surface p-5 opacity-60">
                <span className="size-[17px] shrink-0 rounded-full border border-line-4" />
                <span className="flex flex-col gap-1">
                  <span className="text-[15px] font-bold text-dim sm:text-[15.5px]">Envío a domicilio</span>
                  <span className="text-[13.5px] text-dim-2">
                    No disponible: la ley exige entrega presencial al titular
                  </span>
                </span>
              </div>
            </div>
            {err.punto && (
              <span role="alert" className="text-[12.5px] text-bad">
                {err.punto}
              </span>
            )}
            <Campo etiqueta="Notas para el vendedor" nombre="notas" pista="Opcional. Horario que te sirve, dudas, lo que sea.">
              <textarea
                id="notas"
                name="notas"
                rows={3}
                className="w-full resize-y border border-line-3 bg-surface-2 p-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none"
              />
            </Campo>
          </Seccion>

          <Seccion n={4} titulo="Condiciones de entrega">
            <div className="flex flex-col gap-3.5 border-l-[3px] border-danger bg-surface p-5 sm:p-6">
              {CONDICIONES.map((c, i) => (
                <label key={c} className="flex cursor-pointer gap-3">
                  <input
                    type="checkbox"
                    checked={acepta[i]}
                    onChange={(e) => setAcepta((prev) => prev.map((v, j) => (j === i ? e.target.checked : v)))}
                    className="sr-only"
                  />
                  <span className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center ${acepta[i] ? "bg-accent text-bg" : "border border-line-5"}`}>
                    {acepta[i] && <IconCheck />}
                  </span>
                  <span className={`text-[14.5px] leading-[1.5] ${acepta[i] ? "text-ink-3" : "text-muted"}`}>{c}</span>
                </label>
              ))}
            </div>
          </Seccion>
        </div>

        <aside className="flex w-full shrink-0 flex-col gap-4 lg:w-[380px]">
          <div className="flex flex-col border border-line-2 bg-surface">
            <h2 className="border-b border-line-2 bg-surface-2 px-[22px] py-[18px] text-[16px] font-bold">Tu reserva</h2>
            <div className="flex gap-4 border-b border-chip p-[22px]">
              <span className="w-24 shrink-0 bg-surface-3 p-2.5">
                <FotoProducto imagenes={producto.imagenes} tipo={producto.tipo} alt={producto.nombre} strokeWidth={5} sizes="96px" className="w-full text-dim-2" />
              </span>
              <span className="flex flex-col gap-1.5">
                <Link href={`/producto/${producto.slug}`} className="text-[16px] font-bold">{producto.nombre}</Link>
                <span className="text-[13.5px] text-muted-3">{producto.calibre} · {producto.capacidad}</span>
                {serial && <span className="self-start"><Chip>SERIAL {serial}</Chip></span>}
              </span>
            </div>
            <dl className="flex flex-col gap-3 border-b border-chip p-[22px]">
              <div className="flex justify-between gap-3">
                <dt className="text-[14.5px] text-muted-3">Valor del arma</dt>
                <dd className="font-mono text-[14.5px]">{precio(producto.precio)}</dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-[14.5px] text-muted-3">Retiro en tienda</dt>
                <dd className="font-mono text-[14.5px] text-ok">$ 0</dd>
              </div>
            </dl>
            <div className="flex flex-col gap-3.5 p-[22px]">
              <div className="flex items-baseline justify-between gap-3 bg-amber-panel px-4 py-3.5">
                <span className="text-[15px] font-bold">Pagás ahora</span>
                <span className="font-mono text-[24px] font-semibold text-accent">{abono}</span>
              </div>
              <p className="text-[13px] leading-[1.5] text-muted-3">
                El saldo se paga en el punto de entrega, al recibir el arma.
              </p>
            </div>
          </div>

          {estado.error && (
            <p role="alert" className="flex gap-3 border-l-[3px] border-danger bg-surface px-4 py-3 text-[14px] text-bad">
              <IconAlerta className="mt-0.5 shrink-0" size={16} />
              <span>{estado.error}</span>
            </p>
          )}

          <button
            disabled={!todas || pendiente}
            className="flex min-h-[56px] items-center justify-center gap-2.5 bg-accent px-6 text-[15.5px] font-bold tracking-[0.02em] text-bg transition-colors hover:bg-accent-hi disabled:cursor-not-allowed disabled:opacity-40"
          >
            {pendiente ? "ABRIENDO EL PAGO…" : "PAGAR ABONO Y RESERVAR"}
          </button>
          {!todas && (
            <p className="text-[13px] text-dim">Marcá las tres condiciones de entrega para continuar.</p>
          )}

          <div className="flex gap-3 bg-surface-2 p-4 sm:px-[18px]">
            <IconCheckCirculo className="mt-0.5 shrink-0 text-dim" />
            <p className="text-[12.5px] leading-[1.55] text-dim">
              El pago del abono no transfiere la propiedad del arma. La venta se perfecciona en el
              punto de entrega, tras validar de nuevo tu documentación.
            </p>
          </div>
        </aside>
      </div>
    </form>
  );
}
