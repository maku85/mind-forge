"use client";

import { useMemo } from "react";
import { useTranslations } from "next-intl";
import { DailySession } from "./storage";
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

export function useProgressAnalysis(history: DailySession[]) {
  const t = useTranslations('Dashboard');
  const ct = useTranslations('Categories');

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
      date: new Date(s.date).toLocaleDateString('it-IT', { day: 'numeric', month: 'short' }),
      score: s.totalScore
    }));

    // 3. Category analysis — single pass per window using a pre-built lookup map
    const gameMap = new Map(gamesRegistry.map(g => [g.id, g]));

    const aggregateByCategory = (sessions: DailySession[]) => {
      const acc = new Map<string, { total: number; count: number }>();
      for (const s of sessions) {
        if (!s.gameScores) continue;
        for (const [id, score] of Object.entries(s.gameScores)) {
          const game = gameMap.get(id);
          if (!game) continue;
          const entry = acc.get(game.category) ?? { total: 0, count: 0 };
          entry.total += score;
          entry.count++;
          acc.set(game.category, entry);
        }
      }
      return acc;
    };

    const currentAcc  = aggregateByCategory(last7Days);
    const previousAcc = aggregateByCategory(previous7Days);

    const categoryColorMap = new Map(gamesRegistry.map(g => [g.category, g.color]));
    const categories = Array.from(new Set(gamesRegistry.map(g => g.category)));

    const categoryPerformance: CategoryTrend[] = categories.map(cat => {
      const cur  = currentAcc.get(cat);
      const prev = previousAcc.get(cat);
      const currentAvg  = cur  ? cur.total  / cur.count  : 0;
      const previousAvg = prev ? prev.total / prev.count : 0;
      const improvement = previousAvg > 0 ? ((currentAvg - previousAvg) / previousAvg) * 100 : 0;

      return {
        category: cat,
        currentAvg: Math.round(currentAvg),
        previousAvg: Math.round(previousAvg),
        improvement: Math.round(improvement * 10) / 10,
        color: categoryColorMap.get(cat) ?? "bg-slate-500"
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
        insights.push(`${t('greatJob')}! ${ct(bestImpr.category.toLowerCase() as any)} ${t('improved')} ${bestImpr.improvement}% ${t('thisWeek')}.`);
      }

      const lowestCat = [...categoryPerformance].sort((a, b) => a.currentAvg - b.currentAvg)[0];
      if (lowestCat && lowestCat.currentAvg < 70) {
        insights.push(`${t('dedicateMoreTime')} ${ct(lowestCat.category.toLowerCase() as any)} ${t('inNextSessions')}.`);
      }
    }

    if (totalSessions % 5 === 0 && totalSessions > 0) {
      insights.push(`${t('milestoneReached')}: ${totalSessions} ${t('sessionsCompleted')}!`);
    }

    if (insights.length === 0) {
      insights.push(t('keepGoingText'));
    }

    return {
      recentTrends,
      categoryPerformance,
      totalSessions,
      bestScore,
      averageWeeklyScore,
      insights
    };
  }, [history, t, ct]);

  return analysis;
}
