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
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

const ICON_MAP: Record<string, React.FC<LucideProps>> = {
  Star, Heart, Zap, Flame, Leaf, Gem,
  Crown, Shield, Bell, Moon, Sun, Droplet,
  Snowflake, Compass, Diamond, Award,
};

function PatternIcon({ element, className = "w-10 h-10" }: { element: PatternElement; className?: string }) {
  if (element.icon === "placeholder") {
    return (
      <div className="w-12 h-12 bg-ink/5 rounded-xl border-2 border-dashed border-line flex items-center justify-center animate-pulse">
        <span className="text-ink-soft text-2xl font-bold">?</span>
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
        icon={<CategoryShape category="flexibility" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="flexibility"
        score={metrics.total}
        stats={[
          { label: tc("accuracy"), value: `${Math.round(metrics.accuracy)}%` },
          { label: tc("time"), value: `${Math.round((metrics.averageResponseTime / 1000) * 10) / 10} s` },
        ]}
        onRestart={startGame}
      />
    );
  }

  if (status !== "playing" || !sequence.length) return null;

  return (
    <GameLayout
      progress={{ type: "rounds", current: currentRound + 1, total: roundsCount }}
      hideHeader={hideHeader}
      feedback={feedback}
      command={
        <p className="text-center text-sm font-bold text-ink-soft tracking-[0.4em]">
          {t("complete")}:
        </p>
      }
      stimulus={
        <GameStimulusCard className="w-full max-w-lg p-8 px-10 flex-wrap gap-4">
          {sequence.map((el, i) => (
            <div key={el.id} className="flex items-center gap-4">
              <div className="transition-transform duration-300">
                <PatternIcon element={el} />
              </div>
              {i < sequence.length - 1 && (
                <span className="text-line text-xl font-bold">→</span>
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
              className="p-6 bg-white rounded-2xl border-2 border-line hover:border-ink transition-all duration-200 flex flex-col items-center justify-center gap-2 group"
            >
              <div className="transition-transform duration-200">
                <PatternIcon element={opt} className="w-10 h-10" />
              </div>
            </button>
          ))}
        </div>
      }
    />
  );
}
