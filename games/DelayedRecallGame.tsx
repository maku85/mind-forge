"use client";

import { useTranslations } from "next-intl";
import { useDelayedRecallGame } from "@/lib/games/useDelayedRecallGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import { useEffect } from "react";
import type { GameProps } from "./index";

export default function DelayedRecallGame({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations('Games.delayed-recall');
  const tc = useTranslations('Common');
  
  const {
    status,
    choices,
    selected,
    results,
    toggleSelection,
    startGame,
    submitRecall
  } = useDelayedRecallGame({
    targets: options?.targets || [],
    poolSize: options?.poolSize || 12
  });

  const { finalizeScore } = useScoring("delayed-recall");

  useEffect(() => {
    if (status === "finished" && results) {
       finalizeScore(results.total);
       if (onGameFinish) {
         onGameFinish(results.total, results);
       }
    }
  }, [status, results, finalizeScore, onGameFinish]);

  // Auto-start since it's the final routine step
  useEffect(() => {
    if (status === 'idle') {
      startGame();
    }
  }, [status, startGame]);

  if (status === "finished" && results) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-10 text-center animate-in fade-in zoom-in duration-500">
        <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">{t('consolidation')}</p>
        <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{results.total}</div>
        
        <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
           <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('hits')}</div>
              <div className="text-2xl font-black text-slate-800">{results.hits} / {options?.targets?.length}</div>
           </div>
           <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
              <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('intruders')}</div>
              <div className="text-2xl font-black text-red-500">{results.intruders}</div>
           </div>
        </div>

        <p className="text-slate-400 text-xs font-bold leading-relaxed max-w-xs mx-auto italic mb-10">
          {t('description')}
        </p>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col p-8 animate-in fade-in duration-300 bg-white">
      {!hideHeader && (
        <div className="flex justify-between items-center mb-10 px-2">
           <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
             ← {tc('quit')}
           </Link>
           <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('finalRecall')}</div>
        </div>
      )}

      <div className="flex-1 flex flex-col items-center max-w-2xl mx-auto w-full">
         <div className="text-center mb-12">
            <h2 className="text-3xl font-black text-slate-900 mb-2 tracking-tight">{name}</h2>
            <p className="text-slate-500 text-sm font-medium">{t('prompt')}</p>
         </div>

         <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 w-full mb-16">
            {choices.map((word) => {
               const isSelected = selected.includes(word);
               return (
                 <button
                   key={word}
                   onClick={() => toggleSelection(word)}
                   className={`
                     p-6 rounded-[2rem] border-2 transition-all duration-300 font-bold text-center
                     ${isSelected 
                       ? 'bg-slate-900 border-slate-900 text-white shadow-xl scale-95' 
                       : 'bg-white border-slate-100 text-slate-600 hover:border-slate-300 hover:bg-slate-50'}
                   `}
                 >
                   {word}
                 </button>
               );
            })}
         </div>

         <button
           onClick={submitRecall}
           disabled={selected.length === 0}
           className={`
             w-full max-w-xs py-5 rounded-full font-black uppercase tracking-[0.2em] text-sm transition-all shadow-2xl
             ${selected.length > 0 
               ? 'bg-blue-600 text-white hover:bg-blue-700 active:scale-95 shadow-blue-200' 
               : 'bg-slate-100 text-slate-300 cursor-not-allowed shadow-none'}
           `}
         >
           {t('confirm')}
         </button>
      </div>
    </div>
  );
}
