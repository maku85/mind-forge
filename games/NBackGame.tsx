"use client";

import { useTranslations } from "next-intl";
import { useNBackGame } from "@/lib/games/useNBackGame";
import { useScoring } from "@/lib/scoring";
import { useEffect, useState } from "react";
import type { GameProps } from "./index";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function NBackGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.n-back");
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
    nLevel,
  } = useNBackGame({
    nLevel: options?.nLevel || 1,
    roundsCount: options?.roundsCount || 15,
    interval: options?.interval || 2000,
    ...options,
  });

  const { finalizeScore } = useScoring("n-back");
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
        instruction={t("instruction", { n: nLevel })}
        icon={<CategoryShape category="memory" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="memory"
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
      command={
        <div className="px-8 py-3 rounded-2xl bg-ink/5 font-bold tracking-[0.2em] text-sm text-ink-soft border border-line">
          {tc("level")}: {nLevel}-Back
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64" timerBar timerKey={currentRound}>
          {currentStimulus && (
            <div className={`w-32 h-32 rounded-2xl  transition-all duration-300 transform scale-110 ${currentStimulus.color}   duration-200`} />
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-8">
          <button type="button"
            onClick={() => handleResponse(true)}
            className="h-24 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center group"
          >
            <span className="text-2xl mb-1 transition-transform">✅</span>
            <span className="text-sm font-bold text-ink">{t("match")}</span>
          </button>
          <button type="button"
            onClick={() => handleResponse(false)}
            className="h-24 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center group"
          >
            <span className="text-2xl mb-1 transition-transform">❌</span>
            <span className="text-sm font-bold text-ink">{t("noMatch")}</span>
          </button>
        </div>
      }
    />
  );
}
