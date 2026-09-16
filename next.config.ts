import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // Las fotos viajan dentro del guardado, ya reducidas en el navegador.
    serverActions: { bodySizeLimit: "6mb" },
  },
};

export default nextConfig;
