"use client";

import { useTranslations } from "next-intl";
import { useDelayedRecallGame } from "@/lib/games/useDelayedRecallGame";
import { useScoring } from "@/lib/scoring";
import { useEffect, useMemo } from "react";
import type { GameProps } from "./index";
import GameProgressIndicator from "./GameProgressIndicator";
import GameResults from "./GameResults";

export default function DelayedRecallGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.delayed-recall");
  const distractors = useMemo(() => t("words").split(","), [t]);

  const {
    status,
    choices,
    selected,
    results,
    toggleSelection,
    startGame,
    submitRecall,
  } = useDelayedRecallGame({
    targets: options?.targets || [],
    distractors,
    poolSize: options?.poolSize || 12,
  });

  const { finalizeScore } = useScoring("delayed-recall");

  useEffect(() => {
    if (status === "finished" && results) {
      finalizeScore(results.total);
      if (onGameFinish) {
        onGameFinish(results.total, results);
      }
    }
  }, [status, results, finalizeScore, onGameFinish]);

  // Auto-start since it's the final routine step
  useEffect(() => {
    if (status === "idle") {
      startGame();
    }
  }, [status, startGame]);

  if (status === "finished" && results) {
    return (
      <GameResults
        category="memory"
        score={results.total}
        stats={[
          { label: t("hits"), value: `${results.hits} / ${options?.targets?.length ?? 0}` },
          { label: t("intruders"), value: results.intruders, low: results.intruders > 0 },
        ]}
        note={t("description")}
      />
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 duration-300 bg-white">
      <GameProgressIndicator
        progress={{ type: "label", text: t("finalRecall") }}
        hidden={hideHeader}
      />

      <div className="flex-1 flex flex-col items-center max-w-2xl mx-auto w-full">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-ink mb-2">
            {name}
          </h2>
          <p className="text-ink-soft text-sm font-medium">{t("prompt")}</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mb-16">
          {choices.map((word) => {
            const isSelected = selected.includes(word);
            return (
              <button type="button"
                key={word}
                onClick={() => toggleSelection(word)}
                className={`
                     p-6 rounded-2xl border-2 transition-all duration-300 font-bold text-center
                     ${
                       isSelected
                         ? "bg-ink border-ink text-white"
                         : "bg-white border-line text-ink-soft hover:border-ink hover:bg-paper"
                     }
                   `}
              >
                {word}
              </button>
            );
          })}
        </div>

        <button type="button"
          onClick={submitRecall}
          disabled={selected.length === 0}
          className={`
             w-full max-w-xs py-5 rounded-full font-bold  tracking-[0.2em] text-sm transition-all 
             ${
               selected.length > 0
                 ? "bg-ink text-paper hover:bg-ink/85"
                 : "bg-ink/5 text-ink-soft cursor-not-allowed "
             }
           `}
        >
          {t("confirm")}
        </button>
      </div>
    </div>
  );
}
