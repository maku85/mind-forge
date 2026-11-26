"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { useRapidCategorizationGame } from "@/lib/games/useRapidCategorizationGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function RapidCategorizationGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.rapid-categorization");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    totalRounds,
    currentStimulus,
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics,
  } = useRapidCategorizationGame({
    roundsCount: options?.roundsCount || 15,
    timeLimit: options?.timeLimit || 2000,
    ...options,
  });

  const { finalizeScore } = useScoring("rapid-categorization");
  const [metrics, setMetrics] = useState<ReturnType<typeof getFinalMetrics> | null>(null);

  useEffect(() => {
    if (status === "finished") {
      const final = getFinalMetrics();
      setTimeout(() => {
        setMetrics(final);
        finalizeScore(final.total);
        if (onGameFinish) {
          onGameFinish(final.total, final);
        }
      }, 0);
    }
  }, [status, getFinalMetrics, finalizeScore, onGameFinish]);

  if (status === "idle") {
    return (
      <GameIdleScreen
        name={name}
        instruction={t("instruction")}
        icon={<CategoryShape category="attention" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="attention"
        score={metrics.total}
        stats={[
          { label: tc("accuracy"), value: `${Math.round(metrics.accuracy)}%` },
          { label: tc("time"), value: `${metrics.avgResponseTime} ms` },
        ]}
        onRestart={startGame}
      />
    );
  }

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: totalRounds }}
      hideHeader={hideHeader}
      feedback={feedback ? { ...feedback, correct: !!feedback.correct } : null}
      stimulus={
        <GameStimulusCard className="w-full max-w-md aspect-video" timerBar timerKey={currentRound}>
          {currentStimulus && (
            <h2 className="text-[10rem] font-bold transition-all duration-300 transform scale-110 text-ink duration-200">
              {currentStimulus.value}
            </h2>
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-8">
          <button type="button"
            onClick={() => handleResponse("even")}
            className="h-32 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center"
          >
            <span className="text-3xl font-bold text-ink">{t("even")}</span>
            <span className="text-sm font-bold tracking-[0.3em] text-ink-soft mt-2">{t("classify")}</span>
          </button>
          <button type="button"
            onClick={() => handleResponse("odd")}
            className="h-32 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center"
          >
            <span className="text-3xl font-bold text-ink">{t("odd")}</span>
            <span className="text-sm font-bold tracking-[0.3em] text-ink-soft mt-2">{t("classify")}</span>
          </button>
        </div>
      }
    />
  );
}
