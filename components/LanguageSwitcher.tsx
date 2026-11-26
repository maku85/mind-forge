"use client";

import { useLocale } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { useTransition } from "react";

export default function LanguageSwitcher() {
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
      type="button"
      onClick={toggleLanguage}
      disabled={isPending}
      aria-label={locale === "en" ? "Passa all'italiano" : "Switch to English"}
      className="rounded-full border border-line px-3 py-1 text-sm font-medium text-ink-soft hover:text-ink hover:border-ink-soft disabled:opacity-50"
    >
      {locale === "en" ? "IT" : "EN"}
    </button>
  );
}
