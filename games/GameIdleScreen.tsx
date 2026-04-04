"use client";

import { memo } from "react";
import { useTranslations } from "next-intl";

interface GameIdleScreenProps {
  name: string;
  instruction: string;
  icon: React.ReactNode;
  onStart: () => void;
}

const GameIdleScreen = memo(function GameIdleScreen({
  name,
  instruction,
  icon,
  onStart,
}: GameIdleScreenProps) {
  const tc = useTranslations("Common");

  return (
    <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500 text-center">
      <div className="flex-1 flex flex-col items-center justify-center p-10">
        {icon}
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">
          {name}
        </h1>
        <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
          {instruction}
        </p>
        <button
          onClick={onStart}
          className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
        >
          {tc("startGame")}
        </button>
      </div>
    </div>
  );
});

export default GameIdleScreen;
