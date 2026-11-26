"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";
import GameProgressIndicator, { type GameProgress } from "./GameProgressIndicator";

interface GameLayoutProps {
  progress: GameProgress;
  hideHeader?: boolean;
  command?: React.ReactNode;
  stimulus: React.ReactNode;
  actions?: React.ReactNode;
  feedback?: { show: boolean; correct: boolean } | null;
}

const GameLayout = memo(function GameLayout({
  progress,
  hideHeader,
  command,
  stimulus,
  actions,
  feedback,
}: GameLayoutProps) {
  const tc = useTranslations("Common");
  return (
    <div className="flex-1 flex flex-col p-8 animate-in fade-in duration-300 relative">
      <GameProgressIndicator progress={progress} hidden={hideHeader} />

      <div className="flex-1 flex flex-col items-center justify-center gap-8">
        {command && (
          <div className="flex items-center justify-center">{command}</div>
        )}
        {stimulus}
        {actions && <div className="w-full max-w-lg">{actions}</div>}
      </div>

      {feedback?.show && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50 animate-in fade-in zoom-in duration-150">
          <div
            className={`p-10 rounded-full shadow-2xl backdrop-blur-md ${feedback.correct ? "bg-emerald-500/90 text-white" : "bg-red-500/90 text-white"}`}
          >
            {feedback.correct ? (
              <svg role="img" aria-label={tc("correct")} className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M5 13l4 4L19 7" />
              </svg>
            ) : (
              <svg role="img" aria-label={tc("wrong")} className="w-20 h-20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M6 18L18 6M6 6l12 12" />
              </svg>
            )}
          </div>
        </div>
      )}
    </div>
  );
});

export default GameLayout;
