"use client";

import { useMemo } from "react";
import { useLocale, useTranslations } from "next-intl";
import { computeCognitiveProfile } from "./computeCognitiveProfile";
import type { DailySession } from "./storage";
import { gamesRegistry } from "@/games";

export interface CategoryTrend {
  category: string;
  currentAvg: number;
  previousAvg: number;
  improvement: number;
  color: string;
}

export interface ProgressAnalysis {
  recentTrends: { date: string; score: number }[];
  categoryPerformance: CategoryTrend[];
  totalSessions: number;
  bestScore: number;
  averageWeeklyScore: number;
  insights: string[];
}

const CATEGORY_KEY = {
  memory: "memory",
  attention: "attention",
  inhibition: "inhibition",
  flexibility: "flexibility",
  speed: "processingSpeed",
} as const;

export function useProgressAnalysis(history: DailySession[]) {
  const t = useTranslations('Dashboard');
  const ct = useTranslations('Categories');
  const locale = useLocale();

  const analysis = useMemo((): ProgressAnalysis => {
    // 1. Filter and sort history
    const sortedHistory = [...history].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );
    
    const last30Days = sortedHistory.slice(-30);
    const last7Days = sortedHistory.slice(-7);
    const previous7Days = sortedHistory.slice(-14, -7);

    // 2. Prepare trends for chart
    const recentTrends = last30Days.map(s => ({
      date: new Date(s.date).toLocaleDateString(locale === 'it' ? 'it-IT' : 'en-US', { day: 'numeric', month: 'short' }),
      score: s.totalScore
    }));

    // 3. Category analysis: same calculation as the cognitive profile, so the two pages agree
    const current = computeCognitiveProfile([...last7Days].reverse()); // expects newest first
    const previous = previous7Days.length > 0 ? computeCognitiveProfile([...previous7Days].reverse()) : null;
    const categoryColorMap = new Map(gamesRegistry.map(g => [g.category, g.color]));
    const categories = Array.from(new Set(gamesRegistry.map(g => g.category)));

    const categoryPerformance: CategoryTrend[] = categories.map(cat => {
      const key = CATEGORY_KEY[cat as keyof typeof CATEGORY_KEY];
      const currentAvg = current[key];
      const previousAvg = previous ? previous[key] : 0;
      const improvement = previousAvg > 0 ? ((currentAvg - previousAvg) / previousAvg) * 100 : 0;
      return {
        category: cat,
        currentAvg,
        previousAvg,
        improvement: Math.round(improvement * 10) / 10,
        color: categoryColorMap.get(cat) ?? "bg-ink"
      };
    }).filter(c => c.currentAvg > 0);

    // 4. Global metrics
    const totalSessions = history.length;
    const bestScore = history.length > 0 ? Math.max(...history.map(s => s.totalScore)) : 0;
    const averageWeeklyScore = last7Days.length > 0 
      ? Math.round(last7Days.reduce((acc, s) => acc + s.totalScore, 0) / last7Days.length) 
      : 0;

    // 5. Insights generation
    const insights: string[] = [];
    if (categoryPerformance.length > 0) {
      const bestImpr = [...categoryPerformance].sort((a, b) => b.improvement - a.improvement)[0];
      if (bestImpr && bestImpr.improvement > 2) {
        insights.push(t('insightUp', { category: ct(bestImpr.category.toLowerCase()), n: bestImpr.improvement }));
      }

      const lowestCat = [...categoryPerformance].sort((a, b) => a.currentAvg - b.currentAvg)[0];
      if (lowestCat && lowestCat.currentAvg < 70) {
        insights.push(t('insightLowest', { category: ct(lowestCat.category.toLowerCase()) }));
      }
    }

    if (totalSessions % 5 === 0 && totalSessions > 0) {
      insights.push(t('insightMilestone', { n: totalSessions }));
    }

    if (insights.length === 0) {
      insights.push(t('insightDefault'));
    }

    return {
      recentTrends,
      categoryPerformance,
      totalSessions,
      bestScore,
      averageWeeklyScore,
      insights
    };
  }, [history, t, ct, locale]);

  return analysis;
}
