"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";

interface GameIdleScreenProps {
  name: string;
  instruction: React.ReactNode;
  icon: React.ReactNode;
  onStart: () => void;
  science?: React.ReactNode;
  curiosity?: React.ReactNode;
}

const GameIdleScreen = memo(function GameIdleScreen({
  name,
  instruction,
  icon,
  onStart,
  science,
  curiosity,
}: GameIdleScreenProps) {
  const tc = useTranslations("Common");

  return (
    <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-12">
      {icon}
      <h1 className="mt-6 text-4xl font-bold">{name}</h1>
      <div className="mt-4 text-lg text-ink-soft max-w-[60ch]">{instruction}</div>
      <button
        type="button"
        onClick={onStart}
        className="mt-8 rounded-full bg-ink px-8 py-3.5 font-semibold text-paper hover:bg-ink/85"
      >
        {tc("startGame")}
      </button>

      {science && (
        <section className="mt-14 pt-8 border-t border-line">
          <h2 className="font-semibold mb-2">{tc("science")}</h2>
          <div className="text-ink-soft leading-relaxed max-w-[65ch]">{science}</div>
        </section>
      )}
      {curiosity && (
        <section className="mt-8">
          <h2 className="font-semibold mb-2">{tc("curiosity")}</h2>
          <div className="text-ink-soft leading-relaxed max-w-[65ch]">{curiosity}</div>
        </section>
      )}
    </div>
  );
});

export default GameIdleScreen;
