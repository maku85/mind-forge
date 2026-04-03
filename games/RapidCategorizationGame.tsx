"use client";

import { useTranslations } from "next-intl";
import { useRapidCategorizationGame } from "@/lib/games/useRapidCategorizationGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import type { GameProps } from "./index";

export default function RapidCategorizationGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.rapid-categorization");
  const tc = useTranslations("Common");
  const tcat = useTranslations("Categories");

  const {
    status,
    currentRound,
    totalRounds,
    currentStimulus,
    feedback,
    timeLimit,
    startGame,
    handleResponse,
    getFinalMetrics,
  } = useRapidCategorizationGame({
    roundsCount: options?.roundsCount || 15,
    timeLimit: options?.timeLimit || 2000,
    ...options,
  });

  const { finalizeScore } = useScoring("rapid-categorization");
  const [metrics, setMetrics] = useState<any>(null);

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
      <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500">
        <div className="flex-1 flex flex-col items-center justify-center p-10 text-center">
          <div className="w-24 h-24 bg-blue-100 text-blue-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-blue-50">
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
                d="M13 10V3L4 14h7v7l9-11h-7z"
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
            onClick={startGame}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {tc("startGame")}
          </button>
        </div>
      </div>
    );
  }

  if (status === "finished" && metrics) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">
          {tcat("speed")}
        </p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">
          {metrics.total}
        </div>

        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {tc("accuracy")}
            </div>
            <div className="text-2xl font-black text-slate-800">
              {Math.round(metrics.accuracy)}%
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
              {tc("time")}
            </div>
            <div className="text-2xl font-black text-blue-600">
              {metrics.avgResponseTime}ms
            </div>
          </div>
        </div>

        <button
          onClick={startGame}
          className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
        >
          {tc("startGame")}
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 animate-in fade-in duration-300">
      {!hideHeader && (
        <div className="flex justify-end items-center mb-10 px-2">
          <div className="text-sm font-black text-slate-800 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 whitespace-nowrap">
            {tc("round")}: {currentRound + 1} / {totalRounds}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {/* Stimulus numeral */}
        <div className="bg-white w-full max-w-md aspect-video rounded-[3.5rem] shadow-2xl border border-slate-50 flex items-center justify-center mb-16 relative overflow-hidden group transition-all duration-500">
          {currentStimulus && (
            <h2
              className={`
               text-[10rem] font-black tracking-tighter transition-all duration-300 transform scale-110
               text-slate-900
               animate-in zoom-in-50 duration-200
             `}
            >
              {currentStimulus.value}
            </h2>
          )}

          {/* Visual Timer Bar */}
          <div
            className="absolute bottom-0 left-0 h-1.5 bg-blue-500 transition-all duration-[2000ms] linear"
            style={{ width: "100%" }}
            key={currentRound}
          />
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-md grid grid-cols-2 gap-8">
          <button
            onClick={() => handleResponse("even")}
            className="h-32 bg-white border-2 border-slate-100 rounded-[3rem] shadow-xl hover:border-slate-300 hover:shadow-2xl transition-all active:scale-90 flex flex-col items-center justify-center"
          >
            <span className="text-3xl font-black text-slate-900">
              {t("even")}
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">
              {t("classify")}
            </span>
          </button>
          <button
            onClick={() => handleResponse("odd")}
            className="h-32 bg-white border-2 border-slate-100 rounded-[3rem] shadow-xl hover:border-slate-300 hover:shadow-2xl transition-all active:scale-90 flex flex-col items-center justify-center"
          >
            <span className="text-3xl font-black text-slate-900">
              {t("odd")}
            </span>
            <span className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mt-2">
              {t("classify")}
            </span>
          </button>
        </div>
      </div>

      {feedback?.show && (
        <div
          className={`
          absolute inset-0 flex items-center justify-center pointer-events-none z-50
          animate-in fade-in zoom-in duration-150
        `}
        >
          <div
            className={`
             p-10 rounded-full shadow-2xl backdrop-blur-md
             ${feedback.correct ? "bg-emerald-500/90 text-white" : "bg-red-500/90 text-white"}
           `}
          >
            {feedback.correct ? (
              <svg
                className="w-20 h-20"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={5}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                className="w-20 h-20"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={5}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
