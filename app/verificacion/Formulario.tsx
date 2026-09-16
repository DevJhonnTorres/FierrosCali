"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { usePermiso } from "@/components/PermisoProvider";
import { Boton } from "@/components/ui";
import {
  IconCalendario,
  IconCandado,
  IconCheck,
  IconCheckCirculo,
  IconSubir,
} from "@/components/Icons";

type Tipo = "tenencia" | "porte";

const PASOS_SIGUIENTES = [
  "Revisamos los documentos en menos de 24 horas hábiles.",
  "Te llega un correo con el resultado y, si algo falta, qué corregir.",
  "La cuenta queda habilitada hasta la fecha de vencimiento del permiso.",
];

function Campo({
  etiqueta,
  children,
}: {
  etiqueta: string;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span className="text-[13.5px] font-semibold text-muted">{etiqueta}</span>
      {children}
    </label>
  );
}

const inputCn =
  "h-[50px] w-full border border-line-3 bg-surface-2 px-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none";

export function Formulario() {
  const router = useRouter();
  const { setEstado } = usePermiso();
  const [tipo, setTipo] = useState<Tipo>("tenencia");
  const [juramento, setJuramento] = useState(false);
  const [habeas, setHabeas] = useState(false);
  const [cedulaLista, setCedulaLista] = useState(false);
  const [permisoListo, setPermisoListo] = useState(false);
  const [enviando, setEnviando] = useState(false);

  const completo = juramento && habeas && cedulaLista && permisoListo;

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!completo || enviando) return;
    setEnviando(true);
    setEstado("en_revision");
    router.push("/verificacion/enviada");
  }

  return (
    <div className="flex flex-col gap-10 py-10 lg:flex-row lg:gap-10">
      <form onSubmit={enviar} className="flex grow flex-col gap-7">
        <div className="flex flex-col gap-3">
          <h1 className="text-[28px] sm:text-[34px]">VERIFICÁ TU PERMISO</h1>
          <p className="max-w-[560px] text-[15px] leading-[1.55] text-muted-2 sm:text-[15.5px]">
            Sin este paso no se muestran precios ni se puede reservar. Los datos se cotejan contra
            el permiso expedido por el Departamento Control Comercio de Armas.
          </p>
        </div>

        <fieldset className="flex flex-col gap-4">
          <legend className="eyebrow pb-3 text-[11.5px] text-dim-2">Titular</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Nombre completo">
              <input
                required
                name="nombre"
                autoComplete="name"
                placeholder="Como aparece en la cédula"
                className={inputCn}
              />
            </Campo>
            <Campo etiqueta="Cédula de ciudadanía">
              <input
                required
                name="cedula"
                inputMode="numeric"
                placeholder="Sin puntos ni espacios"
                className={`${inputCn} font-mono`}
              />
            </Campo>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Correo">
              <input
                required
                type="email"
                name="correo"
                autoComplete="email"
                placeholder="tucorreo@ejemplo.com"
                className={inputCn}
              />
            </Campo>
            <Campo etiqueta="Celular">
              <input
                required
                type="tel"
                name="celular"
                autoComplete="tel"
                placeholder="300 000 0000"
                className={inputCn}
              />
            </Campo>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-4">
          <legend className="eyebrow pb-3 text-[11.5px] text-dim-2">Permiso DCCA</legend>
          <div className="flex flex-col gap-2">
            <span className="text-[13.5px] font-semibold text-muted">Tipo de permiso</span>
            <div className="flex flex-wrap gap-2.5">
              {(["tenencia", "porte"] as Tipo[]).map((t) => (
                <button
                  key={t}
                  type="button"
                  aria-pressed={tipo === t}
                  onClick={() => setTipo(t)}
                  className={`flex h-[50px] items-center gap-2.5 px-4 transition-colors sm:px-[18px] ${
                    tipo === t
                      ? "border border-accent bg-amber-panel"
                      : "border border-line-3 bg-surface-2"
                  }`}
                >
                  <span
                    className={`size-[15px] rounded-full ${
                      tipo === t ? "border-4 border-accent" : "border border-line-5"
                    }`}
                  />
                  <span
                    className={`text-[14.5px] font-semibold capitalize ${tipo === t ? "" : "text-muted"}`}
                  >
                    {t}
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Campo etiqueta="Número de permiso">
              <input
                required
                name="permiso"
                placeholder="Ej. 000-000-000000"
                className={`${inputCn} font-mono`}
              />
            </Campo>
            <Campo etiqueta="Vigente hasta">
              <span className="relative flex">
                <input required type="date" name="vence" className={`${inputCn} font-mono pr-11`} />
                <IconCalendario className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-dim-2" />
              </span>
            </Campo>
          </div>
        </fieldset>

        <fieldset className="flex flex-col gap-3.5">
          <legend className="eyebrow pb-2 text-[11.5px] text-dim-2">Documentos</legend>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              {
                listo: cedulaLista,
                set: setCedulaLista,
                titulo: "Cédula, ambas caras",
                pista: "PDF o JPG, máx. 8 MB",
                archivo: "cedula-frente-respaldo.pdf",
              },
              {
                listo: permisoListo,
                set: setPermisoListo,
                titulo: "Permiso escaneado",
                pista: "PDF o JPG, máx. 8 MB",
                archivo: "permiso-dcca.pdf",
              },
            ].map((d) => (
              <label
                key={d.titulo}
                className={`flex cursor-pointer items-center gap-3.5 p-[18px] transition-colors ${
                  d.listo
                    ? "border border-ok-bg bg-ok-band"
                    : "border border-dashed border-line-5 bg-surface-2 hover:border-accent"
                }`}
              >
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  className="sr-only"
                  onChange={(e) => d.set(Boolean(e.target.files?.length))}
                />
                {d.listo ? (
                  <IconCheckCirculo className="shrink-0 text-ok" size={20} />
                ) : (
                  <IconSubir className="shrink-0 text-dim" />
                )}
                <span className="flex flex-col gap-1">
                  <span className={`text-[14.5px] font-semibold ${d.listo ? "" : "text-muted"}`}>
                    {d.titulo}
                  </span>
                  <span
                    className={`font-mono text-[12px] ${d.listo ? "text-ok" : "text-dim-2"}`}
                  >
                    {d.listo ? d.archivo : d.pista}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex flex-col gap-3.5 pt-1">
          {[
            {
              valor: juramento,
              set: setJuramento,
              texto:
                "Declaro bajo la gravedad de juramento que el permiso es mío, está vigente y no ha sido suspendido ni cancelado.",
            },
            {
              valor: habeas,
              set: setHabeas,
              texto:
                "Autorizo el tratamiento de mis datos personales y la consulta de mi permiso conforme a la Ley 1581 de 2012.",
            },
          ].map((c) => (
            <label key={c.texto} className="flex cursor-pointer gap-3">
              <input
                type="checkbox"
                checked={c.valor}
                onChange={(e) => c.set(e.target.checked)}
                className="sr-only"
              />
              <span
                className={`mt-0.5 flex size-[18px] shrink-0 items-center justify-center ${
                  c.valor ? "bg-accent text-bg" : "border border-line-5"
                }`}
              >
                {c.valor && <IconCheck />}
              </span>
              <span className="text-[14px] leading-[1.5] text-muted">{c.texto}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-col gap-3 pt-1.5 sm:flex-row">
          <Boton className="h-14 disabled:cursor-not-allowed disabled:opacity-40" disabled={!completo || enviando}>
            {enviando ? "ENVIANDO…" : "ENVIAR A VERIFICACIÓN"}
          </Boton>
          <Boton href="/catalogo" variante="secundario" className="h-14">
            Guardar y seguir después
          </Boton>
        </div>
        {!completo && (
          <p className="text-[13.5px] text-dim">
            Faltan los dos documentos y las dos autorizaciones para poder enviar.
          </p>
        )}
      </form>

      <aside className="flex w-full shrink-0 flex-col gap-4.5 lg:w-[340px]">
        <div className="flex flex-col gap-4 border-t-[3px] border-accent bg-surface-2 p-6">
          <h2 className="text-[16px] font-bold">Qué pasa después</h2>
          <ol className="flex flex-col gap-4">
            {PASOS_SIGUIENTES.map((t, i) => (
              <li key={t} className="flex gap-3">
                <span
                  className={`shrink-0 pt-0.5 font-mono text-[12px] ${i === 0 ? "text-accent" : "text-dim-2"}`}
                >
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span className="text-[14px] leading-[1.5] text-muted-2">{t}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex flex-col gap-3 border border-line-2 bg-surface p-[22px]">
          <h2 className="flex items-center gap-2.5 text-[14.5px] font-bold">
            <IconCandado className="text-muted-2" size={17} />
            Tus documentos
          </h2>
          <p className="text-[13.5px] leading-[1.55] text-muted-3">
            Se guardan cifrados, los ve solo el equipo de verificación y se eliminan al vencer el
            permiso o cuando lo pidás.
          </p>
        </div>

        <div className="flex flex-col gap-3 border border-line-2 bg-surface p-[22px]">
          <h2 className="text-[14.5px] font-bold">¿Todavía no tenés permiso?</h2>
          <p className="text-[13.5px] leading-[1.55] text-muted-3">
            Te acompañamos el trámite completo: requisitos, radicación y seguimiento.
          </p>
          <Link
            href="/tramite"
            className="text-[14px] font-semibold text-accent transition-colors hover:text-accent-hi"
          >
            Ver cómo se saca →
          </Link>
        </div>
      </aside>
    </div>
  );
}
