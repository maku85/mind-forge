"use client";

import { useTranslations } from "next-intl";
import { useMemorySequence } from "@/lib/games/useMemorySequence";
import { Link } from "@/i18n/navigation";
import { useEffect } from "react";
import { useScoring } from "@/lib/scoring";

const GRID_COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-green-500",
  "bg-yellow-400"
];

const GRID_ACTIVE_COLORS = [
  "bg-red-300 ring-4 ring-red-300 shadow-[0_0_20px_rgba(239,68,68,0.8)] scale-105",
  "bg-blue-300 ring-4 ring-blue-300 shadow-[0_0_20px_rgba(59,130,246,0.8)] scale-105",
  "bg-green-300 ring-4 ring-green-300 shadow-[0_0_20px_rgba(34,197,94,0.8)] scale-105",
  "bg-yellow-200 ring-4 ring-yellow-200 shadow-[0_0_20px_rgba(250,204,21,0.8)] scale-105"
];

export default function MemorySequence({ name, onGameFinish, hideHeader, options }: import('./index').GameProps) {
  const t = useTranslations('Games.memory-sequence');
  const tc = useTranslations('Common');
  
  const { status, activeCell, sequenceLength, startGame, handleInput } = useMemorySequence({
    gridSize: 4,
    showSpeedMs: options?.speed === 'fast' ? 400 : 600,
    delayBetweenMs: options?.speed === 'fast' ? 150 : 250,
    initialSequenceLength: options?.startLevel || 1,
  });

  const { currentScore, updateScore, finalizeScore, resetScore } = useScoring("memory-sequence");

  // Keep current score in sync with sequence length
  useEffect(() => {
    if (status === "showing" || status === "input") {
      updateScore(sequenceLength);
    }
  }, [sequenceLength, status, updateScore]);

  // Finalize the score on game over. The final achieved score is the length user successfully recalled.
  useEffect(() => {
    if (status === "game_over") {
      const level = sequenceLength > 1 ? sequenceLength - 1 : 0;
      // Normalize to 0-100: level 12 = 100 (benchmark for elite performance)
      const normalizedScore = Math.min(100, Math.round((level / 12) * 100));
      finalizeScore(level); // keep raw level for UI display ("Level: 8")
      if (onGameFinish) {
        setTimeout(() => onGameFinish(normalizedScore, { accuracy: 100, level }), 1500);
      }
    }
  }, [status, sequenceLength, finalizeScore, onGameFinish]);

  const onStart = () => {
    resetScore();
    startGame();
  };

  if (status === "idle") {
    return (
      <div className="flex-1 flex flex-col bg-slate-50 min-h-screen animate-in fade-in duration-500 text-center">
        {!hideHeader && (
          <div className="w-full bg-white/50 backdrop-blur-xl py-4 px-8 flex justify-between items-center z-10 border-b border-slate-100">
            <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
              ← {tc('back')}
            </Link>
          </div>
        )}
        <div className="flex-1 flex flex-col items-center justify-center p-10">
          <div className="w-24 h-24 bg-purple-100 text-purple-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-purple-50">
             <div className="grid grid-cols-2 gap-1.5 p-3">
                <div className="w-6 h-6 rounded-lg bg-red-500" />
                <div className="w-6 h-6 rounded-lg bg-blue-500" />
                <div className="w-6 h-6 rounded-lg bg-emerald-500" />
                <div className="w-6 h-6 rounded-lg bg-amber-500" />
             </div>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">{name}</h1>
          <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
             {t('instruction')}
          </p>
          <button 
            onClick={onStart}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {tc('startGame')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 w-full bg-slate-50 flex flex-col items-center justify-center py-6 px-4">
      {!hideHeader && (
        <div className="w-full max-w-lg mb-8 flex justify-between items-center px-4">
          <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
            ← {tc('quit')}
          </Link>
          <div className="flex flex-col items-end">
            <div className="text-sm font-black text-slate-800 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 whitespace-nowrap">
              {tc('level')}: {currentScore}
            </div>
          </div>
        </div>
      )}

      <div className={`bg-white p-10 rounded-[3rem] shadow-xl w-full max-w-md flex flex-col items-center transition-all duration-500 border border-slate-50 ${status === 'game_over' ? 'shadow-red-500/20' : ''}`}>
        {/* Status indicator */}
        <div className="mb-10 min-h-[3.5rem] text-center flex items-center justify-center">
          {status === "showing" && (
            <div className="bg-blue-600 text-white font-black px-8 py-3 rounded-2xl animate-pulse shadow-lg shadow-blue-100 uppercase tracking-[0.2em] text-[10px]">
              {t('watch')}
            </div>
          )}
          {status === "input" && (
            <div className="bg-emerald-500 text-white font-black px-8 py-3 rounded-2xl shadow-lg shadow-emerald-100 uppercase tracking-[0.2em] text-[10px] animate-in slide-in-from-top-1 duration-300">
              {t('repeat')}
            </div>
          )}
          {status === "game_over" && (
            <div className="text-red-500 font-black text-3xl uppercase tracking-tighter animate-bounce">
              {t('error')}
            </div>
          )}
        </div>

        {/* Game Grid */}
        <div className={`grid grid-cols-2 gap-4 w-full aspect-square mb-10 p-6 rounded-[2.5rem] transition-colors duration-500 bg-slate-50 ${status === 'game_over' ? 'bg-red-50' : ''}`}>
          {[0, 1, 2, 3].map((index) => {
            const isActive = activeCell === index;
            const baseColor = GRID_COLORS[index];
            const activeColor = GRID_ACTIVE_COLORS[index];
            
            return (
              <button
                key={index}
                onClick={() => handleInput(index)}
                disabled={status !== "input"}
                className={`
                  w-full h-full rounded-3xl transition-all duration-300 transform
                  ${isActive ? activeColor : baseColor} 
                  ${status === "input" ? "hover:scale-105 active:scale-95 cursor-pointer shadow-md hover:shadow-xl brightness-105" : "cursor-default opacity-85"}
                  ${status === "game_over" ? "opacity-30 grayscale blur-[1px]" : ""}
                `}
                aria-label={tc('round') + " " + index}
              />
            );
          })}
        </div>

        {/* Controls */}
        <div className="w-full">
          {status === "game_over" && (
            <button
              onClick={onStart}
              className="text-white font-black py-5 px-10 rounded-full shadow-2xl transition-all active:scale-95 text-sm uppercase tracking-[0.2em] w-full bg-slate-900 shadow-slate-200"
            >
              {tc('startGame')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
