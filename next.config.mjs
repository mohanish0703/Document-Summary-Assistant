/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: ["pdf-parse", "tesseract.js"],
  },
  webpack: (config) => {
    // Canvas / PDF.js compatibility
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
