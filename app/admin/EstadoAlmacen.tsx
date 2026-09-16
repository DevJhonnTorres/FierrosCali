import type { EstadoAlmacen } from "@/lib/almacen-datos";
import { IconAlerta, IconCheckCirculo, IconInfo } from "@/components/Icons";

/**
 * Dice en el propio panel qué falta para poder guardar, con el resultado de
 * una comprobación real contra GitHub. Evita tener que adivinar desde afuera.
 */
export function AvisoAlmacen({ estado }: { estado: EstadoAlmacen }) {
  if (estado.modo === "local") {
    return (
      <Banda tono="info" Icono={IconInfo}>
        Modo local: los cambios se escriben en el checkout, no se commitean.
      </Banda>
    );
  }

  if (estado.modo === "repo" && estado.prueba?.ok) {
    return (
      <Banda tono="ok" Icono={IconCheckCirculo}>
        Conectado a <span className="font-mono">{estado.repo}</span>. Al guardar se hace un commit
        y la tienda se actualiza cuando termine el despliegue.
      </Banda>
    );
  }

  if (!estado.tokenDefinido) {
    return (
      <Banda tono="mal" Icono={IconAlerta}>
        <span className="flex flex-col gap-1.5">
          <span>
            No está definida <span className="font-mono">FC_GITHUB_TOKEN</span>, así que el panel no
            puede escribir en <span className="font-mono">{estado.repo}</span>.
          </span>
          <span className="opacity-90">
            Si ya la agregaste en Vercel, falta volver a desplegar: las variables de entorno solo
            entran en vigor en un despliegue nuevo, no en el que ya estaba corriendo.
          </span>
        </span>
      </Banda>
    );
  }

  return (
    <Banda tono="mal" Icono={IconAlerta}>
      <span className="flex flex-col gap-1.5">
        <span>
          La variable existe, pero GitHub rechazó la lectura de{" "}
          <span className="font-mono">{estado.repo}</span>.
        </span>
        <span className="font-mono text-[12.5px] opacity-90">
          {estado.prueba && !estado.prueba.ok ? estado.prueba.detalle : ""}
        </span>
      </span>
    </Banda>
  );
}

function Banda({
  tono,
  Icono,
  children,
}: {
  tono: "ok" | "mal" | "info";
  Icono: typeof IconAlerta;
  children: React.ReactNode;
}) {
  const estilos = {
    ok: "border-ok-bg bg-ok-band text-ok-ink",
    mal: "border-warn-bg bg-warn-bg/25 text-warn",
    info: "border-line-3 bg-surface-2 text-muted",
  }[tono];
  return (
    <div className={`border-b ${estilos}`}>
      <div className="mx-auto flex max-w-[1200px] items-start gap-3 px-4 py-3 lg:px-8">
        <Icono className="mt-0.5 shrink-0" size={16} />
        <div className="text-[13.5px] leading-[1.5]">{children}</div>
      </div>
    </div>
  );
}
