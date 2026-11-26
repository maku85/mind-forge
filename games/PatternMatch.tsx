"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";
import {
  Star, Heart, Zap, Flame, Leaf, Gem,
  Crown, Shield, Bell, Moon, Sun, Droplet,
  Snowflake, Compass, Diamond, Award,
  type LucideProps,
} from "lucide-react";

import type { GameProps } from "./index";
import {
  type PatternElement,
  usePatternMatchGame,
} from "@/lib/games/usePatternMatchGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";

const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  Star, Heart, Zap, Flame, Leaf, Gem,
  Crown, Shield, Bell, Moon, Sun, Droplet,
  Snowflake, Compass, Diamond, Award,
};

function PatternIcon({ element, className = "w-10 h-10" }: { element: PatternElement; className?: string }) {
  if (element.icon === "placeholder") {
    return (
      <div className="w-12 h-12 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center animate-pulse">
        <span className="text-slate-300 text-2xl font-black">?</span>
      </div>
    );
  }
  const Icon = ICON_MAP[element.icon];
  if (!Icon) return null;
  return <Icon className={`${className} ${element.color}`} strokeWidth={2.5} />;
}

export default function PatternMatch({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.pattern-match");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    sequence,
    options_list,
    feedback,
    startGame,
    handleOptionSelect,
    getFinalMetrics,
    roundsCount,
  } = usePatternMatchGame({
    difficulty: options?.difficulty || "medium",
    ...options,
  });

  const { finalizeScore } = useScoring("pattern-match");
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
          <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-amber-50">
            <div className="flex gap-2 items-center">
              <Star className="w-6 h-6 text-amber-500" strokeWidth={2.5} />
              <Heart className="w-6 h-6 text-amber-400" strokeWidth={2.5} />
              <Zap className="w-6 h-6 text-amber-300" strokeWidth={2.5} />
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
          {tc("accuracy")}
        </p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">
          {metrics.total}
        </div>
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("accuracy")}</div>
            <div className="text-2xl font-black text-slate-800">{Math.round(metrics.accuracy)}%</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
            <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc("time")}</div>
            <div className="text-2xl font-black text-blue-600">
              {Math.round((metrics.averageResponseTime / 1000) * 10) / 10}s
            </div>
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

  if (status !== "playing" || !sequence.length) return null;

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: roundsCount }}
      hideHeader={hideHeader}
      feedback={feedback}
      command={
        <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]">
          {t("complete")}:
        </p>
      }
      stimulus={
        <GameStimulusCard className="w-full max-w-lg p-8 px-10 flex-wrap gap-4">
          {sequence.map((el, i) => (
            <div key={el.id} className="flex items-center gap-4">
              <div className="transition-transform hover:scale-110 duration-300">
                <PatternIcon element={el} />
              </div>
              {i < sequence.length - 1 && (
                <span className="text-slate-200 text-xl font-black">→</span>
              )}
            </div>
          ))}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-3 gap-6">
          {options_list.map((opt: PatternElement) => (
            <button type="button"
              key={opt.id}
              onClick={() => handleOptionSelect(opt)}
              className="p-6 bg-white rounded-[2rem] border-2 border-slate-100 hover:border-amber-300 hover:shadow-xl transition-all duration-200 flex flex-col items-center justify-center gap-2 active:scale-90 group"
            >
              <div className="group-hover:scale-110 transition-transform duration-200">
                <PatternIcon element={opt} className="w-10 h-10" />
              </div>
            </button>
          ))}
        </div>
      }
    />
  );
}
