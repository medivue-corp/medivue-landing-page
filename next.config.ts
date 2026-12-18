import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // The project lives on an external drive where macOS writes `._*` sidecar
    // files into the cache, which corrupts Turbopack's database on next load.
    turbopackFileSystemCacheForDev: false,
  },
};

export default nextConfig;
