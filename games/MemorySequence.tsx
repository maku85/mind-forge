"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import type { GameProps } from "./index";
import { useMemorySequence } from "@/lib/games/useMemorySequence";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import CategoryShape from "@/components/CategoryShape";

const GRID_COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-400",
];

const GRID_ACTIVE_COLORS = [
  "bg-red-300 ring-4 ring-red-300 shadow-[0_0_20px_rgba(239,68,68,0.8)] scale-105",
  "bg-blue-300 ring-4 ring-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.8)] scale-105",
  "bg-green-300 ring-4 ring-green-300 shadow-[0_0_20px_rgba(34,197,94,0.8)] scale-105",
  "bg-yellow-200 ring-4 ring-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.8)] scale-105",
];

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

  useEffect(() => {
    if (status === "game_over") {
      const level = sequenceLength > 1 ? sequenceLength - 1 : 0;
      const normalizedScore = Math.min(100, Math.round((level / 12) * 100));
      finalizeScore(level);
      if (onGameFinish) {
        setTimeout(() => onGameFinish(normalizedScore, { accuracy: 100, level }), 1500);
      }
    }
  }, [status, sequenceLength, finalizeScore, onGameFinish]);

  const onStart = () => {
    resetScore();
    startGame();
  };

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
            <div className="bg-emerald-500 text-white font-bold px-8 py-3 rounded-2xl tracking-[0.2em] text-sm duration-300">
              {t("repeat")}
            </div>
          )}
          {status === "game_over" && (
            <div className="text-err font-bold text-3xl animate-bounce">
              {t("error")}
            </div>
          )}
        </div>
      }
      stimulus={
        <GameStimulusCard className={`w-full max-w-sm aspect-square p-6 ${status === "game_over" ? "" : ""}`}>
          <div className={`grid grid-cols-2 gap-4 w-full h-full rounded-2xl p-2 transition-colors duration-500 ${status === "game_over" ? "bg-err/10" : "bg-paper"}`}>
            {[0, 1, 2, 3].map((index) => {
              const isActive = activeCell === index;
              return (
                <button type="button"
                  key={index}
                  onClick={() => handleInput(index)}
                  disabled={status !== "input"}
                  className={`
                    w-full h-full rounded-2xl transition-all duration-300 transform
                    ${isActive ? GRID_ACTIVE_COLORS[index] : GRID_COLORS[index]}
                    ${status === "input" ? "  cursor-pointer   brightness-105" : "cursor-default opacity-85"}
                    ${status === "game_over" ? "opacity-30 grayscale blur-[1px]" : ""}
                  `}
                  aria-label={`${tc("round")} ${index}`}
                />
              );
            })}
          </div>
        </GameStimulusCard>
      }
      actions={
        status === "game_over" ? (
          <button type="button"
            onClick={onStart}
            className="w-full text-white font-bold py-5 px-10 rounded-full transition-all text-sm tracking-[0.2em] bg-ink"
          >
            {tc("startGame")}
          </button>
        ) : undefined
      }
    />
  );
}
