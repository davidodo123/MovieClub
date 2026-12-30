import type { NextConfig } from "next";

const config: NextConfig = {
  poweredByHeader: false,
  // El creador de entradas es una página HTML suelta, en public/
  rewrites: async () => [{ source: "/crear-entrada", destination: "/crear-entrada.html" }],
};

export default config;
