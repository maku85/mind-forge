"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";

export default function DailyTraining() {
  const t = useTranslations('DailyTraining');

  return (
    <section className="mb-12 p-10 rounded-[3rem] bg-gradient-to-br from-indigo-600 via-blue-600 to-indigo-700 text-white shadow-2xl relative overflow-hidden group border border-blue-500/20">
      <div className="absolute top-0 right-0 p-12 opacity-10 transform translate-x-4 -translate-y-4 group-hover:scale-110 transition-transform duration-700">
        <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24">
          <path d="M13 10V3L4 14h7v7l9-11h-7z" />
        </svg>
      </div>
      <div className="relative z-10">
        <h2 className="text-3xl font-black mb-3 tracking-tight">{t('title')}</h2>
        <p className="text-blue-100 mb-10 max-w-sm leading-relaxed font-medium">
          {t('subtitle')}
        </p>
        <Link href="/daily">
          <button className="bg-white text-blue-700 font-black uppercase tracking-[0.2em] text-xs px-10 py-5 rounded-full shadow-2xl hover:bg-slate-50 active:scale-95 transition-all">
            {t('start')}
          </button>
        </Link>
      </div>
    </section>
  );
}
