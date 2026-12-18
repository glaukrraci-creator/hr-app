import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Ship the demo seed data with every server function (used on Vercel).
  outputFileTracingIncludes: {
    "/**": ["./demo/seed.sql"],
  },
};

export default nextConfig;
