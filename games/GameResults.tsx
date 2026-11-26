"use client";

import { useTranslations } from "next-intl";
import CategoryShape from "@/components/CategoryShape";

export type ResultStat = {
  label: string;
  value: React.ReactNode;
  /** Highlights a weak value */
  low?: boolean;
};

export default function GameResults({
  category,
  score,
  stats,
  note,
  onRestart,
}: {
  category: string;
  score: number;
  stats: ResultStat[];
  note?: React.ReactNode;
  onRestart?: () => void;
}) {
  const tc = useTranslations("Common");
  const tcat = useTranslations("Categories");

  return (
    <div className="flex-1 w-full max-w-2xl mx-auto px-6 py-12">
      <p className="flex items-center gap-2 font-medium text-ink-soft">
        <CategoryShape category={category} />
        {tcat(category)}
      </p>
      <p className="mt-2 text-8xl font-extrabold leading-none">
        {score}
        <span className="text-2xl font-medium text-ink-soft"> / 100</span>
      </p>

      <dl className="mt-10 pt-6 border-t border-line grid grid-cols-2 sm:grid-cols-3 gap-6">
        {stats.map((stat) => (
          <div key={stat.label}>
            <dt className="text-sm text-ink-soft">{stat.label}</dt>
            <dd className={`mt-1 text-2xl font-bold ${stat.low ? "text-err" : ""}`}>{stat.value}</dd>
          </div>
        ))}
      </dl>

      {note && <p className="mt-8 text-ink-soft max-w-[60ch]">{note}</p>}

      {onRestart && (
        <button
          type="button"
          onClick={onRestart}
          className="mt-10 rounded-full bg-ink px-8 py-3.5 font-semibold text-paper hover:bg-ink/85"
        >
          {tc("playAgain")}
        </button>
      )}
    </div>
  );
}
