import { useMemo } from "react";

import { useTranslations } from "next-intl";
import { gamesRegistry, type GameConfig, type GameOptions } from "@/games";
import type { DailySession, CognitiveProfile } from "./storage";

export interface RoutineGameAdvanced {
  id: string;
  name: string;
  category: string;
  options: GameOptions;
  durationEstimate: string;
  targetScore: number;
}

export interface DailyRoutineAdvanced {
  sequence: RoutineGameAdvanced[];
  estimatedTotalScore: number;
  motivationalMessage: string;
  sessionTarget: string;
}

// Maps game category strings to CognitiveProfile domain keys
const CATEGORY_TO_PROFILE: Record<string, keyof Omit<CognitiveProfile, 'details' | 'lastUpdated'>> = {
  memory: "memory",
  attention: "attention",
  inhibition: "inhibition",
  flexibility: "flexibility",
  speed: "processingSpeed",
};

// Pure so it can be tested: `random` is injectable for deterministic tests
export function buildRoutineSequence(
  history: DailySession[],
  profile?: CognitiveProfile | null,
  random: () => number = Math.random,
): RoutineGameAdvanced[] {
  // 1. Analytics extraction from raw history (fallback when profile unavailable)
  const categoryStats: Record<string, { total: number; count: number; lastScore: number }> = {};

  history.forEach((session, idx) => {
    if (session.gameScores) {
      Object.entries(session.gameScores).forEach(([id, score]) => {
        const game = gamesRegistry.find(g => g.id === id);
        if (game) {
          if (!categoryStats[game.category]) {
            categoryStats[game.category] = { total: 0, count: 0, lastScore: 0 };
          }
          categoryStats[game.category].total += score;
          categoryStats[game.category].count += 1;
          if (idx === 0) { // history is newest-first
            categoryStats[game.category].lastScore = score;
          }
        }
      });
    }
  });

  // Prefer profile scores (averaged over last 7 sessions) over raw history stats.
  // Fall back to history-derived average, then to neutral 70 for new users.
  const getAvg = (cat: string): number => {
    const profileKey = CATEGORY_TO_PROFILE[cat];
    if (profile && profileKey) {
      const profileScore = profile[profileKey] as number;
      if (profileScore > 0) return profileScore;
    }
    return categoryStats[cat] ? categoryStats[cat].total / categoryStats[cat].count : 70;
  };

  // 2. Game Selection Strategy
  // Using standardized English categories
  // Only categories that have games: "speed" has none, so ranking it could leave the routine one game short
  const essentialCategories = ["memory", "inhibition", "attention", "flexibility"];
  
  // Sort categories by "need" (lower score = higher need)
  const sortedCategories = [...essentialCategories].sort((a, b) => getAvg(a) - getAvg(b));
  
  // Pick games from the registry for these categories
  const selectedGames: GameConfig[] = [];
  sortedCategories.slice(0, 4).forEach(cat => {
     // delayed-recall is always appended at the end of the session, never picked here
     const availableGames = gamesRegistry.filter(g => g.category === cat && g.id !== "delayed-recall");
     if (availableGames.length > 0) {
        const picked = availableGames[Math.floor(random() * availableGames.length)];
        selectedGames.push(picked);
     }
  });

  // 3. Difficulty Adaptation & Target Setting
  const sequence: RoutineGameAdvanced[] = selectedGames.map(game => {
     const avg = getAvg(game.category);
     
     let difficulty: 'easy' | 'medium' | 'hard' = 'medium';
     if (avg > 85) difficulty = 'hard';
     if (avg < 60) difficulty = 'easy';

     // Game specific options
     const options: GameOptions = { difficulty };

     if (game.id === "memory-sequence") {
        options.startLevel = avg > 80 ? 3 : avg > 60 ? 2 : 1;
        options.speed = avg > 85 ? "fast" : "normal";
        options.roundsCount = avg > 90 ? 12 : 8;
     } else if (game.id === "go-no-go") {
        options.minDurationMs = avg > 80 ? 500 : 700;
        options.maxDurationMs = avg > 80 ? 800 : 1100;
     } else if (game.id === "visual-search") {
        options.itemsCount = avg > 80 ? 20 : 12;
        options.roundsCount = 8;
     } else if (game.id === "pattern-match") {
        options.roundsCount = 6;
     } else if (game.id === "task-switch") {
        options.switchProbability = avg > 80 ? 0.6 : 0.4;
     } else if (game.id === "n-back") {
        options.nLevel = avg > 90 ? 2 : 1;
        options.roundsCount = avg > 80 ? 15 : 12;
        options.interval = avg > 85 ? 1500 : 2000;
     } else if (game.id === "stroop") {
        options.incongruenceRatio = avg > 85 ? 0.8 : avg > 65 ? 0.6 : 0.4;
        options.roundsCount = avg > 80 ? 15 : 10;
     } else if (game.id === "rapid-categorization") {
        options.timeLimit = avg > 85 ? 1000 : avg > 65 ? 1500 : 2000;
        options.roundsCount = 15;
     } else if (game.id === "sustained-attention") {
        options.duration = avg > 85 ? 90000 : 60000;
        options.frequency = avg > 85 ? 0.12 : avg > 65 ? 0.15 : 0.2;
        options.interval = avg > 85 ? 1000 : 1300;
     }

     return {
       id: game.id,
       name: game.name ?? "",
       category: game.category,
       options,
       durationEstimate: "1-2 min",
       targetScore: Math.round(Math.min(100, avg + 5))
     };
  });

  // 4. Randomized sequence order
  sequence.sort(() => random() - 0.5);

  return sequence;
}

export function useDailyRoutineAdvanced(history: DailySession[], profile?: CognitiveProfile | null) {
  const t = useTranslations('DailyTraining');

  const routine = useMemo((): DailyRoutineAdvanced => {
    const sequence = buildRoutineSequence(history, profile);

    // 5. Global Session Metrics
    const estimatedTotalScore = sequence.length > 0 
      ? Math.round(sequence.reduce((acc, g) => acc + g.targetScore, 0) / sequence.length)
      : 75;

    // 6. Motivation Logic
    let motivationalMessage = t('motivationReady');
    if (history.length > 0) {
       const lastSession = history[0]; // newest-first
       if (lastSession.totalScore > 80) {
          motivationalMessage = t('motivationExcellent');
       } else if (lastSession.totalScore < 60) {
          motivationalMessage = t('motivationCalm');
       }
    }

    return {
      sequence,
      estimatedTotalScore,
      motivationalMessage,
      sessionTarget: `${t('sessionTargetPrefix')} ${estimatedTotalScore} ${t('sessionTargetSuffix')}`
    };
  }, [history, profile, t]);

  return routine;
}
