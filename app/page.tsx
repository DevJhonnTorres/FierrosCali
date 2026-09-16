import Link from "next/link";
import { getProductos } from "@/lib/catalogo";
import { pendiente, site } from "@/lib/site";
import { Schematic } from "@/components/Schematic";
import { TarjetaProducto } from "@/components/TarjetaProducto";
import { Boton, Chip, Contenedor } from "@/components/ui";
import { IconFlecha } from "@/components/Icons";

const PASOS = [
  {
    n: "01",
    titulo: "Verificás tu permiso",
    texto: "Subís cédula y permiso del DCCA. Lo validamos en menos de 24 horas hábiles.",
  },
  {
    n: "02",
    titulo: "Se abren los precios",
    texto: "Tu cuenta queda habilitada y ves valores, existencias y seriales disponibles.",
  },
  {
    n: "03",
    titulo: "Reservás el fierro",
    texto: "Apartás el serial con un abono. No hay pago total en línea: se cierra en tienda.",
  },
  {
    n: "04",
    titulo: "Entrega con acta",
    texto: "Solo al titular, con documento original. Firmás acta y queda el registro.",
  },
];

const REQUISITOS = [
  "Cédula de ciudadanía vigente, mayor de 18 años",
  "Certificado de antecedentes judiciales y disciplinarios",
  "Examen psicofísico en centro autorizado",
  "Justificación de la necesidad del arma",
  "Pago de derechos ante el DCCA",
];

export const dynamic = "force-dynamic";

export default async function Home() {
  const productos = await getProductos();
  const destacados = productos.slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-line bg-[radial-gradient(1100px_520px_at_74%_22%,#241f1a_0%,#141312_62%)]">
        <div className="hero-grain pointer-events-none absolute inset-0 opacity-55" aria-hidden />
        <Contenedor className="relative flex flex-col gap-12 py-14 lg:flex-row lg:gap-14 lg:py-[76px]">
          <div className="flex flex-col gap-7 lg:w-[620px] lg:pt-4">
            <div className="flex items-center gap-3">
              <span className="h-[3px] w-10 bg-accent" />
              <span className="eyebrow text-[12.5px] text-accent">Cali · Valle del Cauca</span>
            </div>
            <h1 className="text-[42px] leading-[0.98] sm:text-[58px] lg:text-[76px]">
              DEFENSA
              <br />
              PERSONAL,
              <br />
              HECHA LEGAL.
            </h1>
            <p className="max-w-[520px] text-[16.5px] leading-[1.55] text-muted sm:text-[18.5px]">
              Armas traumáticas marcadas y registradas, vendidas únicamente a titulares con permiso
              vigente. Te acompañamos el trámite completo ante el Departamento Control Comercio de
              Armas.
            </p>
            <div className="flex flex-col gap-3.5 pt-1.5 sm:flex-row">
              <Boton href="/catalogo" className="h-14">
                VER CATÁLOGO
                <IconFlecha />
              </Boton>
              <Boton href="/tramite" variante="secundario" className="h-14">
                ¿Cómo saco mi permiso?
              </Boton>
            </div>
            <dl className="mt-2.5 grid grid-cols-1 gap-x-7 gap-y-4 border-t border-line-2 pt-[18px] sm:grid-cols-3">
              {[
                ["Marcación", "Serial grabado y reportado"],
                ["Entrega", "Solo al titular, con acta"],
                ["Cobertura", site.cobertura.join(", ")],
              ].map(([k, v]) => (
                <div key={k} className="flex flex-col gap-1.5">
                  <dt className="eyebrow text-[12px] text-dim">{k}</dt>
                  <dd className="text-[14.5px] font-semibold text-ink-2">{v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="flex grow flex-col justify-center border border-line-3 bg-surface p-6 sm:p-[34px]">
            <div className="flex justify-between gap-4 border-b border-dashed border-line-4 pb-5">
              <span className="eyebrow text-[11px] text-dim-2 sm:text-[12px]">
                Esquema · foto pendiente
              </span>
              <span className="font-mono text-[11px] text-dim-2 sm:text-[12px]">REF-001</span>
            </div>
            <Schematic variante="pistola" cota className="w-full py-6 text-dim-2" />
            <div className="flex flex-col gap-4 border-t border-dashed border-line-4 pt-[18px] sm:flex-row sm:items-end sm:justify-between">
              <div className="flex flex-col gap-1.5">
                <span className="text-[20px] font-bold">Zoraki 906</span>
                <span className="text-[14px] text-muted-3">Traumática semiautomática</span>
              </div>
              <div className="flex gap-2">
                <Chip>9 mm P.A.K.</Chip>
                <Chip>14+1</Chip>
              </div>
            </div>
          </div>
        </Contenedor>
      </section>

      {/* Cómo se compra */}
      <section className="border-b border-line bg-nav">
        <Contenedor className="py-14 lg:py-[62px]">
          <div className="flex flex-col gap-4 pb-9 lg:flex-row lg:items-end lg:justify-between">
            <h2 className="text-[28px] sm:text-[34px]">CÓMO SE COMPRA, PASO A PASO</h2>
            <p className="max-w-[360px] text-[14.5px] text-muted-3 lg:text-right">
              Sin permiso vigente no hay venta, ni precio a la vista. Así lo exige la norma y así lo
              hacemos.
            </p>
          </div>
          <ol className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {PASOS.map((p, i) => (
              <li
                key={p.n}
                className={`flex flex-col gap-3.5 border-t-[3px] bg-surface-2 p-6 ${
                  i === 0 ? "border-accent" : "border-line-4"
                }`}
              >
                <span
                  className={`font-mono text-[30px] font-semibold ${i === 0 ? "text-accent" : "text-dim-2"}`}
                >
                  {p.n}
                </span>
                <span className="text-[17px] font-bold">{p.titulo}</span>
                <p className="text-[14.5px] leading-[1.5] text-muted-3">{p.texto}</p>
              </li>
            ))}
          </ol>
        </Contenedor>
      </section>

      {/* Inventario */}
      <section className="border-b border-line">
        <Contenedor className="py-14 lg:py-[62px]">
          <div className="flex items-center gap-4 pb-8 sm:gap-[18px]">
            <h2 className="shrink-0 text-[28px] sm:text-[34px]">EN INVENTARIO</h2>
            <span className="hidden h-px grow bg-line-2 sm:block" />
            <Link
              href="/catalogo"
              className="ml-auto shrink-0 text-[14.5px] font-semibold text-accent transition-colors hover:text-accent-hi"
            >
              Ver los {productos.length} modelos
            </Link>
          </div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {destacados.map((p) => (
              <TarjetaProducto key={p.slug} producto={p} detalle />
            ))}
          </div>
        </Contenedor>
      </section>

      {/* Trámite */}
      <section className="border-b border-line bg-nav">
        <Contenedor className="flex flex-col gap-10 py-14 lg:flex-row lg:gap-14 lg:py-[66px]">
          <div className="flex flex-col gap-5 lg:w-[560px]">
            <span className="eyebrow text-[12.5px] text-accent">Acompañamiento</span>
            <h2 className="text-[32px] leading-[1.02] sm:text-[40px]">
              EL TRÁMITE, SIN
              <br />
              PEGARTE VUELTAS
            </h2>
            <p className="text-[15.5px] leading-[1.6] text-muted-2 sm:text-[16.5px]">
              Desde el 2021 la traumática cuenta como arma de fuego: necesitás permiso para tenencia
              o porte. Te armamos la carpeta, te decimos qué falta y te acompañamos hasta que salga.
            </p>
            <div className="flex flex-col gap-3.5 pt-2 sm:flex-row">
              <Boton href="/contacto">AGENDAR ASESORÍA</Boton>
              <Boton href="/tramite" variante="secundario">
                Ver requisitos
              </Boton>
            </div>
          </div>
          <ul className="flex grow flex-col border border-line-3">
            {REQUISITOS.map((r, i) => (
              <li
                key={r}
                className={`flex items-start gap-4 p-5 sm:items-center sm:px-[26px] ${
                  i < REQUISITOS.length - 1 ? "border-b border-line-3" : ""
                } ${i % 2 === 0 ? "bg-surface-2" : ""}`}
              >
                <span
                  className={`shrink-0 font-mono text-[12px] ${i === 0 ? "text-accent" : "text-dim-2"}`}
                >
                  REQ {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[15px] font-semibold sm:text-[15.5px]">{r}</span>
              </li>
            ))}
          </ul>
        </Contenedor>
      </section>

      {/* Confianza */}
      <section className="border-b border-line">
        <div className="mx-auto grid max-w-[1440px] gap-px bg-line sm:grid-cols-3">
          {site.stats.map((s) => (
            <div key={s.etiqueta} className="flex flex-col gap-2 bg-bg px-4 py-10 lg:px-14">
              <span className="font-mono text-[34px] font-semibold text-accent sm:text-[40px]">
                {pendiente(s.valor, "DATO")}
              </span>
              <span className="text-[15px] text-muted-3">{s.etiqueta}</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
