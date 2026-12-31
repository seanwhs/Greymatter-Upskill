import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Content pages are static; no image domains needed (certificates are Canvas,
  // playgrounds load their own assets from jsDelivr inside sandboxes).
  // Note: Next 16 removed the `eslint` config key (lint runs separately).
  reactStrictMode: true,
};

export default nextConfig;
