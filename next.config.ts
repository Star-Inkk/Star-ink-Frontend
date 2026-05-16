import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    domains: ["ipfs.io", "gateway.pinata.cloud", "arweave.net"],
  },
  experimental: {
    serverActions: { allowedOrigins: ["localhost:3000"] },
  },
};

export default nextConfig;
