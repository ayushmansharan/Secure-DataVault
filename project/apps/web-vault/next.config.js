/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  experimental: {
    serverComponentsExternalPackages: ['@prisma/client']
  },
  env: {
    NEXTAUTH_URL: process.env.NEXTAUTH_URL || 'http://localhost:3000',
    NEXTAUTH_SECRET: process.env.NEXTAUTH_SECRET,
    VAULT_API_URL: process.env.VAULT_API_URL || 'http://localhost:3001',
    IDENTITY_API_URL: process.env.IDENTITY_API_URL || 'http://localhost:3002'
  },
  images: {
    domains: ['images.unsplash.com', 'avatars.githubusercontent.com']
  },
  async rewrites() {
    return [
      {
        source: '/api/vault/:path*',
        destination: `${process.env.VAULT_API_URL || 'http://localhost:3001'}/:path*`
      },
      {
        source: '/api/identity/:path*',
        destination: `${process.env.IDENTITY_API_URL || 'http://localhost:3002'}/:path*`
      }
    ]
  }
}

export default nextConfig