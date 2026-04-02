import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin(
  './i18n/request.ts'
);

const nextConfig: NextConfig = {
  output: "export",
  // Needed for local testing with 127.0.0.1 blocking HMR
  images: { unoptimized: true }, // Good practice for export
  allowedDevOrigins: ["localhost", "127.0.0.1", "http://127.0.0.1:3001", "http://127.0.0.1:3000"],
};

export default withNextIntl(nextConfig);
