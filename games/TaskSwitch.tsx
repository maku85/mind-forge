"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { type TaskShape, useTaskSwitchGame } from "@/lib/games/useTaskSwitchGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";
import { CHOICE_BUTTON } from "./choiceButton";

function ShapeSvg({ shape, className }: { shape: TaskShape; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={className}>
      {shape === "circle" && <circle cx="12" cy="12" r="11" />}
      {shape === "square" && <rect x="2" y="2" width="20" height="20" />}
      {shape === "triangle" && <path d="M12 1 23 22H1Z" />}
    </svg>
  );
}

export default function TaskSwitch({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.task-switch");
  // colour names live with the Stroop words
  const tColor = useTranslations("Games.stroop");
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
        <div className="flex flex-col items-center">
          <span className="text-sm font-medium text-ink-soft">{t("rule")}</span>
          <span className={`block text-3xl font-bold lowercase first-letter:uppercase ${currentRule === "color" ? "text-memory" : "text-flexibility"}`}>
            {t(currentRule)}
          </span>
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64">
          <ShapeSvg shape={currentStimulus.shape} className={`w-32 h-32 ${currentStimulus.color}`} />
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-4">
          {choices.map((choice) => (
            <button type="button"
              key={choice.id}
              onClick={() => handleChoice(choice)}
              className={CHOICE_BUTTON}
            >
              <ShapeSvg shape={choice.shape} className={`w-10 h-10 ${choice.color}`} />
              <span className="block text-sm font-medium text-ink-soft lowercase first-letter:uppercase">{tColor(choice.colorName.toLowerCase())}</span>
            </button>
          ))}
        </div>
      }
    />
  );
}
