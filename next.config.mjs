/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverActions: { bodySizeLimit: "2mb" }
  },
  async rewrites() {
    return [{ source: "/hub/:slug", destination: "/hub?hub=:slug" }];
  }
};

export default nextConfig;
