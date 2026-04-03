"use client";

import { useState, useCallback, useEffect } from "react";
import { useTranslations } from "next-intl";
import { getDailyHistory, saveDailySession, DailySession } from "./storage";
import { getGameById } from "@/games";

export function useDailyProgress() {
  const [history, setHistory] = useState<DailySession[]>([]);
  const t = useTranslations('DailyProgress');
  const tCat = useTranslations('Categories');

  // Load history on mount
  useEffect(() => {
    const data = getDailyHistory();
    // Update state asynchronously to avoid lint errors about cascading renders 
    // and ensure clean hydration
    setTimeout(() => setHistory(data), 0);
  }, []);

  const recordSession = useCallback((gameScores: Record<string, number>, gameMetrics: Record<string, any> = {}) => { // eslint-disable-line @typescript-eslint/no-explicit-any
    const totalScore = Object.values(gameScores).reduce((a, b) => a + b, 0);
    const avgScore = Object.values(gameScores).length > 0 ? totalScore / Object.values(gameScores).length : 0;
    
    const newSession: DailySession = {
      date: new Date().toISOString(),
      totalScore: Math.round(avgScore),
      gameScores,
      gameMetrics
    };

    saveDailySession(newSession);
    setHistory(getDailyHistory());
    return newSession;
  }, []);

  const generateFeedback = useCallback((gameIds: string[]) => {
    const trainedSkills = gameIds
      .map(id => getGameById(id)?.category)
      .filter((v, i, a) => v && a.indexOf(v) === i) as string[]; // Unique categories

    if (trainedSkills.length === 0) return t('feedbackDefault');

    const skillsList = trainedSkills
      .map(cat => tCat(cat as Parameters<typeof tCat>[0]))
      .join(', ');
    return t('feedbackWithSkills', { skills: skillsList });
  }, [t, tCat]);

  return {
    history,
    recordSession,
    generateFeedback
  };
}
