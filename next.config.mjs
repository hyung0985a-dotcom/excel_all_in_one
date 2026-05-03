/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config) => {
    // xlsx uses fs module — tell webpack to ignore it on client side
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
      path: false,
      stream: false,
    };
    return config;
  },
};

export default nextConfig;
