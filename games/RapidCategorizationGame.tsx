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
import { CHOICE_BUTTON } from "./choiceButton";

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
            <h2 className="text-[10rem] font-extrabold leading-none">
              {currentStimulus.value}
            </h2>
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-4">
          <button type="button" onClick={() => handleResponse("even")} className={`${CHOICE_BUTTON} text-2xl py-8`}>
            <span className="block lowercase first-letter:uppercase">{t("even")}</span>
          </button>
          <button type="button" onClick={() => handleResponse("odd")} className={`${CHOICE_BUTTON} text-2xl py-8`}>
            <span className="block lowercase first-letter:uppercase">{t("odd")}</span>
          </button>
        </div>
      }
    />
  );
}
