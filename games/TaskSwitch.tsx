"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { useTaskSwitchGame } from "@/lib/games/useTaskSwitchGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";

export default function TaskSwitch({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.task-switch");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    currentRule,
    currentStimulus,
    choices,
    feedback,
    startGame,
    handleChoice,
    getFinalMetrics,
    roundsCount,
  } = useTaskSwitchGame({
    roundsCount: options?.roundsCount || 12,
    switchProbability: options?.switchProbability || 0.4,
  });

  const { finalizeScore } = useScoring("task-switch");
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
        instruction={t("instruction")}
        icon={
          <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-orange-50">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-orange-500" />
              <svg aria-hidden="true" className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              <div className="w-6 h-6 bg-orange-400" />
            </div>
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
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">
          {tc("flexibility") || "Cognitive Flexibility"}
        </p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{metrics.total}</div>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("accuracy")}</div>
            <div className="text-2xl font-black text-slate-800">{Math.round(metrics.accuracy)}%</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t("switching") || "Switching Speed"}</div>
            <div className="text-2xl font-black text-orange-600">{metrics.averageResponseTime}ms</div>
          </div>
        </div>
        <button type="button" onClick={startGame} className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95">
          {tc("startGame")}
        </button>
      </div>
    );
  }

  if (status !== "playing" || !currentStimulus) return null;

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: roundsCount }}
      hideHeader={hideHeader}
      feedback={feedback}
      command={
        <div className="flex flex-col items-center animate-in slide-in-from-top-4 duration-500">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">{t("rule")}</span>
          <span className={`text-3xl font-black ${currentRule === "color" ? "text-blue-600" : "text-purple-600"} uppercase tracking-tight`}>
            {t(currentRule)}
          </span>
        </div>
      }
      stimulus={
        <GameStimulusCard className="w-64 h-64">
          <div
            className={`w-32 h-32 transition-all duration-300 transform scale-110 shadow-2xl ${currentStimulus.color} ${currentStimulus.shape === "circle" ? "rounded-full" : "rounded-none"} animate-in zoom-in-50 duration-200`}
          />
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-2 gap-8">
          {choices.map((choice) => (
            <button type="button"
              key={choice.id}
              onClick={() => handleChoice(choice)}
              className="h-28 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl hover:border-slate-300 transition-all active:scale-95 flex flex-col items-center justify-center group"
            >
              <div className={`w-10 h-10 mb-2 group-hover:scale-110 transition-transform ${choice.color} ${choice.shape === "circle" ? "rounded-full" : "rounded-none"}`} />
              <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">{choice.colorName}</span>
            </button>
          ))}
        </div>
      }
    />
  );
}
