"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootPage() {
  const router = useRouter();

  useEffect(() => {
    const languages = window.navigator.languages || [window.navigator.language];
    const hasIt = languages.some(lang => lang.toLowerCase().startsWith('it'));
    
    if (hasIt) {
      router.replace("/it");
    } else {
      router.replace("/en");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="w-12 h-12 border-4 border-white/20 border-t-blue-500 rounded-full animate-spin"></div>
    </div>
  );
}
