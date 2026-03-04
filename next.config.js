/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  swcMinify: true,
<<<<<<< HEAD
  output: 'export',  // Required for Capacitor
  images: {
    domains: ['localhost'],
    unoptimized: true  // Required for static export
=======
  images: {
    domains: ['localhost'],
>>>>>>> fabac0f2f74003604ab000659c087738b2354031
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080/api',
    NEXT_PUBLIC_GRAPHQL_URL: process.env.NEXT_PUBLIC_GRAPHQL_URL || 'http://localhost:8080/graphql',
  },
}

module.exports = nextConfig
