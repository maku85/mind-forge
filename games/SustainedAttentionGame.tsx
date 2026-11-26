"use client";

import { useTranslations } from "next-intl";
import { useSustainedAttentionGame } from "@/lib/games/useSustainedAttentionGame";
import { useScoring } from "@/lib/scoring";
import { useEffect } from "react";
import type { GameProps } from "./index";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function SustainedAttentionGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.sustained-attention");
  const tc = useTranslations("Common");

  const {
    status,
    currentStimulus,
    feedback,
    results,
    progress,
    startGame,
    handleInput,
  } = useSustainedAttentionGame({
    sessionDuration: options?.duration || 60000,
    stimulusInterval: options?.interval || 1200,
    targetFrequency: options?.frequency || 0.15,
  });

  const { finalizeScore } = useScoring("sustained-attention");

  useEffect(() => {
    if (status === "finished" && results) {
      finalizeScore(results.total);
      if (onGameFinish) {
        onGameFinish(results.total, results);
      }
    }
  }, [status, results, finalizeScore, onGameFinish]);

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

  if (status === "finished" && results) {
    return (
      <GameResults
        category="attention"
        score={results.total}
        stats={[
          { label: t("hitRate"), value: `${results.accuracy}%` },
          { label: t("falseAlarms"), value: results.falseAlarms, low: results.falseAlarms > 0 },
          { label: tc("time"), value: `${results.avgResponseTime} ms` },
        ]}
        onRestart={startGame}
      />
    );
  }

  return (
    <div
      className="flex-1 flex flex-col select-none cursor-pointer touch-none"
      onPointerDown={handleInput}
    >
      <GameLayout
        progress={{ type: "bar", value: 100 - progress }}
        hideHeader={hideHeader}
        feedback={feedback}
        stimulus={
          <GameStimulusCard className="w-full max-w-md aspect-square">
            <div
              className="text-[10rem] font-extrabold leading-none"
              key={currentStimulus?.id}
            >
              {currentStimulus?.value}
            </div>
          </GameStimulusCard>
        }
      />
    </div>
  );
}
