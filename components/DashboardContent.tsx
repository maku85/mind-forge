"use client";

import Header from "@/components/Header";
import { useTranslations, useLocale } from "next-intl";
import { useDailyProgress } from "@/lib/useDailyProgress";
import ProgressDashboardAdvanced from "@/components/ProgressDashboardAdvanced";

export default function DashboardContent() {
  const { history } = useDailyProgress();
  const t = useTranslations('Dashboard');
  const locale = useLocale();

  return (
    <div className="min-h-screen">
      <Header />
      <main className="max-w-3xl mx-auto px-6 py-12">
        <h1 className="text-4xl font-bold mb-10">{t('analysisTitle')}</h1>

        <ProgressDashboardAdvanced history={history} />

        {history.length > 0 && (
          <section className="mt-14 pt-10 border-t border-line">
            <h2 className="text-2xl font-bold mb-6">{t('activityHistory')}</h2>
            {/* history is stored newest-first */}
            <ol>
              {history.map((session) => (
                <li key={session.date} className="flex items-baseline justify-between py-4 border-b border-line">
                  <span>
                    <span className="block font-semibold">
                      {new Date(session.date).toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-US', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </span>
                    <span className="block text-sm text-ink-soft">
                      {Object.keys(session.gameScores).length} {t('exercisesCompleted')}
                    </span>
                  </span>
                  <span className="text-2xl font-bold">{session.totalScore}</span>
                </li>
              ))}
            </ol>
          </section>
        )}
      </main>
    </div>
  );
}
