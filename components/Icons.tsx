type I = { className?: string; size?: number };
const base = (size: number) => ({
  width: size,
  height: size,
  viewBox: "0 0 24 24",
  fill: "none" as const,
  stroke: "currentColor",
  "aria-hidden": true,
});

export const IconMarca = ({ className, size = 20 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2.4} strokeLinejoin="round">
    <path d="M3 8h13v5h-4l-1 3H8l-1-3H3Z" />
    <path d="M12 16l-1 5h5l1-5" />
  </svg>
);

export const IconAlerta = ({ className, size = 16 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round">
    <path d="M12 3 20 18H4Z" />
    <path d="M12 10v4" />
    <path d="M12 16.5v.01" />
  </svg>
);

export const IconBuscar = ({ className, size = 15 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round">
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-3.5-3.5" />
  </svg>
);

export const IconBolsa = ({ className, size = 17 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={1.9} strokeLinejoin="round">
    <path d="M5 7h14l-1.2 12H6.2Z" />
    <path d="M9 7a3 3 0 0 1 6 0" />
  </svg>
);

export const IconCandado = ({ className, size = 15 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2}>
    <rect x="5" y="11" width="14" height="9" rx="2" />
    <path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3" />
  </svg>
);

export const IconCheckCirculo = ({ className, size = 16 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M8 12.5l2.8 2.8L16 10" />
  </svg>
);

export const IconCheck = ({ className, size = 12 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12.5l4.5 4.5L19 7" />
  </svg>
);

export const IconFlecha = ({ className, size = 17 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 12h13" />
    <path d="M13 6l6 6-6 6" />
  </svg>
);

export const IconChevron = ({ className, size = 14 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M6 9l6 6 6-6" />
  </svg>
);

export const IconEscudo = ({ className, size = 17 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 3l8 3.5v5c0 5-3.4 8.7-8 10-4.6-1.3-8-5-8-10v-5Z" />
    <path d="M9 12l2.2 2.2L15.5 10" />
  </svg>
);

export const IconInfo = ({ className, size = 16 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round">
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8v.01" />
  </svg>
);

export const IconCalendario = ({ className, size = 16 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={1.9} strokeLinecap="round">
    <rect x="4" y="5" width="16" height="15" rx="2" />
    <path d="M4 10h16M9 3v4M15 3v4" />
  </svg>
);

export const IconSubir = ({ className, size = 20 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 16V4" />
    <path d="M8 8l4-4 4 4" />
    <path d="M4 16v3h16v-3" />
  </svg>
);

export const IconTarjeta = ({ className, size = 22 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={1.9} strokeLinejoin="round">
    <rect x="3" y="6" width="18" height="13" rx="2" />
    <path d="M3 10h18" />
  </svg>
);

export const IconBanco = ({ className, size = 22 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={1.9} strokeLinejoin="round">
    <rect x="4" y="4" width="16" height="16" rx="3" />
    <path d="M9 12h6M12 9v6" />
  </svg>
);

export const IconEfectivo = ({ className, size = 22 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={1.9} strokeLinejoin="round">
    <path d="M4 7h16v11H4Z" />
    <circle cx="12" cy="12.5" r="3" />
  </svg>
);

export const IconMenu = ({ className, size = 22 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2.1} strokeLinecap="round">
    <path d="M4 7h16M4 12h16M4 17h16" />
  </svg>
);

export const IconCerrar = ({ className, size = 22 }: I) => (
  <svg {...base(size)} className={className} strokeWidth={2.1} strokeLinecap="round">
    <path d="M6 6l12 12M18 6L6 18" />
  </svg>
);
