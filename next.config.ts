import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Test files are linted separately via vitest
    ignoreDuringBuilds: false,
    dirs: ["src/app", "src/components", "src/hooks", "src/lib", "src/types"],
  },
  webpack: (config) => {
    // Required for @react-pdf/renderer to work in Next.js
    config.resolve.alias.canvas = false;
    return config;
  },
};

export default nextConfig;
