"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";
import { useScoring } from "@/lib/scoring";
import {
  type Card,
  INITIAL_STATE,
  KEY_CARDS,
  finalMetrics,
  makeCard,
  sortCard,
} from "@/lib/games/ruleFinder";
import type { GameProps } from "@/games";
import CategoryShape from "@/components/CategoryShape";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import GameResults from "./GameResults";
import { CHOICE_BUTTON } from "./choiceButton";

// Neutral stimulus colours and shapes, unrelated to the domain colours
const FILLS = ["fill-red-500", "fill-blue-500", "fill-emerald-500", "fill-amber-400"];
const SHAPES = [
  <circle key="c" cx="12" cy="12" r="10" />,
  <rect key="s" x="2.5" y="2.5" width="19" height="19" />,
  <path key="t" d="M12 2 22 21H2Z" />,
  <path key="p" d="M12 1.5 14.6 9h7.9l-6.4 4.7 2.4 7.6L12 16.6 5.5 21.3l2.4-7.6L1.5 9h7.9Z" />,
];

function CardFace({ card, size }: { card: Card; size: string }) {
  return (
    <span className="grid grid-cols-2 gap-1.5 place-items-center">
      {Array.from({ length: card.count + 1 }, (_, i) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: identical decorative copies
        <svg key={i} aria-hidden="true" viewBox="0 0 24 24" className={`${size} ${FILLS[card.color]}`}>
          {SHAPES[card.shape]}
        </svg>
      ))}
    </span>
  );
}

export default function RuleFinderGame({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations("Games.rule-finder");
  const tc = useTranslations("Common");
  const roundsCount = options?.roundsCount || 30;

  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [state, setState] = useState(INITIAL_STATE);
  const [card, setCard] = useState<Card | null>(null);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);
  const [metrics, setMetrics] = useState<ReturnType<typeof finalMetrics> | null>(null);
  const { finalizeScore } = useScoring("rule-finder");

  const startGame = useCallback(() => {
    setState(INITIAL_STATE);
    setCard(makeCard());
    setFeedback(null);
    setMetrics(null);
    setStatus("playing");
  }, []);

  const handleSort = (keyIndex: number) => {
    if (status !== "playing" || !card || feedback) return;
    const result = sortCard(state, card, keyIndex);
    setState(result.state);
    // The player must infer the rule from this feedback alone
    setFeedback({ show: true, correct: result.correct });
    setTimeout(() => {
      setFeedback(null);
      if (result.state.trials >= roundsCount) setStatus("finished");
      else setCard(makeCard());
    }, 600);
  };

  useEffect(() => {
    if (status !== "finished") return;
    const final = finalMetrics(state);
    setMetrics(final);
    finalizeScore(final.total);
    onGameFinish?.(final.total, final);
  }, [status, state, finalizeScore, onGameFinish]);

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
          { label: t("rulesFound"), value: metrics.categoriesCompleted },
          { label: t("perseverative"), value: metrics.perseverativeErrors, low: metrics.perseverativeErrors > 2 },
          { label: tc("accuracy"), value: `${metrics.accuracy}%` },
        ]}
        onRestart={startGame}
      />
    );
  }

  return (
    <GameLayout
      progress={{ type: "rounds", current: Math.min(state.trials + 1, roundsCount), total: roundsCount }}
      hideHeader={hideHeader}
      feedback={feedback}
      command={<p className="font-medium text-ink-soft">{t("prompt")}</p>}
      stimulus={
        <GameStimulusCard className="w-40 h-40">
          {card && <CardFace card={card} size="w-10 h-10" />}
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-4 gap-3">
          {KEY_CARDS.map((key, i) => (
            <button
              type="button"
              key={key.color}
              onClick={() => handleSort(i)}
              className={`${CHOICE_BUTTON} aspect-square p-2`}
              aria-label={t("keyCard", { n: i + 1 })}
            >
              <CardFace card={key} size="w-5 h-5 sm:w-7 sm:h-7" />
            </button>
          ))}
        </div>
      }
    />
  );
}
