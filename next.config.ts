import type { NextConfig } from "next";

// Hosts allowed to load dev-only resources (JS chunks, hot reload) when testing
// `npm run dev` from another device, e.g. a phone on the same Wi-Fi.
// Set in .env.local as a comma-separated list: ALLOWED_DEV_ORIGINS=192.168.1.20
const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS ?? "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const nextConfig: NextConfig = {
  allowedDevOrigins,
};

export default nextConfig;
