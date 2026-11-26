"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import type { GameProps } from "@/games";
import { useGoNoGoGame } from "@/lib/games/useGoNoGo";
import { useScoring, calculateCompositeAccuracyScore } from "@/lib/scoring";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function GoNoGoGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.go-no-go");

  const {
    status,
    countdownNum,
    stimulus,
    metrics,
    hasPressed,
    feedback,
    timeLeft,
    startGame,
    handleInput,
  } = useGoNoGoGame({
    totalDurationMs: 40000,
    probGo: 0.7,
    ...options,
  });

  const { finalizeScore, resetScore } = useScoring("go-no-go");
  const [breakdown, setBreakdown] = useState<{
    total: number;
    accuracy: number;
    inhibition: number;
    avgReactionTimeMs: number;
  } | null>(null);

  useEffect(() => {
    if (status === "finished") {
      const result = calculateCompositeAccuracyScore({
        hits: metrics.correctGo,
        misses: metrics.missedGo,
        falseAlarms: metrics.falseAlarm,
        correctRejections: metrics.correctInhibition,
        reactionTimes: metrics.reactionTimes,
        maxTargetReactionTimeMs: 800,
      });

      setBreakdown(result);
      finalizeScore(result.total);

      if (onGameFinish) {
        onGameFinish(result.total, result);
      }
    }
  }, [status, metrics, finalizeScore, onGameFinish]);

  const onStart = () => {
    resetScore();
    setBreakdown(null);
    startGame();
  };

  if (status === "idle") {
    return (
      <GameIdleScreen
        name={name}
        instruction={t("instruction")}
        icon={<CategoryShape category="inhibition" className="w-14 h-14" />}
        onStart={onStart}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && breakdown) {
    return (
      <GameResults
        category="inhibition"
        score={breakdown.total}
        stats={[
          { label: t("reflexes"), value: `${breakdown.accuracy}%`, low: breakdown.accuracy < 80 },
          { label: t("inhibition"), value: `${breakdown.inhibition}%`, low: breakdown.inhibition < 80 },
          { label: t("speed"), value: `${breakdown.avgReactionTimeMs} ms` },
        ]}
        onRestart={onStart}
      />
    );
  }

  const layoutFeedback = feedback ? { show: true, correct: feedback === "correct" } : null;
  const cardRing = feedback === "error"
    ? "ring-4 ring-err "
    : feedback === "correct"
      ? "ring-4 ring-ok "
      : "";

  return (
    <div
      className={`flex-1 flex flex-col touch-manipulation transition-colors duration-200 ${feedback === "error" ? "bg-err/10" : feedback === "correct" ? "bg-ok/10" : ""}`}
      onPointerDown={() => handleInput()}
    >
      <GameLayout
        progress={{ type: "time", seconds: timeLeft, urgent: timeLeft <= 5 && timeLeft > 0 }}
        hideHeader={hideHeader}
        feedback={layoutFeedback}
        stimulus={
          <GameStimulusCard className={`w-full max-w-md min-h-72 flex-col gap-8 ${cardRing}`}>
            {status === "countdown" && countdownNum !== null && (
              <div className="text-7xl font-extrabold">
                {countdownNum}
              </div>
            )}
            {status === "playing" && !stimulus && (
              <p className="text-sm font-bold text-ink-soft tracking-[0.3em] animate-pulse">
                {t("wait")}
              </p>
            )}
            {status === "playing" && stimulus && (
              <div
                className={`
                  w-44 h-44 rounded-full  transition-all duration-75
                  ${stimulus === "go" ? "bg-ok " : "bg-err "}
                  ${hasPressed ? "scale-90 opacity-20 blur-sm" : "  duration-75 scale-100 opacity-100"}
                `}
              />
            )}
          </GameStimulusCard>
        }
      />
    </div>
  );
}
