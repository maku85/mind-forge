"use client";

import { useTranslations } from "next-intl";
import { useSustainedAttentionGame } from "@/lib/games/useSustainedAttentionGame";
import { useScoring } from "@/lib/scoring";
import { useEffect } from "react";
import type { GameProps } from "./index";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";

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
        icon={
          <div className="w-24 h-24 bg-cyan-100 text-cyan-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-cyan-50">
            <svg aria-hidden="true" className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
            </svg>
          </div>
        }
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && results) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">
          {t("vigilance")}
        </p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">
          {results.total}
        </div>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("hitRate")}</div>
            <div className="text-2xl font-black text-slate-800">{results.accuracy}%</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("falseAlarms")}</div>
            <div className="text-2xl font-black text-red-500">{results.falseAlarms}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("time")}</div>
            <div className="text-2xl font-black text-cyan-600">{results.avgResponseTime}ms</div>
          </div>
        </div>
        <button type="button"
          onClick={startGame}
          className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
        >
          {tc("startGame")}
        </button>
      </div>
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
          <GameStimulusCard className="w-full flex-1 min-h-64">
            <div
              className="text-[12rem] font-black text-slate-900 tracking-tighter animate-in zoom-in duration-100"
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
