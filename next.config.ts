import type { NextConfig } from "next";

const nextConfig: NextConfig = { async redirects() { return [{ source: "/portal/:path*", destination: "https://umcihcs-api.antikra.com/portal/:path*", permanent: false }]; }, reactStrictMode: true, images: { remotePatterns: [{ protocol: "https", hostname: "i.ytimg.com", pathname: "/vi/4XIAWrl4CEI/hqdefault.jpg" }] } };
export default nextConfig;
