"use client";

import { useTranslations } from "next-intl";
import { useGoNoGoGame } from "@/lib/games/useGoNoGo";
import { useScoring, calculateCompositeAccuracyScore } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import type { GameProps } from "./index";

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

  const { currentScore, finalizeScore, resetScore } = useScoring("go-no-go");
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

      // Update results asynchronously to avoid cascading render warnings
      setTimeout(() => {
        setBreakdown(result);
        finalizeScore(result.total);

        if (onGameFinish) {
          onGameFinish(result.total, result);
        }
      }, 0);
    }
  }, [status, metrics, finalizeScore, onGameFinish]);

  const onStart = () => {
    resetScore();
    setBreakdown(null);
    startGame();
  };

  if (status === "idle") {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500 text-center">
        <div className="flex-1 flex flex-col items-center justify-center p-10">
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-red-50 relative">
            <div className="absolute inset-0 bg-emerald-100 rounded-[2rem] scale-75 translate-x-4 translate-y-4 -z-10" />
            <svg
              className="w-12 h-12"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
            {name}
          </h1>
          <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
            {t("instruction")}
          </p>
          <button
            onClick={onStart}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {tc("startGame")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div
      className={`flex-1 w-full flex flex-col items-center justify-center py-6 px-4 touch-manipulation transition-colors duration-200 ${feedback === "error" ? "bg-red-50" : feedback === "correct" ? "bg-emerald-50" : "bg-slate-50"}`}
      onPointerDown={() => handleInput()}
    >
      {!hideHeader && (
        <div className="w-full max-w-lg mb-8 flex justify-end px-4 z-10">
          <div className="text-sm font-black text-slate-800 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 whitespace-nowrap">
            {tc("score")}:{" "}
            {status === "playing"
              ? metrics.correctGo
              : breakdown?.total || currentScore}
          </div>
        </div>
      )}

      <div
        className={`bg-white p-10 rounded-[3rem] shadow-xl w-full max-w-md flex flex-col items-center relative isolation overflow-hidden transition-all duration-300 border border-slate-50 ${feedback === "error" ? "ring-4 ring-red-500 shadow-red-500/30" : feedback === "correct" ? "ring-4 ring-emerald-500 shadow-emerald-500/30" : ""}`}
      >
        <div className="absolute top-6 left-8">
          {(status === "playing" || status === "finished") && (
            <div className="text-[10px] font-black text-slate-400 flex flex-col uppercase tracking-[0.2em]">
              <span>{tc("time")}</span>
              <span
                className={`text-2xl font-black ${timeLeft <= 5 && timeLeft > 0 ? "text-red-500 animate-pulse" : "text-slate-900"}`}
              >
                {timeLeft}s
              </span>
            </div>
          )}
        </div>

        {/* Status Indicator / Messages */}
        <div className="min-h-[5rem] flex flex-col items-center justify-center mb-8 mt-6">
          {status === "countdown" && countdownNum !== null && (
            <div className="text-7xl font-black text-blue-600 animate-bounce tracking-tighter">
              {countdownNum}
            </div>
          )}
          {status === "playing" && stimulus === null && (
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] animate-pulse">
              {t("wait")}
            </p>
          )}
          {status === "finished" && breakdown && (
            <div className="text-center">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-2">
                {tc("accuracy")}
              </p>
              <div className="text-7xl font-black text-slate-900 mb-4 tracking-tighter">
                {breakdown.total}
              </div>
              <div className="bg-slate-50 px-6 py-2 rounded-full border border-slate-100">
                <p className="text-xs font-black text-slate-600">
                  {breakdown.inhibition < 70
                    ? t("feedback.focus")
                    : breakdown.inhibition >= 90 && breakdown.accuracy > 80
                      ? t("feedback.excellent")
                      : breakdown.accuracy > 85
                        ? t("feedback.precision")
                        : t("feedback.good")}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Central Display Area */}
        {status === "playing" ? (
          <div className="relative w-48 h-48 flex items-center justify-center mb-10">
            {/* The Stimulus */}
            {stimulus && (
              <div
                className={`
                w-44 h-44 rounded-full shadow-2xl transition-all duration-75
                ${stimulus === "go" ? "bg-emerald-500 shadow-emerald-500/40" : "bg-red-500 shadow-red-500/40"}
                ${hasPressed ? "scale-90 opacity-20 blur-sm" : "animate-in zoom-in-50 duration-75 scale-100 opacity-100"}
              `}
              />
            )}

            {/* Blank placeholder */}
            {!stimulus && (
              <div className="w-16 h-16 rounded-full border-4 border-dashed border-slate-100 bg-slate-50/50" />
            )}
          </div>
        ) : status === "finished" && breakdown ? (
          <div className="w-full grid grid-cols-1 gap-3 mb-10">
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {t("reflexes")}
              </span>
              <span
                className={`font-black text-lg ${breakdown.accuracy < 80 ? "text-orange-500" : "text-slate-900"}`}
              >
                {breakdown.accuracy}%
              </span>
            </div>
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {t("inhibition")}
              </span>
              <span
                className={`font-black text-lg ${breakdown.inhibition < 80 ? "text-red-500" : "text-slate-900"}`}
              >
                {breakdown.inhibition}%
              </span>
            </div>
            <div className="flex justify-between items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                {t("speed")}
              </span>
              <span className="font-black text-lg text-blue-600">
                {breakdown.avgReactionTimeMs}ms
              </span>
            </div>
          </div>
        ) : (
          <div className="w-48 h-48 mb-10 flex items-center justify-center">
            <div className="w-32 h-32 rounded-full border-8 border-dashed border-slate-100 animate-[spin_20s_linear_infinite]" />
          </div>
        )}

        {/* Start Button (only for finished) */}
        {status === "finished" && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onStart();
            }}
            className="w-full bg-slate-900 text-white font-black py-5 px-10 rounded-full shadow-2xl transition-all active:scale-95 text-sm uppercase tracking-[0.2em] shadow-slate-200"
          >
            {t("restart")}
          </button>
        )}
      </div>
    </div>
  );
}
