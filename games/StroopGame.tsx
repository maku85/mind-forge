"use client";

import { useTranslations } from "next-intl";
import { useStroopGame } from "@/lib/games/useStroopGame";
import { useScoring } from "@/lib/scoring";
import { useEffect, useState } from "react";
import type { GameProps } from "@/games";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function StroopGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.stroop");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    totalRounds,
    currentStimulus,
    options: colorOptions,
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics,
  } = useStroopGame({
    roundsCount: options?.roundsCount || 12,
    incongruenceRatio: options?.incongruenceRatio || 0.7,
    ...options,
  });

  const { finalizeScore } = useScoring("stroop");
  const [metrics, setMetrics] = useState<ReturnType<typeof getFinalMetrics> | null>(null);

  useEffect(() => {
    if (status === "finished") {
      const final = getFinalMetrics();
      setMetrics(final);
      finalizeScore(final.total);
      if (onGameFinish) {
        onGameFinish(final.total, final);
      }
    }
  }, [status, getFinalMetrics, finalizeScore, onGameFinish]);

  if (status === "idle") {
    return (
      <GameIdleScreen
        name={name}
        instruction={t("instruction")}
        icon={<CategoryShape category="inhibition" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="inhibition"
        score={metrics.total}
        stats={[
          { label: tc("accuracy"), value: `${Math.round(metrics.incongruentAccuracy)}%` },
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
        <GameStimulusCard className="w-full max-w-md aspect-video">
          {currentStimulus && (
            <h2 className={`text-7xl font-bold  transition-all duration-300 transform scale-110 ${currentStimulus.colorClass}   duration-200`}>
              {t(currentStimulus.word.toLowerCase())}
            </h2>
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-6">
          {colorOptions.map((opt) => (
            <button type="button"
              key={opt.name}
              onClick={() => handleResponse(opt.name)}
              className="group h-24 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center"
            >
              <div className={`w-10 h-10 rounded-full ${opt.bgClass} mb-2   transition-transform`} />
              <span className="text-sm font-bold text-ink">
                {t(opt.name.toLowerCase())}
              </span>
            </button>
          ))}
        </div>
      }
    />
  );
}
