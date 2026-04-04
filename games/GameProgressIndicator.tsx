"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";

export type GameProgress =
  | { type: "rounds"; current: number; total: number }
  | { type: "level"; value: number }
  | { type: "time"; seconds: number; urgent?: boolean }
  | { type: "bar"; value: number } // remaining percentage 0-100
  | { type: "label"; text: string };

interface GameProgressIndicatorProps {
  progress: GameProgress;
  hidden?: boolean;
}

const GameProgressIndicator = memo(function GameProgressIndicator({
  progress,
  hidden,
}: GameProgressIndicatorProps) {
  const tc = useTranslations("Common");

  if (hidden) return null;

  if (progress.type === "bar") {
    return (
      <div className="flex justify-end items-center mb-10 px-2 w-full">
        <div className="h-1.5 w-32 bg-slate-100 rounded-full overflow-hidden border border-slate-200">
          <div
            className="h-full bg-slate-900 transition-all duration-100 ease-linear rounded-full"
            style={{ width: `${progress.value}%` }}
          />
        </div>
      </div>
    );
  }

  if (progress.type === "label") {
    return (
      <div className="flex justify-end items-center mb-10 px-2 w-full">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          {progress.text}
        </span>
      </div>
    );
  }

  let content: React.ReactNode;
  if (progress.type === "rounds") {
    content = `${tc("round")}: ${progress.current} / ${progress.total}`;
  } else if (progress.type === "level") {
    content = `${tc("level")}: ${progress.value}`;
  } else {
    // time
    content = (
      <>
        {tc("time")}:{" "}
        <span className={progress.urgent ? "text-red-500 animate-pulse" : ""}>
          {progress.seconds}s
        </span>
      </>
    );
  }

  return (
    <div className="flex justify-end items-center mb-10 px-2 w-full">
      <div className="text-sm font-black text-slate-800 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 whitespace-nowrap">
        {content}
      </div>
    </div>
  );
});

export default GameProgressIndicator;
