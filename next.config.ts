import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
};

// Allow running on port 3001
process.env.PORT = process.env.PORT || "3001";

export default nextConfig;
