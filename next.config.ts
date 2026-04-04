import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin(
  './i18n/request.ts'
);

const nextConfig: NextConfig = {
  experimental: { viewTransition: true },
  output: "export",
  basePath: process.env.NODE_ENV === "production" ? "/mind-forge" : "", // GitHub Pages path prefix
  images: { unoptimized: true },
  allowedDevOrigins: ["localhost", "127.0.0.1", "http://127.0.0.1:3001", "http://127.0.0.1:3000"],
};

export default withNextIntl(nextConfig);
