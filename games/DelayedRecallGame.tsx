"use client";

import { useTranslations } from "next-intl";
import { useDelayedRecallGame } from "@/lib/games/useDelayedRecallGame";
import { useScoring } from "@/lib/scoring";
import { useEffect, useMemo } from "react";
import type { GameProps } from "./index";
import GameProgressIndicator from "./GameProgressIndicator";
import GameResults from "./GameResults";
import CategoryShape from "@/components/CategoryShape";
import { Link } from "@/i18n/navigation";

export default function DelayedRecallGame({
  name,
  onGameFinish,
  hideHeader,
  options,
}: GameProps) {
  const t = useTranslations("Games.delayed-recall");
  const tDaily = useTranslations("DailyTraining");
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

  const hasTargets = (options?.targets?.length ?? 0) > 0;

  // Auto-start since it's the final routine step
  useEffect(() => {
    if (status === "idle" && hasTargets) {
      startGame();
    }
  }, [status, startGame, hasTargets]);

  // Opened from the game list: there are no memorized words to test
  if (!hasTargets) {
    return (
      <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-12">
        <CategoryShape category="memory" className="w-14 h-14" />
        <h1 className="mt-6 text-4xl font-bold">{name}</h1>
        <p className="mt-4 text-lg text-ink-soft max-w-[60ch]">{t("onlyInSession")}</p>
        <Link
          href="/daily"
          className="mt-8 inline-flex rounded-full bg-ink px-8 py-3.5 font-semibold text-paper hover:bg-ink/85"
        >
          {tDaily("start")}
        </Link>
      </div>
    );
  }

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
    <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-8">
      <GameProgressIndicator
        progress={{ type: "label", text: t("finalRecall") }}
        hidden={hideHeader}
      />

      <div>
        <h2 className="text-3xl font-bold">{name}</h2>
        <p className="mt-2 text-lg text-ink-soft">{t("prompt")}</p>

        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 gap-3">
          {choices.map((word) => {
            const isSelected = selected.includes(word);
            return (
              <button type="button"
                key={word}
                onClick={() => toggleSelection(word)}
                className={`
                     p-5 rounded-xl border-2 font-semibold
                     ${
                       isSelected
                         ? "bg-ink border-ink text-white"
                         : "bg-white border-line hover:border-ink"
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
             mt-10 rounded-full px-8 py-3.5 font-semibold
             ${
               selected.length > 0
                 ? "bg-ink text-paper hover:bg-ink/85"
                 : "bg-ink/10 text-ink-soft cursor-not-allowed"
             }
           `}
        >
          {t("confirm")}
        </button>
      </div>
    </div>
  );
}
