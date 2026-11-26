"use client";

import { useTranslations } from "next-intl";
import { useEffect } from "react";

import type { GameProps } from "./index";
import { useMemorySequence } from "@/lib/games/useMemorySequence";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";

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
        icon={
          <div className="w-24 h-24 bg-purple-100 text-purple-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-purple-50">
            <div className="grid grid-cols-2 gap-1.5 p-3">
              <div className="w-6 h-6 rounded-lg bg-red-500" />
              <div className="w-6 h-6 rounded-lg bg-blue-500" />
              <div className="w-6 h-6 rounded-lg bg-emerald-500" />
              <div className="w-6 h-6 rounded-lg bg-amber-500" />
            </div>
          </div>
        }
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
            <div className="bg-blue-600 text-white font-black px-8 py-3 rounded-2xl animate-pulse shadow-lg shadow-blue-100 uppercase tracking-[0.2em] text-[10px]">
              {t("watch")}
            </div>
          )}
          {status === "input" && (
            <div className="bg-emerald-500 text-white font-black px-8 py-3 rounded-2xl shadow-lg shadow-emerald-100 uppercase tracking-[0.2em] text-[10px] animate-in slide-in-from-top-1 duration-300">
              {t("repeat")}
            </div>
          )}
          {status === "game_over" && (
            <div className="text-red-500 font-black text-3xl uppercase tracking-tighter animate-bounce">
              {t("error")}
            </div>
          )}
        </div>
      }
      stimulus={
        <GameStimulusCard className={`w-full max-w-sm aspect-square p-6 ${status === "game_over" ? "shadow-red-500/20" : ""}`}>
          <div className={`grid grid-cols-2 gap-4 w-full h-full rounded-[2rem] p-2 transition-colors duration-500 ${status === "game_over" ? "bg-red-50" : "bg-slate-50"}`}>
            {[0, 1, 2, 3].map((index) => {
              const isActive = activeCell === index;
              return (
                <button type="button"
                  key={index}
                  onClick={() => handleInput(index)}
                  disabled={status !== "input"}
                  className={`
                    w-full h-full rounded-3xl transition-all duration-300 transform
                    ${isActive ? GRID_ACTIVE_COLORS[index] : GRID_COLORS[index]}
                    ${status === "input" ? "hover:scale-105 active:scale-95 cursor-pointer shadow-md hover:shadow-xl brightness-105" : "cursor-default opacity-85"}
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
            className="w-full text-white font-black py-5 px-10 rounded-full shadow-2xl transition-all active:scale-95 text-sm uppercase tracking-[0.2em] bg-slate-900 shadow-slate-200"
          >
            {tc("startGame")}
          </button>
        ) : undefined
      }
    />
  );
}
