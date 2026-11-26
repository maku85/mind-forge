"use client";

import { useTranslations } from "next-intl";
import { useEffect, useState } from "react";

import type { GameProps } from "./index";
import { useVisualSearchGame } from "@/lib/games/useVisualSearchGame";
import { useScoring } from "@/lib/scoring";
import GameIdleScreen from "./GameIdleScreen";
import GameProgressIndicator from "./GameProgressIndicator";
import CategoryShape from "@/components/CategoryShape";
import GameResults from "./GameResults";

export default function VisualSearch({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.visual-search");
  const tc = useTranslations("Common");

  const {
    status,
    currentRound,
    grid,
    feedback,
    startGame,
    handleItemClick,
    getFinalMetrics,
    roundsCount,
  } = useVisualSearchGame({
    itemsCount: options?.difficulty === "hard" ? 20 : 12,
    roundsCount: 8,
    ...options,
  });

  const { finalizeScore } = useScoring("visual-search");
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
        icon={<CategoryShape category="attention" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="attention"
        score={metrics.total}
        stats={[
          { label: tc("accuracy"), value: `${Math.round(metrics.accuracy)}%` },
          { label: tc("time"), value: `${metrics.averageResponseTime} ms` },
        ]}
        onRestart={startGame}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col justify-center pt-4 px-4 duration-300">
      <div className="flex-1 flex flex-col items-center justify-center p-4">
        <GameProgressIndicator
          progress={{ type: "rounds", current: currentRound + 1, total: roundsCount }}
          hidden={hideHeader}
        />
        {status === "playing" && grid && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-6 max-w-md w-full bg-white p-10 rounded-2xl border border-line">
            {grid.map((item) => (
              <button type="button"
                key={item.id}
                onClick={() => handleItemClick(item)}
                className={`
                    aspect-square rounded-2xl transition-all duration-200 transform
                      
                    ${item.color}
                    ${feedback?.show && item.isTarget ? "ring-4 ring-ok ring-offset-4" : ""}
                  `}
                aria-label={item.isTarget ? t("target") : t("distractor")}
              >
                <div className="w-1/3 h-1/3 bg-white/30 rounded-full mx-auto" />
              </button>
            ))}
          </div>
        )}
      </div>

      {feedback?.show && feedback.correct !== undefined && (
        <div
          className={`
          absolute inset-0 flex items-center justify-center pointer-events-none z-50
             duration-150
        `}
        >
          <div
            className={`
             p-8 rounded-full  
             ${feedback.correct ? "bg-ok text-white" : "bg-err text-white"}
           `}
          >
            {feedback.correct ? (
              <svg
                role="img"
                aria-label={tc("correct")}
                className="w-16 h-16"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={4}
                  d="M5 13l4 4L19 7"
                />
              </svg>
            ) : (
              <svg
                role="img"
                aria-label={tc("wrong")}
                className="w-16 h-16"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={4}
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
