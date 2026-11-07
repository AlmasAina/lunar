import type { NextConfig } from "next";

const remotePatterns: NonNullable<NextConfig["images"]>["remotePatterns"] = [];
if (process.env.S3_PUBLIC_URL) {
  try {
    const u = new URL(process.env.S3_PUBLIC_URL);
    remotePatterns.push({ protocol: u.protocol.replace(":", "") as "https" | "http", hostname: u.hostname });
  } catch {}
}
if (process.env.S3_BUCKET) {
  remotePatterns.push({ protocol: "https", hostname: `${process.env.S3_BUCKET}.s3.amazonaws.com` });
  remotePatterns.push({ protocol: "https", hostname: `${process.env.S3_BUCKET}.s3.${process.env.APP_AWS_REGION || "us-east-1"}.amazonaws.com` });
}

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "SAMEORIGIN" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  images: {
    remotePatterns,
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 60 * 60 * 24,
  },
  experimental: {
    serverActions: { bodySizeLimit: "2mb" },
  },
  serverExternalPackages: ["sharp", "@prisma/client"],
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
};

export default nextConfig;
