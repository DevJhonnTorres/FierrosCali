import type { Metadata } from "next";
import { Archivo_Black, Barlow, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { LegalStrip, Nav } from "@/components/Nav";
import { Footer } from "@/components/Footer";
import { PermisoProvider } from "@/components/PermisoProvider";
import { PuertaEdad } from "@/components/PuertaEdad";

const archivoBlack = Archivo_Black({
  variable: "--font-archivo-black",
  subsets: ["latin"],
  weight: "400",
  display: "swap",
});

const barlow = Barlow({
  variable: "--font-barlow",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Fierros Cali · Armas traumáticas con permiso verificado",
    template: "%s · Fierros Cali",
  },
  description:
    "Armas traumáticas marcadas y registradas en Cali y el Valle del Cauca. Venta únicamente a titulares con permiso vigente del DCCA, con acompañamiento del trámite.",
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es-CO"
      className={`${archivoBlack.variable} ${barlow.variable} ${plexMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <PermisoProvider>
          <PuertaEdad />
          <LegalStrip />
          <Nav />
          <main className="flex-1">{children}</main>
          <Footer />
        </PermisoProvider>
      </body>
    </html>
  );
}
