import type { NextConfig } from "next";

const nextConfig: NextConfig = { reactStrictMode: true, images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/4XIAWrl4CEI/hqdefault.jpg" }] } };
export default nextConfig;
