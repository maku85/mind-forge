"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { useMemorySequence } from "@/lib/games/useMemorySequence";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import GameResults from "./GameResults";
import CategoryShape from "@/components/CategoryShape";

// The four panels are the four domain shapes, so the sequence can be followed without colour vision
const PANELS = ["memory", "attention", "inhibition", "flexibility"] as const;

// Adult Corsi span averages about 6 (SD about 1), so 9 is exceptional
const SPAN_FOR_FULL_SCORE = 9;

export default function MemorySequence({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.memory-sequence");
  const tc = useTranslations("Common");

  const { status, activeCell, sequenceLength, startGame, handleInput } =
    useMemorySequence({
      gridSize: 4,
      showSpeedMs: options?.speed === "fast" ? 400 : 600,
      delayBetweenMs: options?.speed === "fast" ? 150 : 250,
      initialSequenceLength: options?.startLevel || 1,
    });

  const { currentScore, updateScore, finalizeScore, resetScore } =
    useScoring("memory-sequence");

  useEffect(() => {
    if (status === "showing" || status === "input") {
      updateScore(sequenceLength);
    }
  }, [sequenceLength, status, updateScore]);

  const [result, setResult] = useState<{ score: number; level: number } | null>(null);

  useEffect(() => {
    if (status !== "game_over") return;
    const level = sequenceLength > 1 ? sequenceLength - 1 : 0;
    const score = Math.min(100, Math.round((level / SPAN_FOR_FULL_SCORE) * 100));
    finalizeScore(score);
    // Leave the "wrong panel" state on screen for a moment before the results
    const id = setTimeout(() => {
      setResult({ score, level });
      onGameFinish?.(score, { level });
    }, 1200);
    return () => clearTimeout(id);
  }, [status, sequenceLength, finalizeScore, onGameFinish]);

  const onStart = () => {
    setResult(null);
    resetScore();
    startGame();
  };

  if (result) {
    return (
      <GameResults
        category="memory"
        score={result.score}
        stats={[{ label: t("longest"), value: result.level }]}
        onRestart={onStart}
      />
    );
  }

  if (status === "idle") {
    return (
      <GameIdleScreen
        name={name}
        instruction={t("instruction")}
        icon={<CategoryShape category="memory" className="w-14 h-14" />}
        onStart={onStart}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  return (
    <GameLayout
      progress={{ type: "level", value: currentScore }}
      hideHeader={hideHeader}
      command={
        <div className="min-h-[2.5rem] flex items-center justify-center">
          {status === "showing" && (
            <div className="font-medium text-ink-soft">
              {t("watch")}
            </div>
          )}
          {status === "input" && (
            <div className="font-semibold">{t("repeat")}</div>
          )}
          {status === "game_over" && (
            <div className="text-err font-bold text-2xl">
              {t("error")}
            </div>
          )}
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-full max-w-sm aspect-square p-4">
          <div className="grid grid-cols-2 gap-3 w-full h-full">
            {PANELS.map((category, index) => {
              const isActive = activeCell === index;
              return (
                <button type="button"
                  key={category}
                  onClick={() => handleInput(index)}
                  disabled={status !== "input"}
                  className={`flex items-center justify-center rounded-xl border-2 transition-[opacity,border-color] duration-150
                    ${isActive ? "border-ink opacity-100" : "border-line"}
                    ${!isActive && status !== "input" ? "opacity-35" : ""}
                    ${status === "input" ? "cursor-pointer hover:border-ink" : "cursor-default"}`}
                  aria-label={`${tc("round")} ${index + 1}`}
                >
                  <CategoryShape category={category} className="w-3/5 h-3/5" />
                </button>
              );
            })}
          </div>
        </GameStimulusCard>
      }
    />
  );
}
