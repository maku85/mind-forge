import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';
import { PRODUCTION_BASE_PATH } from './base-path.mjs';

const basePath = process.env.NODE_ENV === "production" ? PRODUCTION_BASE_PATH : "";

const withNextIntl = createNextIntlPlugin(
  './i18n/request.ts'
);

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  // Exposed to the client for URLs Next does not prefix itself (manifest, service worker)
  env: { NEXT_PUBLIC_BASE_PATH: basePath },
  images: { unoptimized: true },
  allowedDevOrigins: ["localhost", "127.0.0.1", "http://127.0.0.1:3001", "http://127.0.0.1:3000"],
};

export default withNextIntl(nextConfig);
