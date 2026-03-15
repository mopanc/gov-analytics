import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    return [
      { source: '/budget', destination: '/orcamento', permanent: true },
      { source: '/contracts', destination: '/contratacao/contratos', permanent: true },
      { source: '/contracts/:id', destination: '/contratacao/contratos/:id', permanent: true },
      { source: '/suppliers', destination: '/contratacao/fornecedores', permanent: true },
      { source: '/suppliers/:id', destination: '/contratacao/fornecedores/:id', permanent: true },
      { source: '/map', destination: '/contratacao/mapa', permanent: true },
      { source: '/explorer', destination: '/contratacao/analytics', permanent: true },
      { source: '/analytics', destination: '/contratacao/analytics', permanent: true },
    ];
  },
};

export default nextConfig;
