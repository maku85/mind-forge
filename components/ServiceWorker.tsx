"use client";

import { useEffect } from "react";

// sw.js only exists in the production build (scripts/build-sw.mjs), so skip it in dev
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${base}/sw.js`, { scope: `${base}/` }).catch((error) => {
      console.error("Service worker registration failed:", error);
    });
  }, []);
  return null;
}
