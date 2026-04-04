"use client";

import { memo } from "react";

interface GameStimulusCardProps {
  children: React.ReactNode;
  className?: string;
  timerBar?: boolean;
  timerKey?: React.Key;
}

const GameStimulusCard = memo(function GameStimulusCard({
  children,
  className = "",
  timerBar,
  timerKey,
}: GameStimulusCardProps) {
  return (
    <div
      className={`bg-white rounded-[3.5rem] shadow-2xl border border-slate-50 flex items-center justify-center relative overflow-hidden ${className}`}
    >
      {children}
      {timerBar && (
        <div
          className="absolute bottom-0 left-0 h-1.5 bg-blue-500 transition-all duration-[2000ms] linear"
          style={{ width: "100%" }}
          key={timerKey}
        />
      )}
    </div>
  );
});

export default GameStimulusCard;
