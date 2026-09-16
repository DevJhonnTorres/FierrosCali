import type { Metadata } from "next";
import { Boton, Contenedor, Migas } from "@/components/ui";
import { IconAlerta } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Trámite del permiso",
  description:
    "Qué se necesita para sacar el permiso de tenencia o porte de un arma traumática en Colombia, y cómo te acompañamos.",
};

const REQUISITOS = [
  {
    titulo: "Cédula de ciudadanía vigente",
    detalle: "Mayor de 18 años. Original y copia de ambas caras.",
  },
  {
    titulo: "Antecedentes judiciales y disciplinarios",
    detalle: "Certificados vigentes de Policía, Procuraduría y Contraloría.",
  },
  {
    titulo: "Examen psicofísico",
    detalle: "En un centro autorizado. Incluye valoración médica y psicológica.",
  },
  {
    titulo: "Justificación de la necesidad",
    detalle: "Por qué necesitás el arma. Acá es donde se cae la mayoría de carpetas.",
  },
  {
    titulo: "Pago de derechos ante el DCCA",
    detalle: "El valor lo fija la autoridad y cambia cada año.",
  },
];

const PASOS = [
  {
    n: "01",
    titulo: "Diagnóstico",
    texto: "Revisamos tu caso y te decimos de frente si calificás o qué te falta antes de gastar.",
  },
  {
    n: "02",
    titulo: "Carpeta",
    texto: "Armamos el expediente completo y te agendamos el psicofísico donde corresponde.",
  },
  {
    n: "03",
    titulo: "Radicación",
    texto: "Se radica ante el DCCA y hacemos el seguimiento hasta que salga la respuesta.",
  },
  {
    n: "04",
    titulo: "Compra",
    texto: "Con el permiso en mano verificás tu cuenta y se te abre el catálogo con precios.",
  },
];

export default function TramitePage() {
  return (
    <>
      <section className="border-b border-line bg-nav">
        <Contenedor className="flex flex-col gap-6 py-12 lg:py-16">
          <Migas items={[{ href: "/", label: "Inicio" }, { label: "Trámite del permiso" }]} />
          <h1 className="text-[34px] leading-[1.02] sm:text-[52px]">
            SACAR EL PERMISO,
            <br />
            EXPLICADO SIN ROLLO
          </h1>
          <p className="max-w-[640px] text-[16px] leading-[1.6] text-muted-2 sm:text-[17px]">
            Desde el Decreto 1417 de 2021 las armas traumáticas se clasifican como armas de fuego.
            Eso significa que para tenerlas o portarlas necesitás permiso del Departamento Control
            Comercio de Armas, igual que con cualquier otra.
          </p>
          <div className="flex max-w-[640px] gap-3 border-l-[3px] border-danger bg-surface p-5">
            <IconAlerta className="mt-0.5 shrink-0 text-danger" size={17} />
            <p className="text-[14px] leading-[1.55] text-muted">
              Tener o portar una traumática sin permiso acarrea incautación y sanción penal. No hay
              excepción por ser &ldquo;menos letal&rdquo;.
            </p>
          </div>
        </Contenedor>
      </section>

      <section className="border-b border-line">
        <Contenedor className="py-12 lg:py-16">
          <h2 className="pb-8 text-[28px] sm:text-[34px]">QUÉ TE VAN A PEDIR</h2>
          <ol className="flex flex-col border border-line-3">
            {REQUISITOS.map((r, i) => (
              <li
                key={r.titulo}
                className={`flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:gap-6 sm:px-[26px] ${
                  i < REQUISITOS.length - 1 ? "border-b border-line-3" : ""
                } ${i % 2 === 0 ? "bg-surface-2" : ""}`}
              >
                <span
                  className={`shrink-0 font-mono text-[12px] ${i === 0 ? "text-accent" : "text-dim-2"}`}
                >
                  REQ {String(i + 1).padStart(2, "0")}
                </span>
                <span className="flex flex-col gap-1 sm:w-[340px] sm:shrink-0">
                  <span className="text-[15.5px] font-semibold">{r.titulo}</span>
                </span>
                <span className="text-[14.5px] leading-[1.5] text-muted-3">{r.detalle}</span>
              </li>
            ))}
          </ol>
        </Contenedor>
      </section>

      <section className="border-b border-line bg-nav">
        <Contenedor className="py-12 lg:py-16">
          <h2 className="pb-8 text-[28px] sm:text-[34px]">CÓMO TE ACOMPAÑAMOS</h2>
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
          <div className="flex flex-col gap-3 pt-9 sm:flex-row">
            <Boton href="/contacto">AGENDAR ASESORÍA</Boton>
            <Boton href="/verificacion" variante="secundario">
              Ya tengo permiso, verificarlo
            </Boton>
          </div>
        </Contenedor>
      </section>
    </>
  );
}
