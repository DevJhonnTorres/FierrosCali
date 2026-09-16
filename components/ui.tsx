import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function Boton({
  href,
  children,
  variante = "primario",
  className = "",
  ...rest
}: {
  href?: string;
  children: ReactNode;
  variante?: "primario" | "secundario";
  className?: string;
} & Omit<ComponentProps<"button">, "ref">) {
  const base =
    "flex min-h-[52px] items-center justify-center gap-2.5 px-6 text-[15px] font-bold tracking-[0.02em] transition-colors sm:text-[15.5px]";
  const estilo =
    variante === "primario"
      ? "bg-accent text-bg hover:bg-accent-hi"
      : "border border-line-5 font-semibold text-ink hover:border-accent hover:text-accent";
  const cn = `${base} ${estilo} ${className}`;
  if (href) {
    return (
      <Link href={href} className={cn}>
        {children}
      </Link>
    );
  }
  return (
    <button className={cn} {...rest}>
      {children}
    </button>
  );
}

export function Chip({ children }: { children: ReactNode }) {
  return (
    <span className="bg-chip px-2.5 py-1.5 font-mono text-[11.5px] text-muted">{children}</span>
  );
}

export function Contenedor({
  children,
  className = "",
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`mx-auto max-w-[1440px] px-4 lg:px-14 ${className}`}>{children}</div>;
}

export function Migas({ items }: { items: { href?: string; label: string }[] }) {
  return (
    <nav aria-label="Ruta" className="flex flex-wrap items-center gap-2.5">
      {items.map((it, i) => (
        <span key={it.label} className="flex items-center gap-2.5">
          {i > 0 && <span className="font-mono text-[12px] text-line-5">/</span>}
          {it.href ? (
            <Link
              href={it.href}
              className="font-mono text-[12px] uppercase text-dim-2 transition-colors hover:text-accent"
            >
              {it.label}
            </Link>
          ) : (
            <span className="font-mono text-[12px] uppercase text-muted-2">{it.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}
