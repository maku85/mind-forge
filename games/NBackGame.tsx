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
import { CHOICE_BUTTON } from "./choiceButton";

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
        <p className="font-medium text-ink-soft">{tc("level")}: {nLevel}-back</p>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64" timerBar timerKey={currentRound}>
          {currentStimulus && (
            <div className={`w-32 h-32 rounded-xl ${currentStimulus.color}`} />
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => handleResponse(true)} className={`${CHOICE_BUTTON} text-lg`}>
            {t("match")}
          </button>
          <button type="button" onClick={() => handleResponse(false)} className={`${CHOICE_BUTTON} text-lg`}>
            {t("noMatch")}
          </button>
        </div>
      }
    />
  );
}
