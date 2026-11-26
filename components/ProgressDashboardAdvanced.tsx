"use client";

import { memo, useMemo } from "react";
import { useTranslations } from "next-intl";
import type { DailySession } from "@/lib/storage";
import { useProgressAnalysis } from "@/lib/useProgressAnalysis";
import CategoryShape from "./CategoryShape";

interface DashboardProps {
  history: DailySession[];
}

const CHART_HEIGHT = 120;
const CHART_WIDTH = 400;

const ProgressDashboardAdvanced = memo(function ProgressDashboardAdvanced({ history }: DashboardProps) {
  const t = useTranslations('Dashboard');
  const ct = useTranslations('Categories');

  const {
    recentTrends,
    categoryPerformance,
    totalSessions,
    bestScore,
    averageWeeklyScore,
    insights
  } = useProgressAnalysis(history);

  const chartPoints = useMemo(() => {
    if (recentTrends.length < 2) return "";
    const spacing = CHART_WIDTH / (recentTrends.length - 1);
    return recentTrends.map((s, i) =>
      `${i * spacing},${CHART_HEIGHT - (s.score / 100) * CHART_HEIGHT}`
    ).join(" ");
  }, [recentTrends]);

  return (
    <div className="space-y-12">
      <dl className="grid grid-cols-3 gap-6">
        {[
          [t('totalSessions'), totalSessions],
          [t('bestScore'), bestScore],
          [t('weeklyAverage'), averageWeeklyScore],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-ink-soft">{label}</dt>
            <dd className="text-4xl font-extrabold mt-1">{value}</dd>
          </div>
        ))}
      </dl>

      <div>
        <h3 className="font-semibold mb-4">{t('trendTitle')}</h3>
        {recentTrends.length > 1 ? (
          <>
            <svg role="img" aria-label={t('trendTitle')} viewBox={`0 0 ${CHART_WIDTH} ${CHART_HEIGHT}`} className="w-full h-32 overflow-visible" preserveAspectRatio="none">
              <line x1="0" y1={CHART_HEIGHT} x2={CHART_WIDTH} y2={CHART_HEIGHT} className="stroke-line" strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <polyline
                fill="none"
                className="stroke-ink"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
                points={chartPoints}
              />
            </svg>
            <div className="flex justify-between mt-2 text-sm text-ink-soft">
              <span>{recentTrends[0]?.date}</span>
              <span>{recentTrends[recentTrends.length - 1]?.date}</span>
            </div>
          </>
        ) : (
          <p className="text-ink-soft py-6">{t('insufficientData')}</p>
        )}
      </div>

      <div className="grid gap-12 lg:grid-cols-2">
        {categoryPerformance.length > 0 && (
        <div>
          <h3 className="font-semibold mb-5">{t('performanceByDomain')}</h3>
          <ul className="space-y-5">
            {categoryPerformance.map((cat) => (
              <li key={cat.category}>
                <div className="flex items-center justify-between mb-2">
                  <span className="flex items-center gap-2 font-medium">
                    <CategoryShape category={cat.category} className="w-3.5 h-3.5" />
                    {ct(cat.category.toLowerCase())}
                  </span>
                  <span className="flex items-baseline gap-3">
                    {/* no change to show until there is an earlier period to compare with */}
                    {cat.previousAvg > 0 && (
                      <span className={`text-sm ${cat.improvement >= 0 ? 'text-ok' : 'text-err'}`}>
                        {cat.improvement > 0 ? `+${cat.improvement}` : cat.improvement}%
                      </span>
                    )}
                    <span className="font-bold w-8 text-right">{cat.currentAvg}</span>
                  </span>
                </div>
                <div className="h-2 bg-ink/5 rounded-full overflow-hidden">
                  <div className={`h-full ${cat.color}`} style={{ width: `${cat.currentAvg}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </div>
        )}

        {insights.length > 0 && (
          <div>
            <h3 className="font-semibold mb-5">{t('coachAnalysis')}</h3>
            <ul className="space-y-4">
              {insights.map((insight) => (
                <li key={insight} className="border-l-2 border-ink pl-4 text-ink-soft">{insight}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
});

export default ProgressDashboardAdvanced;
