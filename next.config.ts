import type { NextConfig } from "next";

// One stamp per build (kept in the environment, so every build worker uses the same one).
process.env.MADINA_BUILD ||= process.env.VERCEL_GIT_COMMIT_SHA || String(Date.now());

const nextConfig: NextConfig = {
  env: { NEXT_PUBLIC_BUILD: process.env.MADINA_BUILD },
};

export default nextConfig;
