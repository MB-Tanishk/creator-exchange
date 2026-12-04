import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Preserve an absolute redirect between different loopback cookie hosts.
  skipProxyUrlNormalize: true,
};

export default nextConfig;
