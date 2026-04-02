"use client";

import { useTranslations } from "next-intl";
import { useDailyProgress } from "@/lib/useDailyProgress";
import ProgressDashboardAdvanced from "./ProgressDashboardAdvanced";

export default function Statistics() {
  const t = useTranslations('Statistics');
  const { history } = useDailyProgress();

  return (
    <section className="mb-12">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-black text-slate-800 tracking-tight">{t('title')}</h2>
      </div>
      <ProgressDashboardAdvanced history={history} />
    </section>
  );
}
