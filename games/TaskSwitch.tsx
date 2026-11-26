"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { useTaskSwitchGame } from "@/lib/games/useTaskSwitchGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function TaskSwitch({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.task-switch");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    currentRule,
    currentStimulus,
    choices,
    feedback,
    startGame,
    handleChoice,
    getFinalMetrics,
    roundsCount,
  } = useTaskSwitchGame({
    roundsCount: options?.roundsCount || 12,
    switchProbability: options?.switchProbability || 0.4,
  });

  const { finalizeScore } = useScoring("task-switch");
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
        icon={<CategoryShape category="flexibility" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="flexibility"
        score={metrics.total}
        stats={[
          { label: tc("accuracy"), value: `${Math.round(metrics.accuracy)}%` },
          { label: tc("time"), value: `${metrics.averageResponseTime} ms` },
          { label: t("switching"), value: `+${metrics.switchCost} ms` },
        ]}
        onRestart={startGame}
      />
    );
  }

  if (status !== "playing" || !currentStimulus) return null;

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: roundsCount }}
      hideHeader={hideHeader}
      feedback={feedback}
      command={
        <div className="flex flex-col items-center duration-500">
          <span className="text-sm font-bold text-ink-soft tracking-[0.3em] mb-1">{t("rule")}</span>
          <span className={`text-3xl font-bold ${currentRule === "color" ? "text-memory" : "text-flexibility"}  `}>
            {t(currentRule)}
          </span>
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64">
          <div
            className={`w-32 h-32 transition-all duration-300 transform scale-110  ${currentStimulus.color} ${currentStimulus.shape === "circle" ? "rounded-full" : "rounded-none"}   duration-200`}
          />
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-8">
          {choices.map((choice) => (
            <button type="button"
              key={choice.id}
              onClick={() => handleChoice(choice)}
              className="h-28 bg-white border-2 border-line rounded-2xl hover:border-ink transition-all flex flex-col items-center justify-center group"
            >
              <div className={`w-10 h-10 mb-2  transition-transform ${choice.color} ${choice.shape === "circle" ? "rounded-full" : "rounded-none"}`} />
              <span className="text-sm font-bold text-ink-soft">{choice.colorName}</span>
            </button>
          ))}
        </div>
      }
    />
  );
}
