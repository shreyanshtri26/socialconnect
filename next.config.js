/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // This ensures that path aliases in tsconfig.json work in Next.js
    config.resolve.alias = {
      ...config.resolve.alias,
      '@': require('path').resolve(__dirname, 'src'),
    };
    return config;
  },
  // Enable React strict mode
  reactStrictMode: true,
  // Enable SWC minification
  swcMinify: true,
};

module.exports = nextConfig;