import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Standalone output is what the Dockerfile ships. It needs symlinks, which Windows
  // forbids without developer mode, so local builds on Windows produce the regular output.
  output: process.platform === "win32" ? undefined : "standalone",
  poweredByHeader: false,
  reactStrictMode: true,
};

export default nextConfig;
