"use client";

import { useTranslations } from "next-intl";
import { useNBackGame } from "@/lib/games/useNBackGame";
import { useScoring } from "@/lib/scoring";
import { useEffect, useState } from "react";
import type { GameProps } from "./index";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";

export default function NBackGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.n-back");
  const tc = useTranslations("Common");
  const tcat = useTranslations("Categories");

  const {
    status,
    currentRound,
    totalRounds,
    currentStimulus,
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics,
    nLevel,
  } = useNBackGame({
    nLevel: options?.nLevel || 1,
    roundsCount: options?.roundsCount || 15,
    interval: options?.interval || 2000,
    ...options,
  });

  const { finalizeScore } = useScoring("n-back");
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
        instruction={t("instruction", { n: nLevel })}
        icon={
          <div className="w-24 h-24 bg-purple-100 text-purple-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-purple-50">
            <svg aria-hidden="true" className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
        }
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">{tcat("memory")}</p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{metrics.total}</div>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("accuracy")}</div>
            <div className="text-2xl font-black text-slate-800">{Math.round(metrics.accuracy)}%</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("time")}</div>
            <div className="text-2xl font-black text-blue-600">{metrics.avgResponseTime}ms</div>
          </div>
        </div>
        <button type="button" onClick={startGame} className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95">
          {tc("startGame")}
        </button>
      </div>
    );
  }

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: totalRounds }}
      hideHeader={hideHeader}
      feedback={feedback ? { ...feedback, correct: !!feedback.correct } : null}
      command={
        <div className="px-8 py-3 rounded-2xl bg-slate-100 font-black uppercase tracking-[0.2em] text-[10px] text-slate-500 border border-slate-50">
          {tc("level")}: {nLevel}-Back
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64" timerBar timerKey={currentRound}>
          {currentStimulus && (
            <div className={`w-32 h-32 rounded-[2.5rem] shadow-2xl transition-all duration-300 transform scale-110 ${currentStimulus.color} animate-in zoom-in-50 duration-200`} />
          )}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-8">
          <button type="button"
            onClick={() => handleResponse(true)}
            className="h-24 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl hover:border-blue-500 hover:shadow-blue-50 transition-all active:scale-90 flex flex-col items-center justify-center group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">✅</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-800">{t("match")}</span>
          </button>
          <button type="button"
            onClick={() => handleResponse(false)}
            className="h-24 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl hover:border-red-500 hover:shadow-red-50 transition-all active:scale-90 flex flex-col items-center justify-center group"
          >
            <span className="text-2xl mb-1 group-hover:scale-110 transition-transform">❌</span>
            <span className="text-[10px] font-black uppercase tracking-widest text-slate-800">{t("noMatch")}</span>
          </button>
        </div>
      }
    />
  );
}
