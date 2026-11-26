"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useRef, useState } from "react";
import { useScoring } from "@/lib/scoring";
import { makeKey, nextSymbol, symbolDigitMetrics } from "@/lib/games/symbolDigit";
import type { GameProps } from "@/games";
import CategoryShape from "@/components/CategoryShape";
import GameIdleScreen from "./GameIdleScreen";
import GameLayout from "./GameLayout";
import GameStimulusCard from "./GameStimulusCard";
import GameResults from "./GameResults";
import { CHOICE_BUTTON } from "./choiceButton";

// Nine abstract stroke glyphs with no obvious name, as in the paper test
const GLYPHS = [
  "M4 20 12 4l8 16",
  "M4 12h16M12 4v16",
  "M5 5l14 14M19 5 5 19",
  "M4 20V4h16",
  "M4 12a8 8 0 1 0 16 0a8 8 0 1 0-16 0",
  "M4 9q8-8 16 0M4 17q8-8 16 0",
  "M12 4l8 8-8 8-8-8Z",
  "M4 6h8v12h8",
  "M12 4v8M4 20a8 8 0 0 1 16 0",
];

function Glyph({ index, className }: { index: number; className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`fill-none stroke-ink ${className}`} strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
      <path d={GLYPHS[index]} />
    </svg>
  );
}

const KEYPAD = [1, 2, 3, 4, 5, 6, 7, 8, 9];

export default function SymbolDigitGame({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations("Games.symbol-digit");
  const tc = useTranslations("Common");
  const durationMs = options?.duration || 90000;

  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [key, setKey] = useState<number[]>([]);
  const [symbol, setSymbol] = useState(0);
  const [counts, setCounts] = useState({ correct: 0, errors: 0 });
  const [lastWrong, setLastWrong] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(Math.ceil(durationMs / 1000));
  const [metrics, setMetrics] = useState<ReturnType<typeof symbolDigitMetrics> | null>(null);
  const endsAt = useRef(0);
  const { finalizeScore } = useScoring("symbol-digit");

  const startGame = useCallback(() => {
    setKey(makeKey());
    setSymbol(nextSymbol(null));
    setCounts({ correct: 0, errors: 0 });
    setMetrics(null);
    endsAt.current = Date.now() + durationMs;
    setSecondsLeft(Math.ceil(durationMs / 1000));
    setStatus("playing");
  }, [durationMs]);

  const answer = useCallback(
    (digit: number) => {
      if (status !== "playing") return;
      const correct = key[symbol] === digit;
      setCounts((c) => (correct ? { ...c, correct: c.correct + 1 } : { ...c, errors: c.errors + 1 }));
      setLastWrong(!correct);
      // No pause after an answer: the score is how many you get through
      if (correct) setSymbol((s) => nextSymbol(s));
    },
    [status, key, symbol],
  );

  // Countdown from a fixed end time, so slow renders cannot stretch the test
  useEffect(() => {
    if (status !== "playing") return;
    const id = setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt.current - Date.now()) / 1000));
      setSecondsLeft(left);
      if (left === 0) setStatus("finished");
    }, 250);
    return () => clearInterval(id);
  }, [status]);

  // Digits 1-9 on the keyboard
  useEffect(() => {
    if (status !== "playing") return;
    const onKey = (e: KeyboardEvent) => {
      const digit = Number(e.key);
      if (digit >= 1 && digit <= 9) answer(digit);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [status, answer]);

  useEffect(() => {
    if (status !== "finished") return;
    const final = symbolDigitMetrics(counts.correct, counts.errors, durationMs);
    setMetrics(final);
    finalizeScore(final.total);
    onGameFinish?.(final.total, final);
  }, [status, counts, durationMs, finalizeScore, onGameFinish]);

  if (status === "idle") {
    return (
      <GameIdleScreen
        name={name}
        instruction={t("instruction")}
        icon={<CategoryShape category="speed" className="w-14 h-14" />}
        onStart={startGame}
        science={t("science")}
        curiosity={t("curiosity")}
      />
    );
  }

  if (status === "finished" && metrics) {
    return (
      <GameResults
        category="speed"
        score={metrics.total}
        stats={[
          { label: t("perMinute"), value: metrics.correctPerMinute },
          { label: tc("correct"), value: metrics.correct },
          { label: tc("accuracy"), value: `${metrics.accuracy}%`, low: metrics.accuracy < 90 },
        ]}
        onRestart={startGame}
      />
    );
  }

  // Key ordered by digit, so the answer is found by scanning for the symbol
  const legend = KEYPAD.map((digit) => ({ digit, symbol: key.indexOf(digit) }));

  return (
    <GameLayout
      progress={{ type: "time", seconds: secondsLeft, urgent: secondsLeft <= 5 }}
      hideHeader={hideHeader}
      command={
        <ol aria-label={t("legend")} className="grid grid-cols-9 border border-line rounded-xl bg-white overflow-hidden">
          {legend.map(({ digit, symbol: s }) => (
            <li key={digit} className="flex flex-col items-center gap-1 px-1.5 sm:px-2.5 py-2 border-l border-line first:border-l-0">
              <Glyph index={s} className="w-5 h-5 sm:w-7 sm:h-7" />
              <span className="text-sm font-semibold">{digit}</span>
            </li>
          ))}
        </ol>
      }
      stimulus={
        <GameStimulusCard className={`w-40 h-40 ${lastWrong ? "ring-2 ring-err" : ""}`}>
          <Glyph index={symbol} className="w-20 h-20" />
        </GameStimulusCard>
      }
      actions={
        <div className="grid grid-cols-3 gap-3 max-w-xs mx-auto">
          {KEYPAD.map((digit) => (
            <button type="button" key={digit} onClick={() => answer(digit)} className={`${CHOICE_BUTTON} text-2xl py-4`}>
              {digit}
            </button>
          ))}
        </div>
      }
    />
  );
}
