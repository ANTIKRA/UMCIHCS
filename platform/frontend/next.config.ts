import type { NextConfig } from "next";
const backend = process.env.BACKEND_URL?.replace(/\/$/, "");
const nextConfig: NextConfig = {
  reactStrictMode: true,
  images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/4XIAWrl4CEI/hqdefault.jpg" }] },
  async rewrites() { return backend ? [{ source: "/api/:path*", destination: `${backend}/api/:path*` }] : []; },
};
export default nextConfig;
