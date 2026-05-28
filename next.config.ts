import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /** LAN 参加時: 主催者 PC の IP をカンマ区切りで指定（例: NEXT_PUBLIC_ALLOWED_DEV_ORIGINS=192.168.1.10） */
  allowedDevOrigins: process.env.NEXT_PUBLIC_ALLOWED_DEV_ORIGINS?.split(",")
    .map((s) => s.trim())
    .filter(Boolean),
};

export default nextConfig;
