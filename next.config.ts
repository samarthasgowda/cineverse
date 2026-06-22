import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" }
    ]
  },
  experimental: {
    // Enable Server Actions
    serverActions: {
      bodySizeLimit: '2mb', // Prevent oversized payloads
      allowedOrigins: ['localhost:3000', '*.vercel.app', 'cineverse.com'] // CSRF Protection
    }
  }
};

// Only wrap with Sentry if SENTRY_AUTH_TOKEN is available during build
const enableSentry = !!process.env.SENTRY_AUTH_TOKEN;

export default enableSentry 
  ? withSentryConfig(nextConfig, {
      silent: true,
      org: "cineverse-org",
      project: "cineverse-web",
    })
  : nextConfig;
