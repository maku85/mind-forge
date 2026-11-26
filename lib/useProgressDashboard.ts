"use client";

import { useMemo } from "react";
import type { DailySession } from "./storage";
import { getGameById } from "@/games";

export function useProgressDashboard(history: DailySession[]) {
  return useMemo(() => {
    if (history.length === 0) {
      return {
        latest: null,
        trend: [],
        averageScore: 0,
        motivationalMessage: "Inizia la tua prima sessione per vedere i progressi!",
        topGame: null
      };
    }

    const latest = history[0];
    const previous = history[1] || null;

    // Trend: last 7 days (reverse history as it's newest first)
    const trend = [...history].reverse().map(s => ({
      date: new Date(s.date).toLocaleDateString('it-IT', { weekday: 'short' }),
      score: s.totalScore
    }));

    const averageScore = history.reduce((acc, s) => acc + s.totalScore, 0) / history.length;

    // Motivational Message
    let message = "Ottimo lavoro oggi!";
    if (previous) {
      const diff = latest.totalScore - previous.totalScore;
      if (diff > 0) {
        message = `Hai migliorato il tuo punteggio di ${diff} punti rispetto all'ultima volta!`;
      } else if (diff === 0) {
        message = "Hai mantenuto la stessa costanza dell'ultima sessione. Continua così!";
      } else {
        message = "Ogni giorno è diverso. L'importante è la costanza nell'allenamento!";
      }
    }

    // Find top performing game in latest session
    let topGameId = "";
    let maxScore = -1;
    Object.entries(latest.gameScores).forEach(([id, score]) => {
      if (score > maxScore) {
        maxScore = score;
        topGameId = id;
      }
    });
    const topGame = getGameById(topGameId);

    return {
      latest,
      trend,
      averageScore: Math.round(averageScore),
      motivationalMessage: message,
      topGame
    };
  }, [history]);
}
