import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProducto, getProductos } from "@/lib/catalogo";
import { FotoProducto } from "@/components/FotoProducto";
import { Contenedor, Migas } from "@/components/ui";
import { IconAlerta, IconChevron, IconEscudo } from "@/components/Icons";
import { PanelCompra } from "./PanelCompra";

export function generateStaticParams() {
  return getProductos().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProducto(slug);
  if (!p) return { title: "Modelo no encontrado" };
  return { title: p.nombre, description: p.descripcion };
}

const VISTAS = ["LATERAL", "SUPERIOR", "CULATA", "SERIAL", "ESTUCHE"];

const ACORDEON = ["Munición compatible", "Garantía y mantenimiento", "Marco legal de la tenencia"];

export default async function ProductoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const producto = getProducto(slug);
  if (!producto) notFound();
  const tieneFotos = producto.imagenes.length > 0;

  const ficha: [string, string][] = [
    ["Calibre", producto.calibre],
    ["Capacidad", producto.capacidad],
    ["Sistema", producto.sistema],
    ["Material", producto.material],
    ["Peso", producto.peso],
    ["Longitud total", producto.longitud],
    ["Acabado", producto.acabado],
    ["Incluye", producto.incluye],
  ];

  const etiquetaEstado =
    producto.estado === "bodega"
      ? { texto: `${producto.existencias} EN BODEGA CALI`, clase: "bg-ok-bg text-ok" }
      : producto.estado === "pedido"
        ? { texto: "SOBRE PEDIDO", clase: "bg-warn-bg text-warn" }
        : { texto: "AGOTADO", clase: "bg-bad-bg text-bad" };

  return (
    <Contenedor className="pb-14">
      <div className="pt-5.5">
        <Migas
          items={[
            { href: "/", label: "Inicio" },
            { href: "/catalogo", label: "Traumáticas" },
            { label: producto.nombre },
          ]}
        />
      </div>

      <div className="flex flex-col gap-10 pt-7 lg:flex-row lg:gap-12">
        {/* Galería y ficha */}
        <div className="flex flex-col gap-3.5 lg:w-[700px]">
          <figure className="flex flex-col border border-line-2 bg-surface p-6 sm:p-10">
            <figcaption className="flex justify-between gap-4 border-b border-dashed border-line-4 pb-5">
              <span className="eyebrow text-[11px] text-dim-2 sm:text-[11.5px]">
                {tieneFotos ? "Foto del ejemplar" : "Esquema · foto pendiente"}
              </span>
              <span className="font-mono text-[11px] text-dim-2 sm:text-[11.5px]">
                VISTA LATERAL DERECHA
              </span>
            </figcaption>
            <FotoProducto
              imagenes={producto.imagenes}
              tipo={producto.tipo}
              alt={producto.nombre}
              cota
              prioridad
              sizes="(max-width: 1024px) 100vw, 620px"
              className="w-full py-6 text-dim"
            />
            <span className="text-center font-mono text-[11.5px] text-dim-2">
              {producto.longitud}
            </span>
          </figure>

          {tieneFotos ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {producto.imagenes.map((url, i) => (
                <span
                  key={url}
                  className={`relative h-[78px] w-24 shrink-0 overflow-hidden bg-surface-3 ${
                    i === 0 ? "border border-accent" : "border border-line-2"
                  }`}
                >
                  <Image
                    src={url}
                    alt={`${producto.nombre}, foto ${i + 1}`}
                    fill
                    sizes="96px"
                    className="object-contain"
                  />
                </span>
              ))}
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {VISTAS.map((v, i) => (
                <span
                  key={v}
                  className={`flex h-[78px] w-24 shrink-0 items-center justify-center bg-surface-3 font-mono text-[10.5px] ${
                    i === 0 ? "border border-accent text-muted-3" : "border border-line-2 text-dim-2"
                  }`}
                >
                  {v}
                </span>
              ))}
            </div>
          )}

          <div className="mt-5 flex flex-col border border-line-2">
            <h2 className="border-b border-line-2 bg-surface-2 px-6 py-[18px] text-[16px] font-bold">
              Ficha técnica
            </h2>
            <dl>
              {ficha.map(([k, v], i) => (
                <div
                  key={k}
                  className={`flex flex-wrap justify-between gap-3 px-6 py-[15px] ${
                    i < ficha.length - 1 ? "border-b border-chip" : ""
                  } ${i % 2 === 1 ? "bg-surface" : ""}`}
                >
                  <dt className="text-[14.5px] text-muted-3">{k}</dt>
                  <dd className="font-mono text-[14px]">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        {/* Compra */}
        <div className="flex grow flex-col gap-6">
          <div className="flex flex-col gap-3.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <span
                className={`px-2.5 py-1.5 font-mono text-[11px] tracking-[0.08em] ${etiquetaEstado.clase}`}
              >
                {etiquetaEstado.texto}
              </span>
              <span className="font-mono text-[11.5px] text-dim-2">SKU {producto.sku}</span>
            </div>
            <h1 className="text-[34px] sm:text-[42px]">{producto.nombre.toUpperCase()}</h1>
            <p className="text-[15.5px] leading-[1.55] text-muted-2 sm:text-[16px]">
              {producto.descripcion}
            </p>
          </div>

          <div className="h-px bg-line" />

          <PanelCompra producto={producto} />

          <section className="flex flex-col gap-3.5 border-l-[3px] border-accent bg-amber-panel p-5 sm:p-[22px]">
            <h2 className="flex items-center gap-2.5 text-[15px] font-bold">
              <IconEscudo className="text-accent" />
              Cómo se entrega
            </h2>
            <ul className="flex flex-col gap-2.5">
              {[
                "Únicamente al titular del permiso, en el punto de venta, con cédula y permiso originales.",
                "No hay envío a domicilio ni entrega a terceros, ni con autorización firmada.",
                "Se firma acta de entrega y se reporta el traspaso del serial.",
              ].map((t) => (
                <li key={t} className="text-[14px] leading-[1.5] text-muted">
                  {t}
                </li>
              ))}
            </ul>
          </section>

          <div className="flex flex-col border border-line-2">
            {ACORDEON.map((t, i) => (
              <button
                key={t}
                type="button"
                className={`flex min-h-[54px] items-center justify-between gap-4 px-5 text-left ${
                  i < ACORDEON.length - 1 ? "border-b border-line-2" : ""
                }`}
              >
                <span className="text-[14.5px] font-semibold">{t}</span>
                <IconChevron className="shrink-0 text-dim" />
              </button>
            ))}
          </div>

          <div className="flex gap-3 bg-surface-2 p-4 sm:px-[18px]">
            <IconAlerta className="mt-0.5 shrink-0 text-danger" size={17} />
            <p className="text-[13px] leading-[1.55] text-muted-3">
              Modificar, recargar o convertir un arma traumática es delito. Portarla sin el permiso
              correspondiente acarrea incautación y sanción penal.
            </p>
          </div>
        </div>
      </div>
    </Contenedor>
  );
}
