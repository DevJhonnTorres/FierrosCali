import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Boton, Contenedor, Migas } from "@/components/ui";
import { IconAlerta } from "@/components/Icons";

/**
 * Los textos legales no se redactan acá: los firma un abogado y comprometen
 * al negocio. Cada página lista qué debe cubrir el documento y queda marcada
 * como pendiente hasta que llegue el texto real.
 */
const DOCUMENTOS = {
  "decreto-1417": {
    titulo: "Decreto 1417 de 2021",
    resumen:
      "Norma que reclasificó las armas traumáticas como armas de fuego en Colombia y sometió su adquisición a permiso del DCCA.",
    puntos: [
      "Alcance de la norma y fecha de entrada en vigencia",
      "Clasificación de las armas traumáticas y qué permiso aplica a cada una",
      "Obligación de marcación y registro del serial",
      "Consecuencias de la tenencia o el porte sin permiso",
      "Enlace a la fuente oficial en el Gestor Normativo",
    ],
  },
  datos: {
    titulo: "Política de tratamiento de datos",
    resumen:
      "Cómo se recogen, guardan y eliminan la cédula, el permiso y los datos de contacto de quien se verifica.",
    puntos: [
      "Responsable del tratamiento, con NIT y datos de contacto",
      "Finalidad concreta de cada dato recogido en la verificación",
      "Tiempo de conservación y criterio de eliminación de los documentos",
      "Derechos del titular y canal para ejercerlos, conforme a la Ley 1581 de 2012",
      "Medidas de seguridad sobre los documentos cifrados",
    ],
  },
  reserva: {
    titulo: "Términos de reserva",
    resumen:
      "Qué implica el abono, cuánto dura la reserva de un serial y en qué casos no se devuelve.",
    puntos: [
      "Naturaleza del abono y que no transfiere propiedad del arma",
      "Vigencia de la reserva y qué pasa al vencerse",
      "Causales de devolución y de retención del abono",
      "Obligación de permiso vigente al momento de la entrega",
      "Condiciones de la entrega presencial y del acta",
    ],
  },
  devoluciones: {
    titulo: "Devoluciones",
    resumen:
      "Garantía, cambios y devoluciones sobre un producto cuya transferencia está registrada ante la autoridad.",
    puntos: [
      "Plazo y condiciones de la garantía legal",
      "Qué se puede devolver y qué no, dado el registro del serial",
      "Procedimiento de reversión del traspaso ante el DCCA",
      "Costos a cargo del comprador",
    ],
  },
} as const;

type Slug = keyof typeof DOCUMENTOS;

export function generateStaticParams() {
  return Object.keys(DOCUMENTOS).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const doc = DOCUMENTOS[slug as Slug];
  return doc ? { title: doc.titulo, description: doc.resumen } : { title: "Documento legal" };
}

export default async function LegalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const doc = DOCUMENTOS[slug as Slug];
  if (!doc) notFound();

  return (
    <Contenedor className="flex max-w-[760px] flex-col gap-8 py-12 lg:py-16">
      <Migas items={[{ href: "/", label: "Inicio" }, { label: doc.titulo }]} />
      <h1 className="text-[32px] sm:text-[42px]">{doc.titulo.toUpperCase()}</h1>
      <p className="text-[16px] leading-[1.6] text-muted-2">{doc.resumen}</p>

      <div className="flex gap-3 border-l-[3px] border-danger bg-surface p-5">
        <IconAlerta className="mt-0.5 shrink-0 text-danger" size={17} />
        <p className="text-[14px] leading-[1.55] text-muted">
          Texto pendiente. Este documento compromete legalmente al negocio, así que lo redacta y
          firma un abogado, no se genera automáticamente. Abajo queda lo que debe cubrir.
        </p>
      </div>

      <div className="flex flex-col gap-4">
        <h2 className="text-[20px] sm:text-[24px]">QUÉ DEBE CUBRIR</h2>
        <ul className="flex flex-col border border-line-3">
          {doc.puntos.map((p, i) => (
            <li
              key={p}
              className={`flex items-start gap-4 p-5 ${
                i < doc.puntos.length - 1 ? "border-b border-line-3" : ""
              } ${i % 2 === 0 ? "bg-surface-2" : ""}`}
            >
              <span className="shrink-0 pt-px font-mono text-[12px] text-dim-2">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="text-[14.5px] leading-[1.5]">{p}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <Boton href="/contacto" variante="secundario">
          Escribinos
        </Boton>
      </div>
    </Contenedor>
  );
}
