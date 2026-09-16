"use client";

import Link from "next/link";
import { useActionState, useRef, useState } from "react";
import type { Producto } from "@/lib/products";
import { guardarProducto, type EstadoFormulario } from "./acciones";
import { IconAlerta, IconCerrar, IconSubir } from "@/components/Icons";

const inicial: EstadoFormulario = {};

/** Una foto de la galería: ya publicada en el repo, o recién elegida. */
type Foto = { id: string; url?: string; nombre?: string; base64?: string; vista: string };

const LADO_MAXIMO = 1600;

/**
 * Reduce la foto en el navegador antes de mandarla.
 * Es lo que mantiene el repositorio liviano y el guardado por debajo del
 * límite de tamaño de las funciones serverless.
 */
async function redimensionar(archivo: File): Promise<string> {
  const bitmap = await createImageBitmap(archivo);
  const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
  const ancho = Math.round(bitmap.width * escala);
  const alto = Math.round(bitmap.height * escala);
  const lienzo = document.createElement("canvas");
  lienzo.width = ancho;
  lienzo.height = alto;
  const ctx = lienzo.getContext("2d");
  if (!ctx) throw new Error("El navegador no pudo procesar la imagen.");
  // Fondo blanco: al pasar a JPEG, lo transparente quedaría negro.
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, ancho, alto);
  ctx.drawImage(bitmap, 0, 0, ancho, alto);
  bitmap.close();
  return lienzo.toDataURL("image/jpeg", 0.85);
}

const entrada =
  "h-[50px] w-full border border-line-3 bg-surface-2 px-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none";
const area =
  "w-full resize-y border border-line-3 bg-surface-2 p-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none";

function Campo({
  etiqueta,
  pista,
  children,
}: {
  etiqueta: string;
  pista?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13.5px] font-semibold text-muted">{etiqueta}</span>
      {children}
      {pista && <span className="text-[12.5px] text-dim-2">{pista}</span>}
    </label>
  );
}

function Seccion({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="flex flex-col gap-4 border border-line-2 bg-surface p-5 sm:p-6">
      <h2 className="text-[17px] font-bold">{titulo}</h2>
      {children}
    </section>
  );
}

export function FormularioProducto({
  producto,
  puedeSubirFotos,
}: {
  producto?: Producto;
  puedeSubirFotos: boolean;
}) {
  const [estado, accion, pendiente] = useActionState(guardarProducto, inicial);
  const [fotos, setFotos] = useState<Foto[]>(
    () => (producto?.imagenes ?? []).map((url) => ({ id: url, url, vista: url })),
  );
  const [procesando, setProcesando] = useState(false);
  const [errorFoto, setErrorFoto] = useState<string | null>(null);
  const archivoRef = useRef<HTMLInputElement>(null);

  async function agregarArchivos(lista: FileList | null) {
    if (!lista?.length) return;
    setErrorFoto(null);
    setProcesando(true);
    try {
      const nuevas: Foto[] = [];
      for (const archivo of Array.from(lista)) {
        const base64 = await redimensionar(archivo);
        nuevas.push({
          id: `${archivo.name}-${Date.now()}-${nuevas.length}`,
          nombre: archivo.name,
          base64,
          vista: base64,
        });
      }
      setFotos((previas) => [...previas, ...nuevas]);
    } catch (e) {
      setErrorFoto(e instanceof Error ? e.message : "No se pudo procesar la foto.");
    } finally {
      setProcesando(false);
      if (archivoRef.current) archivoRef.current.value = "";
    }
  }

  const quitar = (id: string) => setFotos((p) => p.filter((f) => f.id !== id));
  const hacerPrincipal = (id: string) =>
    setFotos((p) => {
      const elegida = p.find((f) => f.id === id);
      return elegida ? [elegida, ...p.filter((f) => f.id !== id)] : p;
    });

  // Lo que viaja al servidor: el orden manda, la primera es la principal.
  const galeriaSerializada = JSON.stringify(
    fotos.map((f) => (f.url ? { url: f.url } : { nombre: f.nombre, base64: f.base64 })),
  );

  return (
    <form action={accion} className="flex flex-col gap-5">
      {producto && <input type="hidden" name="slugOriginal" value={producto.slug} />}
      <input type="hidden" name="fotos" value={galeriaSerializada} />

      <Seccion titulo="Identidad">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Nombre del modelo">
            <input required name="nombre" defaultValue={producto?.nombre} placeholder="Zoraki 906" className={entrada} />
          </Campo>
          <Campo etiqueta="Marca">
            <input name="marca" defaultValue={producto?.marca} placeholder="Zoraki" className={entrada} />
          </Campo>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Tipo">
            <select name="tipo" defaultValue={producto?.tipo ?? "semiautomatica"} className={entrada}>
              <option value="semiautomatica">Semiautomática</option>
              <option value="revolver">Revólver</option>
              <option value="subfusil">Subfusil de salva</option>
            </select>
          </Campo>
          <Campo etiqueta="SKU">
            <input name="sku" defaultValue={producto?.sku} placeholder="ZRK-906-NG" className={`${entrada} font-mono`} />
          </Campo>
        </div>
        <Campo etiqueta="Subtítulo" pista="La línea corta que aparece bajo el nombre en el catálogo.">
          <input name="subtitulo" defaultValue={producto?.subtitulo} placeholder="Semiautomática · zamak reforzado" className={entrada} />
        </Campo>
        <Campo etiqueta="Descripción" pista="Dos o tres frases. Es lo que se lee en la ficha del modelo.">
          <textarea name="descripcion" rows={4} defaultValue={producto?.descripcion} className={area} />
        </Campo>
        <Campo
          etiqueta="Dirección en la web"
          pista="Se calcula del nombre si lo dejás vacío. Cambiarla rompe los enlaces viejos."
        >
          <input name="slug" defaultValue={producto?.slug} placeholder="zoraki-906" className={`${entrada} font-mono`} />
        </Campo>
      </Seccion>

      <Seccion titulo="Fotos">
        {!puedeSubirFotos && (
          <div className="flex gap-3 border-l-[3px] border-warn bg-warn-bg/25 p-4">
            <IconAlerta className="mt-0.5 shrink-0 text-warn" size={16} />
            <p className="text-[13.5px] leading-[1.5] text-warn">
              Falta <span className="font-mono">FC_GITHUB_TOKEN</span>. Sin ese permiso no se puede
              escribir en el repositorio y el guardado va a fallar.
            </p>
          </div>
        )}

        {fotos.length > 0 && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {fotos.map((foto, i) => (
              <div key={foto.id} className="flex flex-col gap-2">
                <div
                  className={`relative aspect-[4/3] overflow-hidden bg-surface-3 ${
                    i === 0 ? "border-2 border-accent" : "border border-line-3"
                  }`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- la vista previa es un data: URL, que next/image no acepta */}
                  <img
                    src={foto.vista}
                    alt={`Foto ${i + 1}`}
                    className="absolute inset-0 size-full object-contain"
                  />
                  <button
                    type="button"
                    aria-label="Quitar foto"
                    onClick={() => quitar(foto.id)}
                    className="absolute right-1 top-1 flex size-7 items-center justify-center bg-bg/85 text-ink transition-colors hover:text-bad"
                  >
                    <IconCerrar size={15} />
                  </button>
                  {!foto.url && (
                    <span className="absolute bottom-1 left-1 bg-accent px-1.5 py-0.5 font-mono text-[9.5px] font-semibold uppercase text-bg">
                      Nueva
                    </span>
                  )}
                </div>
                {i === 0 ? (
                  <span className="text-center font-mono text-[10.5px] uppercase tracking-[0.1em] text-accent">
                    Principal
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => hacerPrincipal(foto.id)}
                    className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-dim-2 underline underline-offset-4 transition-colors hover:text-accent"
                  >
                    Hacer principal
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        <label
          className={`flex cursor-pointer items-center gap-3.5 border border-dashed p-5 transition-colors ${
            puedeSubirFotos ? "border-line-5 bg-surface-2 hover:border-accent" : "border-line-3 opacity-50"
          }`}
        >
          <input
            ref={archivoRef}
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/avif"
            disabled={!puedeSubirFotos || procesando}
            className="sr-only"
            onChange={(e) => agregarArchivos(e.target.files)}
          />
          <IconSubir className="shrink-0 text-dim" />
          <span className="flex flex-col gap-1">
            <span className="text-[14.5px] font-semibold text-muted">
              {procesando ? "Preparando…" : "Subir fotos del arma"}
            </span>
            <span className="font-mono text-[12px] text-dim-2">
              JPG, PNG o WebP · se reducen a {LADO_MAXIMO} px antes de guardarse
            </span>
          </span>
        </label>

        {errorFoto && (
          <p role="alert" className="text-[13.5px] text-bad">
            {errorFoto}
          </p>
        )}
      </Seccion>

      <Seccion titulo="Ficha técnica">
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Calibre">
            <input name="calibre" defaultValue={producto?.calibre} placeholder="9 mm P.A.K." className={entrada} />
          </Campo>
          <Campo etiqueta="Capacidad">
            <input name="capacidad" defaultValue={producto?.capacidad} placeholder="14 + 1" className={entrada} />
          </Campo>
          <Campo etiqueta="Sistema">
            <input name="sistema" defaultValue={producto?.sistema} placeholder="Semiautomático, doble acción" className={entrada} />
          </Campo>
          <Campo etiqueta="Material">
            <input name="material" defaultValue={producto?.material} placeholder="Zamak reforzado / acero" className={entrada} />
          </Campo>
          <Campo etiqueta="Peso">
            <input name="peso" defaultValue={producto?.peso} placeholder="660 g" className={entrada} />
          </Campo>
          <Campo etiqueta="Longitud total">
            <input name="longitud" defaultValue={producto?.longitud} placeholder="195 mm" className={entrada} />
          </Campo>
          <Campo etiqueta="Acabado">
            <input name="acabado" defaultValue={producto?.acabado} placeholder="Negro mate" className={entrada} />
          </Campo>
          <Campo etiqueta="Incluye">
            <input name="incluye" defaultValue={producto?.incluye} placeholder="Estuche, cargador, manual" className={entrada} />
          </Campo>
        </div>
      </Seccion>

      <Seccion titulo="Inventario y precio">
        <div className="grid gap-4 sm:grid-cols-3">
          <Campo etiqueta="Estado">
            <select name="estado" defaultValue={producto?.estado ?? "bodega"} className={entrada}>
              <option value="bodega">En bodega</option>
              <option value="pedido">Sobre pedido</option>
              <option value="agotado">Agotado</option>
            </select>
          </Campo>
          <Campo etiqueta="Unidades en bodega">
            <input
              name="existencias"
              type="number"
              min={0}
              defaultValue={producto?.existencias ?? 0}
              className={`${entrada} font-mono`}
            />
          </Campo>
          <Campo etiqueta="Precio en pesos" pista="Dejalo vacío y la tienda muestra [PRECIO].">
            <input
              name="precio"
              inputMode="numeric"
              defaultValue={producto?.precio ?? ""}
              placeholder="1200000"
              className={`${entrada} font-mono`}
            />
          </Campo>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo etiqueta="Abono de reserva" pista="Lo que se paga en línea para apartar el serial.">
            <input
              name="abono"
              inputMode="numeric"
              defaultValue={producto?.abono ?? ""}
              placeholder="200000"
              className={`${entrada} font-mono`}
            />
          </Campo>
          <Campo etiqueta="Seriales disponibles" pista="Uno por línea. Cada línea es una unidad reservable.">
            <textarea
              name="seriales"
              rows={4}
              defaultValue={producto?.seriales.join("\n")}
              placeholder={"·· 4471\n·· 4472"}
              className={`${area} font-mono`}
            />
          </Campo>
        </div>
      </Seccion>

      {estado.error && (
        <p role="alert" className="border-l-[3px] border-danger bg-surface px-4 py-3 text-[14px] text-bad">
          {estado.error}
        </p>
      )}

      <div className="flex flex-col gap-3 pb-4 sm:flex-row">
        <button
          disabled={pendiente || procesando}
          className="flex min-h-[52px] items-center justify-center bg-accent px-8 text-[15px] font-bold tracking-[0.02em] text-bg transition-colors hover:bg-accent-hi disabled:opacity-40"
        >
          {pendiente ? "GUARDANDO Y PUBLICANDO…" : producto ? "GUARDAR CAMBIOS" : "AGREGAR AL INVENTARIO"}
        </button>
        <Link
          href="/admin"
          className="flex min-h-[52px] items-center justify-center border border-line-5 px-6 text-[15px] font-semibold text-muted transition-colors hover:border-accent hover:text-accent"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
