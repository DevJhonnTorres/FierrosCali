import Image from "next/image";
import { Schematic } from "./Schematic";

/**
 * Muestra la primera foto cargada desde el panel. Mientras no haya ninguna
 * cae al esquema técnico, que es un marcador honesto y no una foto inventada.
 */
export function FotoProducto({
  imagenes,
  tipo,
  alt,
  className = "",
  sizes = "(max-width: 640px) 100vw, 33vw",
  prioridad = false,
  strokeWidth,
  cota = false,
}: {
  imagenes: string[];
  tipo: "semiautomatica" | "revolver" | "subfusil";
  alt: string;
  className?: string;
  sizes?: string;
  prioridad?: boolean;
  strokeWidth?: number;
  cota?: boolean;
}) {
  const foto = imagenes[0];
  if (!foto) {
    return (
      <Schematic
        variante={tipo === "revolver" ? "revolver" : "pistola"}
        cota={cota}
        strokeWidth={strokeWidth}
        className={className}
      />
    );
  }
  return (
    <span className={`relative block aspect-[260/170] ${className}`}>
      <Image src={foto} alt={alt} fill sizes={sizes} priority={prioridad} className="object-contain" />
    </span>
  );
}
