import type { Metadata } from "next";
import { pendiente, site } from "@/lib/site";
import { Contenedor, Migas } from "@/components/ui";
import { IconInfo } from "@/components/Icons";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escribinos por el trámite del permiso, disponibilidad o una asesoría.",
};

const inputCn =
  "h-[50px] w-full border border-line-3 bg-surface-2 px-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none";

export default function ContactoPage() {
  return (
    <Contenedor className="flex flex-col gap-10 py-12 lg:flex-row lg:gap-14 lg:py-16">
      <div className="flex flex-col gap-6 lg:w-[480px]">
        <Migas items={[{ href: "/", label: "Inicio" }, { label: "Contacto" }]} />
        <h1 className="text-[34px] sm:text-[46px]">HABLEMOS</h1>
        <p className="text-[16px] leading-[1.6] text-muted-2">
          Contanos si es por el trámite del permiso, por disponibilidad de un modelo o por
          mantenimiento. Respondemos en horario de tienda.
        </p>
        <dl className="flex flex-col gap-4 border-t border-line-2 pt-6">
          {[
            ["Dirección", `${pendiente(site.direccion, "DIRECCIÓN PENDIENTE")}, ${site.ciudad}`],
            ["Teléfono", pendiente(site.telefono, "TELÉFONO PENDIENTE")],
            ["WhatsApp", pendiente(site.whatsapp, "WHATSAPP PENDIENTE")],
            ["Horario", site.horario],
          ].map(([k, v]) => (
            <div key={k} className="flex flex-col gap-1">
              <dt className="eyebrow text-[11.5px] text-dim-2">{k}</dt>
              <dd className="text-[15px] font-semibold text-ink-2">{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <form className="flex grow flex-col gap-4 border border-line-2 bg-surface p-6 sm:p-8">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-2">
            <span className="text-[13.5px] font-semibold text-muted">Nombre</span>
            <input required name="nombre" autoComplete="name" className={inputCn} />
          </label>
          <label className="flex flex-col gap-2">
            <span className="text-[13.5px] font-semibold text-muted">Celular</span>
            <input required type="tel" name="celular" autoComplete="tel" className={inputCn} />
          </label>
        </div>
        <label className="flex flex-col gap-2">
          <span className="text-[13.5px] font-semibold text-muted">Correo</span>
          <input required type="email" name="correo" autoComplete="email" className={inputCn} />
        </label>
        <label className="flex flex-col gap-2">
          <span className="text-[13.5px] font-semibold text-muted">¿En qué te ayudamos?</span>
          <textarea
            required
            name="mensaje"
            rows={5}
            className="w-full resize-y border border-line-3 bg-surface-2 p-[15px] text-[15px] text-ink placeholder:text-dim-2 focus:border-accent focus:outline-none"
          />
        </label>
        <div className="flex gap-3 bg-surface-2 p-4">
          <IconInfo className="mt-0.5 shrink-0 text-dim" />
          <p className="text-[12.5px] leading-[1.55] text-dim">
            No mandes fotos de tu cédula ni del permiso por acá. Esos documentos van por el
            formulario de verificación, que los guarda cifrados.
          </p>
        </div>
        <button
          type="submit"
          className="flex min-h-[52px] items-center justify-center bg-accent text-[15px] font-bold tracking-[0.02em] text-bg transition-colors hover:bg-accent-hi"
        >
          ENVIAR MENSAJE
        </button>
      </form>
    </Contenedor>
  );
}
