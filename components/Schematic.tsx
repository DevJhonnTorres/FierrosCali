/**
 * Esquemas técnicos que ocupan el lugar de la foto de producto.
 * Son marcadores deliberados: cuando lleguen las fotos reales se reemplaza
 * este componente por <Image>, no se "mejora" el dibujo.
 */
type Props = {
  variante: "pistola" | "revolver";
  className?: string;
  /** Muestra la línea de cota inferior. */
  cota?: boolean;
  strokeWidth?: number;
};

export function Schematic({ variante, className, cota = false, strokeWidth = 3 }: Props) {
  const alto = cota ? 200 : 170;
  return (
    <svg
      viewBox={`0 0 260 ${alto}`}
      className={className}
      role="img"
      aria-label={
        variante === "pistola"
          ? "Esquema técnico de una pistola semiautomática, foto pendiente"
          : "Esquema técnico de un revólver, foto pendiente"
      }
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      {variante === "pistola" ? (
        <>
          <rect x="14" y="44" width="226" height="30" rx="5" />
          <rect x="30" y="36" width="10" height="8" rx="2" />
          <rect x="214" y="35" width="14" height="9" rx="2" />
          <rect x="132" y="50" width="54" height="17" rx="3" />
          <path d="M198 51v16M206 51v16M214 51v16" strokeWidth={strokeWidth * 0.66} />
          <path d="M10 54h6v12h-6" />
          <rect x="14" y="74" width="94" height="13" rx="2" />
          <rect x="108" y="74" width="132" height="18" rx="2" />
          <path d="M178 92h60l-17 70h-52Z" />
          <path d="M163 155h60" strokeWidth={strokeWidth * 0.66} />
          <path d="M126 92c-5 28 18 36 44 26" strokeWidth={strokeWidth * 1.33} />
          <path d="M140 98c-4 8-2 15 4 19" strokeWidth={strokeWidth * 1.33} />
        </>
      ) : (
        <>
          <circle cx="112" cy="84" r="26" />
          <path d="M112 58v52M86 84h52" />
          <rect x="30" y="70" width="82" height="16" rx="3" />
          <path d="M24 72h6v12h-6" />
          <path d="M138 74h44v18h-44Z" />
          <path d="M150 92h42l-12 62h-38Z" />
          <path d="M132 92c-4 24 14 30 34 22" strokeWidth={strokeWidth * 1.33} />
        </>
      )}
      {cota && (
        <path
          d="M14 186h226M14 180v12M240 180v12"
          className="text-line-5"
          stroke="currentColor"
          strokeWidth={2}
        />
      )}
    </svg>
  );
}
