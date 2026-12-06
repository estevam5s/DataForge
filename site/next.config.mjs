/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  // Gera HTML estático: a documentação não precisa de servidor.
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  // 'neon deploy' grava as URLs do Neon Auth e da Data API sem prefixo;
  // o navegador precisa delas com NEXT_PUBLIC_. São públicas por
  // natureza — quem protege o dado é a RLS. A DATABASE_URL (com senha)
  // nunca é repassada.
  env: {
    NEXT_PUBLIC_NEON_AUTH_URL:
      process.env.NEXT_PUBLIC_NEON_AUTH_URL ?? process.env.NEON_AUTH_BASE_URL ?? '',
    NEXT_PUBLIC_NEON_DATA_API_URL:
      process.env.NEXT_PUBLIC_NEON_DATA_API_URL ?? process.env.NEON_DATA_API_URL ?? '',
  },
};

export default nextConfig;
