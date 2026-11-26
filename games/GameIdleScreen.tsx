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
    <div className="flex-1 flex flex-col bg-slate-50 animate-in fade-in duration-500 overflow-y-auto">
      {/* Hero */}
      <div className="flex flex-col items-center justify-center text-center px-10 pt-12 pb-8">
        {icon}
        <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">{name}</h1>
        <div className="text-slate-500 max-w-sm leading-relaxed font-medium text-[15px]">
          {instruction}
        </div>
        <button type="button"
          onClick={onStart}
          className="mt-10 bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
        >
          {tc("startGame")}
        </button>
      </div>

      {/* Extra sections */}
      {(science || curiosity) && (
        <div className="px-6 pb-10 flex flex-col gap-4 max-w-lg mx-auto w-full">
          {science && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-xl bg-blue-100 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                </div>
                <span className="text-[10px] font-black text-blue-600 uppercase tracking-[0.25em]">
                  {tc("science")}
                </span>
              </div>
              <div className="text-[13px] text-slate-600 leading-relaxed">{science}</div>
            </div>
          )}

          {curiosity && (
            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-8 h-8 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
                  <svg aria-hidden="true" className="w-4 h-4 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                  </svg>
                </div>
                <span className="text-[10px] font-black text-amber-600 uppercase tracking-[0.25em]">
                  {tc("curiosity")}
                </span>
              </div>
              <div className="text-[13px] text-slate-600 leading-relaxed">{curiosity}</div>
            </div>
          )}
        </div>
      )}
    </div>
  );
});

export default GameIdleScreen;
