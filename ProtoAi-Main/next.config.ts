import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Allow production builds even if TypeScript errors are present
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
