import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Desabilita Turbopack — bug com caminhos que contêm caracteres Unicode (ex: 'Área')
  // https://github.com/vercel/next.js/issues/turbopack-unicode
};

export default nextConfig;
