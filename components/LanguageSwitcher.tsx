"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTransition } from "react";

export default function LanguageSwitcher() {
  const t = useTranslations("Common");
  const locale = useLocale();
  const router = useRouter();
  const pathname = usePathname();
  const [isPending, startTransition] = useTransition();

  const toggleLanguage = () => {
    const nextLocale = locale === "en" ? "it" : "en";
    startTransition(() => {
      router.replace(pathname, { locale: nextLocale });
    });
  };

  return (
    <button
      onClick={toggleLanguage}
      disabled={isPending}
      className={`
        px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all
        ${isPending ? 'opacity-50' : 'opacity-100 hover:scale-105 active:scale-95'}
        bg-slate-100 text-slate-600 border border-slate-200 hover:bg-slate-200
      `}
    >
      {locale === "en" ? "🇮🇹 IT" : "🇺🇸 EN"}
    </button>
  );
}
