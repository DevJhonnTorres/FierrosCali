export type Tipo = "semiautomatica" | "revolver" | "subfusil";
export type Estado = "bodega" | "pedido" | "agotado";

export type Producto = {
  slug: string;
  nombre: string;
  marca: string;
  tipo: Tipo;
  subtitulo: string;
  descripcion: string;
  calibre: string;
  capacidad: string;
  peso: string;
  longitud: string;
  material: string;
  sistema: string;
  acabado: string;
  incluye: string;
  sku: string;
  estado: Estado;
  existencias: number;
  /** null hasta que el negocio cargue el precio real. */
  precio: number | null;
  abono: number | null;
  seriales: string[];
};

export const TIPOS: { id: Tipo; label: string }[] = [
  { id: "semiautomatica", label: "Semiautomática" },
  { id: "revolver", label: "Revólver" },
  { id: "subfusil", label: "Subfusil de salva" },
];

export const productos: Producto[] = [
  {
    slug: "zoraki-906",
    nombre: "Zoraki 906",
    marca: "Zoraki",
    tipo: "semiautomatica",
    subtitulo: "Semiautomática · zamak reforzado",
    descripcion:
      "Traumática semiautomática de 9 mm P.A.K., una de las más buscadas por su peso contenido y el cargador de 14. Llega marcada, con serial grabado y reportada al DCCA antes de la entrega.",
    calibre: "9 mm P.A.K.",
    capacidad: "14 + 1",
    peso: "660 g",
    longitud: "195 mm",
    material: "Zamak reforzado / acero",
    sistema: "Semiautomático, doble acción",
    acabado: "Negro mate",
    incluye: "Estuche, cargador, manual",
    sku: "ZRK-906-NG",
    estado: "bodega",
    existencias: 3,
    precio: null,
    abono: null,
    seriales: ["·· 4471", "·· 4472", "·· 4489"],
  },
  {
    slug: "retay-eagle-x",
    nombre: "Retay Eagle X",
    marca: "Retay",
    tipo: "semiautomatica",
    subtitulo: "Semiautomática · acabado nitrurado",
    descripcion:
      "Semiautomática de 9 mm P.A.K. con acabado nitrurado y cargador de 15. Buena opción para quien busca mayor capacidad sin subir mucho de peso.",
    calibre: "9 mm P.A.K.",
    capacidad: "15 + 1",
    peso: "720 g",
    longitud: "198 mm",
    material: "Zamak reforzado / acero",
    sistema: "Semiautomático, doble acción",
    acabado: "Nitrurado negro",
    incluye: "Estuche, cargador, manual",
    sku: "RTY-EGX-NG",
    estado: "bodega",
    existencias: 5,
    precio: null,
    abono: null,
    seriales: ["·· 7712", "·· 7718", "·· 7740"],
  },
  {
    slug: "ekol-viper-25",
    nombre: "Ekol Viper 2.5",
    marca: "Ekol",
    tipo: "revolver",
    subtitulo: "Revólver · tambor de 6",
    descripcion:
      "Revólver traumático de 9 mm R.K. con tambor de seis. Mecánica simple y poco mantenimiento, pensado para defensa en casa.",
    calibre: "9 mm R.K.",
    capacidad: "6 tiros",
    peso: "840 g",
    longitud: "215 mm",
    material: "Zamak / acero",
    sistema: "Doble acción",
    acabado: "Negro mate",
    incluye: "Estuche, manual",
    sku: "EKL-VP25-NG",
    estado: "pedido",
    existencias: 0,
    precio: null,
    abono: null,
    seriales: [],
  },
  {
    slug: "blow-f92",
    nombre: "Blow F92",
    marca: "Blow",
    tipo: "semiautomatica",
    subtitulo: "Semiautomática · perfil clásico",
    descripcion:
      "Semiautomática de 9 mm P.A.K. de perfil clásico y empuñadura ancha. Cargador de 12 y buen agarre para manos grandes.",
    calibre: "9 mm P.A.K.",
    capacidad: "12 + 1",
    peso: "690 g",
    longitud: "200 mm",
    material: "Zamak reforzado",
    sistema: "Semiautomático, doble acción",
    acabado: "Negro mate",
    incluye: "Estuche, cargador, manual",
    sku: "BLW-F92-NG",
    estado: "bodega",
    existencias: 2,
    precio: null,
    abono: null,
    seriales: ["·· 2210", "·· 2214"],
  },
  {
    slug: "zoraki-925",
    nombre: "Zoraki 925",
    marca: "Zoraki",
    tipo: "semiautomatica",
    subtitulo: "Semiautomática · compacta",
    descripcion:
      "Versión compacta de la 906, más corta y liviana. Agotada por ahora; dejá el aviso y te escribimos cuando entre.",
    calibre: "9 mm P.A.K.",
    capacidad: "14 + 1",
    peso: "640 g",
    longitud: "185 mm",
    material: "Zamak reforzado / acero",
    sistema: "Semiautomático, doble acción",
    acabado: "Negro mate",
    incluye: "Estuche, cargador, manual",
    sku: "ZRK-925-NG",
    estado: "agotado",
    existencias: 0,
    precio: null,
    abono: null,
    seriales: [],
  },
  {
    slug: "ekol-arda",
    nombre: "Ekol Arda",
    marca: "Ekol",
    tipo: "revolver",
    subtitulo: "Revólver · cañón corto",
    descripcion:
      "Revólver traumático de cañón corto, fácil de guardar y de operar. Seis tiros en 9 mm R.K.",
    calibre: "9 mm R.K.",
    capacidad: "6 tiros",
    peso: "780 g",
    longitud: "190 mm",
    material: "Zamak / acero",
    sistema: "Doble acción",
    acabado: "Negro mate",
    incluye: "Estuche, manual",
    sku: "EKL-ARD-NG",
    estado: "bodega",
    existencias: 7,
    precio: null,
    abono: null,
    seriales: ["·· 9901", "·· 9903", "·· 9915"],
  },
];

export const CALIBRES = [...new Set(productos.map((p) => p.calibre))];
export const MARCAS = [...new Set(productos.map((p) => p.marca))];

export function getProducto(slug: string) {
  return productos.find((p) => p.slug === slug);
}

export function contarPorTipo(tipo: Tipo) {
  return productos.filter((p) => p.tipo === tipo).length;
}

export function contarPorMarca(marca: string) {
  return productos.filter((p) => p.marca === marca).length;
}
