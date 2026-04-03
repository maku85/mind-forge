"use client";

import { useTranslations } from "next-intl";
import { useStroopGame } from "@/lib/games/useStroopGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import { useEffect, useState } from "react";
import type { GameProps } from "./index";

export default function StroopGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.stroop");
  const tc = useTranslations("Common");
  const tcat = useTranslations("Categories");

  const {
    status,
    currentRound,
    totalRounds,
    currentStimulus,
    options: colorOptions,
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics,
  } = useStroopGame({
    roundsCount: options?.roundsCount || 12,
    incongruenceRatio: options?.incongruenceRatio || 0.7,
    timeLimit: options?.timeLimit || 3000,
    ...options,
  });

  const { finalizeScore } = useScoring("stroop");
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
          <div className="w-24 h-24 bg-red-100 text-red-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-red-50">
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
                d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-3"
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
          {tcat("inhibition")}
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
              {Math.round(metrics.incongruentAccuracy)}%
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
        {/* Stimulus Word */}
        <div className="bg-white w-full max-w-md aspect-video rounded-[3.5rem] shadow-2xl border border-slate-50 flex items-center justify-center mb-16 relative overflow-hidden group transition-all duration-500">
          {currentStimulus && (
            <h2
              className={`
               text-7xl font-black tracking-tighter transition-all duration-300 transform scale-110
               ${currentStimulus.colorClass}
               animate-in zoom-in-50 duration-200
             `}
            >
              {t(currentStimulus.word.toLowerCase())}
            </h2>
          )}
        </div>

        {/* Action Buttons */}
        <div className="w-full max-w-md grid grid-cols-2 gap-6">
          {colorOptions.map((opt) => (
            <button
              key={opt.name}
              onClick={() => handleResponse(opt.name)}
              className="group h-24 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl hover:border-slate-300 hover:shadow-2xl transition-all active:scale-90 flex flex-col items-center justify-center"
            >
              <div
                className={`w-10 h-10 rounded-full ${opt.bgClass} mb-2 shadow-sm group-hover:scale-110 transition-transform`}
              />
              <span className="text-[10px] font-black uppercase tracking-widest text-slate-800">
                {t(opt.name.toLowerCase())}
              </span>
            </button>
          ))}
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
