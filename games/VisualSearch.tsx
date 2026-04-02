"use client";

import { useTranslations } from "next-intl";
import { useVisualSearchGame } from "@/lib/games/useVisualSearchGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import type { GameProps } from "./index";
import { useEffect, useState } from "react";

export default function VisualSearch({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations('Games.visual-search');
  const tc = useTranslations('Common');
  
  const { 
    status, 
    currentRound, 
    grid, 
    feedback, 
    startGame, 
    handleItemClick, 
    getFinalMetrics,
    roundsCount 
  } = useVisualSearchGame({
     itemsCount: options?.difficulty === 'hard' ? 20 : 12,
     roundsCount: 8,
     ...options
  });

  const { finalizeScore } = useScoring("visual-search");
  const [metrics, setMetrics] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    if (status === "finished") {
      const final = getFinalMetrics();
      setTimeout(() => {
        setMetrics(final);
        finalizeScore(final.total);
        if (onGameFinish) {
          onGameFinish(final.total, final);
        }
      }, 0);
    }
  }, [status, getFinalMetrics, finalizeScore, onGameFinish]);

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
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-emerald-50">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-900 mb-4 tracking-tight">{name}</h1>
          <p className="text-slate-500 max-w-sm mb-10 leading-relaxed font-medium">
             {t('instruction')}
          </p>
          <button 
            onClick={startGame}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {tc('startGame')}
          </button>
        </div>
      </div>
    );
  }

  if (status === "finished" && metrics) {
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
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">{tc('accuracy')}</p>
          <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{metrics.total}</div>
          
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc('accuracy')}</div>
                <div className="text-2xl font-black text-slate-800">{Math.round(metrics.accuracy)}%</div>
             </div>
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc('time')}</div>
                <div className="text-2xl font-black text-blue-600">{metrics.averageResponseTime}ms</div>
             </div>
          </div>

          <button 
            onClick={startGame}
            className="bg-slate-900 hover:bg-black text-white px-12 py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 transition-all active:scale-95"
          >
            {t('restart')}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 animate-in fade-in duration-300">
      {!hideHeader && (
        <div className="flex justify-between items-center mb-10 px-2">
          <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
            ← {tc('quit')}
          </Link>
          <div className="text-sm font-black text-slate-800 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100 whitespace-nowrap">
            {tc('round')}: {currentRound + 1} / {roundsCount}
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {status === "playing" && grid && (
          <div className="grid grid-cols-3 sm:grid-cols-4 gap-6 max-w-md w-full bg-white p-10 rounded-[3rem] shadow-xl border border-slate-50">
             {grid.map((item: any) => (
               <button
                  key={item.id}
                  onClick={() => handleItemClick(item)}
                  className={`
                    aspect-square rounded-2xl transition-all duration-200 transform
                    active:scale-90 hover:scale-105 shadow-sm
                    ${item.color}
                    ${feedback?.show && item.isTarget ? 'ring-4 ring-emerald-400 ring-offset-4 animate-pulse' : ''}
                  `}
                  aria-label={item.isTarget ? t('target') : t('distractor')}
               >
                  <div className="w-1/3 h-1/3 bg-white/30 rounded-full mx-auto" />
               </button>
             ))}
          </div>
        )}
      </div>

      {feedback?.show && (feedback.correct !== undefined) && (
        <div className={`
          absolute inset-0 flex items-center justify-center pointer-events-none z-50
          animate-in fade-in zoom-in duration-150
        `}>
           <div className={`
             p-8 rounded-full shadow-2xl backdrop-blur-md
             ${feedback.correct ? 'bg-emerald-500/90 text-white' : 'bg-red-500/90 text-white'}
           `}>
             {feedback.correct ? (
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M5 13l4 4L19 7" />
                </svg>
             ) : (
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={4} d="M6 18L18 6M6 6l12 12" />
                </svg>
             )}
           </div>
        </div>
      )}
    </div>
  );
}
