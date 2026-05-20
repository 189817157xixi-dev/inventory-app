import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Vercel 部署时排除本地 SQLite 相关依赖
  serverExternalPackages: ["@libsql/client"],
};

export default nextConfig;
