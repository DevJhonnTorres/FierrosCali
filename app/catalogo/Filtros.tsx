"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { TIPOS, type Estado, type Producto, type Tipo } from "@/lib/products";
import { usePermiso } from "@/components/PermisoProvider";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { IconCheck, IconCheckCirculo, IconChevron } from "@/components/Icons";

type Orden = "recientes" | "nombre" | "capacidad";

const ORDENES: { id: Orden; label: string }[] = [
  { id: "recientes", label: "Más recientes" },
  { id: "nombre", label: "Nombre A–Z" },
  { id: "capacidad", label: "Mayor capacidad" },
];

const DISPONIBILIDAD: { id: Estado; label: string }[] = [
  { id: "bodega", label: "En bodega Cali" },
  { id: "pedido", label: "Sobre pedido" },
];

function Casilla({
  activa,
  label,
  conteo,
  onClick,
}: {
  activa: boolean;
  label: string;
  conteo?: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activa}
      className="flex min-h-[36px] w-full items-center gap-3 text-left"
    >
      <span
        className={`flex size-[17px] shrink-0 items-center justify-center ${
          activa ? "bg-accent text-bg" : "border border-line-5"
        }`}
      >
        {activa && <IconCheck />}
      </span>
      <span className={`text-[14.5px] font-medium ${activa ? "text-ink" : "text-muted"}`}>
        {label}
      </span>
      {conteo != null && (
        <span className="ml-auto font-mono text-[12.5px] text-dim-2">{conteo}</span>
      )}
    </button>
  );
}

export function Filtros({ productos }: { productos: Producto[] }) {
  const { estado: permiso } = usePermiso();
  const calibres_ = useMemo(() => [...new Set(productos.map((p) => p.calibre))].filter(Boolean), [productos]);
  const marcas_ = useMemo(() => [...new Set(productos.map((p) => p.marca))].filter(Boolean), [productos]);
  const contarPorTipo = (t: Tipo) => productos.filter((p) => p.tipo === t).length;
  const contarPorMarca = (m: string) => productos.filter((p) => p.marca === m).length;
  const [tipos, setTipos] = useState<Tipo[]>([]);
  const [calibres, setCalibres] = useState<string[]>([]);
  const [marcas, setMarcas] = useState<string[]>([]);
  const [estados, setEstados] = useState<Estado[]>([]);
  const [orden, setOrden] = useState<Orden>("recientes");
  const [panelAbierto, setPanelAbierto] = useState(false);

  const alternar = <T,>(lista: T[], set: (v: T[]) => void, valor: T) =>
    set(lista.includes(valor) ? lista.filter((v) => v !== valor) : [...lista, valor]);

  const filtrados = useMemo(() => {
    const out = productos.filter(
      (p) =>
        (!tipos.length || tipos.includes(p.tipo)) &&
        (!calibres.length || calibres.includes(p.calibre)) &&
        (!marcas.length || marcas.includes(p.marca)) &&
        (!estados.length || estados.includes(p.estado)),
    );
    if (orden === "nombre") out.sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
    if (orden === "capacidad")
      out.sort((a, b) => parseInt(b.capacidad) - parseInt(a.capacidad));
    return out;
  }, [productos, tipos, calibres, marcas, estados, orden]);

  const activos = tipos.length + calibres.length + marcas.length + estados.length;

  const panel = (
    <div className="flex flex-col gap-7">
      <fieldset className="flex flex-col gap-3.5">
        <legend className="eyebrow text-[11.5px] text-dim-2">Tipo</legend>
        <div className="flex flex-col gap-1">
          {TIPOS.filter((t) => contarPorTipo(t.id) > 0).map((t) => (
            <Casilla
              key={t.id}
              activa={tipos.includes(t.id)}
              label={t.label}
              conteo={contarPorTipo(t.id)}
              onClick={() => alternar(tipos, setTipos, t.id)}
            />
          ))}
        </div>
      </fieldset>

      <div className="h-px bg-line" />

      <fieldset className="flex flex-col gap-3.5">
        <legend className="eyebrow text-[11.5px] text-dim-2">Calibre</legend>
        <div className="flex flex-wrap gap-2">
          {calibres_.map((c) => {
            const activo = calibres.includes(c);
            return (
              <button
                key={c}
                type="button"
                aria-pressed={activo}
                onClick={() => alternar(calibres, setCalibres, c)}
                className={`px-3 py-2.5 font-mono text-[12.5px] transition-colors ${
                  activo
                    ? "bg-accent font-semibold text-bg"
                    : "border border-line-3 bg-surface-2 text-muted hover:border-line-5"
                }`}
              >
                {c}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="h-px bg-line" />

      <fieldset className="flex flex-col gap-3.5">
        <legend className="eyebrow text-[11.5px] text-dim-2">Marca</legend>
        <div className="flex flex-col gap-1">
          {marcas_.map((m) => (
            <Casilla
              key={m}
              activa={marcas.includes(m)}
              label={m}
              conteo={contarPorMarca(m)}
              onClick={() => alternar(marcas, setMarcas, m)}
            />
          ))}
        </div>
      </fieldset>

      <div className="h-px bg-line" />

      <fieldset className="flex flex-col gap-3.5">
        <legend className="eyebrow text-[11.5px] text-dim-2">Disponibilidad</legend>
        <div className="flex flex-col gap-1">
          {DISPONIBILIDAD.map((d) => (
            <Casilla
              key={d.id}
              activa={estados.includes(d.id)}
              label={d.label}
              onClick={() => alternar(estados, setEstados, d.id)}
            />
          ))}
        </div>
      </fieldset>

      {activos > 0 && (
        <button
          type="button"
          onClick={() => {
            setTipos([]);
            setCalibres([]);
            setMarcas([]);
            setEstados([]);
          }}
          className="self-start font-mono text-[12.5px] text-accent underline underline-offset-4"
        >
          Limpiar {activos} filtro{activos > 1 ? "s" : ""}
        </button>
      )}

      {permiso === "verificado" && (
        <div className="flex flex-col gap-2.5 border-l-[3px] border-accent bg-surface-2 p-5">
          <span className="text-[14.5px] font-bold">Tu permiso vence pronto</span>
          <p className="text-[13.5px] leading-[1.5] text-muted-3">
            Vigente hasta [FECHA]. Renuévalo antes para que no se te caiga la reserva.
          </p>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex flex-col gap-8 py-9 lg:flex-row lg:gap-10">
      {/* Filtros escritorio */}
      <aside className="hidden w-[264px] shrink-0 lg:block">{panel}</aside>

      {/* Filtros móvil */}
      <div className="lg:hidden">
        <button
          type="button"
          onClick={() => setPanelAbierto((v) => !v)}
          aria-expanded={panelAbierto}
          className="flex min-h-[48px] w-full items-center justify-between border border-line-3 bg-surface-2 px-4"
        >
          <span className="text-[14.5px] font-semibold">
            Filtros {activos > 0 && <span className="text-accent">({activos})</span>}
          </span>
          <IconChevron
            className={`text-dim transition-transform ${panelAbierto ? "rotate-180" : ""}`}
          />
        </button>
        {panelAbierto && <div className="border-x border-b border-line-3 p-4">{panel}</div>}
      </div>

      <div className="flex grow flex-col gap-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <span className="text-[14.5px] text-muted-3">
            {filtrados.length} de {productos.length} modelos
          </span>
          <label className="flex items-center gap-3">
            <span className="eyebrow shrink-0 text-[11.5px] text-dim-2">Ordenar por</span>
            <span className="relative flex">
              <select
                value={orden}
                onChange={(e) => setOrden(e.target.value as Orden)}
                className="h-[46px] appearance-none border border-line-3 bg-surface-2 pl-4 pr-11 text-[14.5px] font-semibold text-ink"
              >
                {ORDENES.map((o) => (
                  <option key={o.id} value={o.id} className="bg-surface-2">
                    {o.label}
                  </option>
                ))}
              </select>
              <IconChevron className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-dim" />
            </span>
          </label>
        </div>

        {permiso === "verificado" && (
          <div className="flex items-start gap-2.5 border border-ok-bg bg-ok-band p-4">
            <IconCheckCirculo className="mt-0.5 shrink-0 text-ok" />
            <span className="text-[14px] text-ok-ink">
              Permiso verificado el [FECHA]. Ya ves precios, existencias y seriales disponibles.
            </span>
          </div>
        )}

        {permiso !== "verificado" && (
          <div className="flex flex-col items-start gap-3 border border-dashed border-line-dash bg-surface-2 p-5 sm:flex-row sm:items-center sm:justify-between">
            <span className="text-[14.5px] text-muted">
              Los precios se abren cuando verifiquemos tu permiso del DCCA.
            </span>
            <Link
              href="/verificacion"
              className="shrink-0 font-mono text-[12.5px] font-semibold text-accent underline underline-offset-4"
            >
              VERIFICAR AHORA
            </Link>
          </div>
        )}

        {filtrados.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {filtrados.map((p) => (
              <TarjetaProducto key={p.slug} producto={p} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-start gap-3 border border-line-2 bg-surface p-8">
            <span className="text-[17px] font-bold">Ningún modelo coincide</span>
            <p className="text-[14.5px] text-muted-3">
              Probá quitando filtros, o escribinos y lo conseguimos sobre pedido.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
