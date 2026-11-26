"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import CategoryShape from "./CategoryShape";

export default function DailyTraining() {
  const t = useTranslations('DailyTraining');

  return (
    <section className="py-12 sm:py-16 grid gap-10 sm:grid-cols-[1fr_auto] sm:items-center">
      <div>
        <h2 className="text-4xl sm:text-5xl font-bold leading-[1.05]">{t('title')}</h2>
        <p className="mt-4 text-lg text-ink-soft max-w-[42ch]">{t('subtitle')}</p>
        <Link
          href="/daily"
          className="mt-8 inline-flex rounded-full bg-ink px-7 py-3.5 font-semibold text-paper hover:bg-ink/85"
        >
          {t('start')}
        </Link>
      </div>

      {/* The four domains as stimuli: the one bold element of the page */}
      <div className="order-first sm:order-none grid grid-cols-4 sm:grid-cols-2 gap-3 w-48 sm:w-56 sm:justify-self-end">
        <CategoryShape category="memory" className="w-full h-auto" />
        <CategoryShape category="attention" className="w-full h-auto rotate-6" />
        <CategoryShape category="inhibition" className="w-full h-auto -rotate-3" />
        <CategoryShape category="flexibility" className="w-full h-auto" />
      </div>
    </section>
  );
}
