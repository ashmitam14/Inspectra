/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // Required by konva & pdfjs-dist so Node 'canvas' is not bundled on server/client
    config.resolve.alias.canvas = false;
    return config;
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;
