/** @type {import('next').NextConfig} */
const nextConfig = {
  allowedDevOrigins: ["10.193.224.139", "http://localhost:3000"],
  serverExternalPackages: ["@ffprobe-installer/ffprobe"],
};

export default nextConfig;  