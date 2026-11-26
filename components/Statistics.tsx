"use client";

import { useTranslations } from "next-intl";
import { useDailyProgress } from "@/lib/useDailyProgress";
import ProgressDashboardAdvanced from "./ProgressDashboardAdvanced";

export default function Statistics() {
  const t = useTranslations('Statistics');
  const { history } = useDailyProgress();

  return (
    <section className="py-12 border-t border-line">
      <h2 className="text-2xl font-bold mb-8">{t('title')}</h2>
      <ProgressDashboardAdvanced history={history} />
    </section>
  );
}
