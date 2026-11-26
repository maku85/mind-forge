"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import type { GameProps } from "@/games";
import { useGoNoGoGame } from "@/lib/games/useGoNoGo";
import { useScoring, calculateCompositeAccuracyScore } from "@/lib/scoring";

export default function GoNoGoGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.go-no-go");
  const tc = useTranslations("Common");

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
        icon={
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-red-50">
            <svg aria-hidden="true" className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
            </svg>
          </div>
        }
        onStart={onStart}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && breakdown) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">
          {tc("accuracy")}
        </p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">
          {breakdown.total}
        </div>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("reflexes")}</div>
            <div className={`text-2xl font-black ${breakdown.accuracy < 80 ? "text-orange-500" : "text-slate-800"}`}>
              {breakdown.accuracy}%
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("inhibition")}</div>
            <div className={`text-2xl font-black ${breakdown.inhibition < 80 ? "text-red-500" : "text-slate-800"}`}>
              {breakdown.inhibition}%
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("speed")}</div>
            <div className="text-2xl font-black text-blue-600">{breakdown.avgReactionTimeMs}ms</div>
          </div>
        </div>
        <button type="button"
          onClick={onStart}
          className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
        >
          {t("restart")}
        </button>
      </div>
    );
  }

  const layoutFeedback = feedback ? { show: true, correct: feedback === "correct" } : null;
  const cardRing = feedback === "error"
    ? "ring-4 ring-red-500 shadow-red-500/30"
    : feedback === "correct"
      ? "ring-4 ring-emerald-500 shadow-emerald-500/30"
      : "";

  return (
    <div
      className={`flex-1 flex flex-col touch-manipulation transition-colors duration-200 ${feedback === "error" ? "bg-red-50" : feedback === "correct" ? "bg-emerald-50" : ""}`}
      onPointerDown={() => handleInput()}
    >
      <GameLayout
        progress={{ type: "time", seconds: timeLeft, urgent: timeLeft <= 5 && timeLeft > 0 }}
        hideHeader={hideHeader}
        feedback={layoutFeedback}
        stimulus={
          <GameStimulusCard className={`w-full max-w-md min-h-72 flex-col gap-8 ${cardRing}`}>
            {status === "countdown" && countdownNum !== null && (
              <div className="text-7xl font-black text-blue-600 animate-bounce tracking-tighter">
                {countdownNum}
              </div>
            )}
            {status === "playing" && !stimulus && (
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">
                {t("wait")}
              </p>
            )}
            {status === "playing" && stimulus && (
              <div
                className={`
                  w-44 h-44 rounded-full shadow-2xl transition-all duration-75
                  ${stimulus === "go" ? "bg-emerald-500 shadow-emerald-500/40" : "bg-red-500 shadow-red-500/40"}
                  ${hasPressed ? "scale-90 opacity-20 blur-sm" : "animate-in zoom-in-50 duration-75 scale-100 opacity-100"}
                `}
              />
            )}
          </GameStimulusCard>
        }
      />
    </div>
  );
}
