"use client";

import { useTranslations } from "next-intl";
import { usePatternMatchGame, PatternElement } from "@/lib/games/usePatternMatchGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import type { GameProps } from "./index";
import { useEffect, useState } from "react";

export default function PatternMatch({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations('Games.pattern-match');
  const tc = useTranslations('Common');
  
  const { 
    status, 
    currentRound, 
    sequence, 
    options_list, 
    feedback, 
    startGame, 
    handleOptionSelect, 
    getFinalMetrics,
    roundsCount 
  } = usePatternMatchGame({
     difficulty: options?.difficulty || 'medium',
     ...options
  });

  const { finalizeScore } = useScoring("pattern-match");
  const [metrics, setMetrics] = useState<Record<string, any> | null>(null);

  useEffect(() => {
    if (status === "finished") {
      const final = getFinalMetrics();
      // Asynchronous update to avoid cascading render warnings
      setTimeout(() => {
        setMetrics(final);
        finalizeScore(final.total);
        if (onGameFinish) {
          onGameFinish(final.total, final);
        }
      }, 0);
    }
  }, [status, getFinalMetrics, finalizeScore, onGameFinish]);

  const renderShape = (element: PatternElement) => {
    if (element.type === "placeholder") {
      return (
        <div className="w-12 h-12 bg-slate-100 rounded-xl border-2 border-dashed border-slate-300 flex items-center justify-center animate-pulse">
           <span className="text-slate-300 text-2xl font-black">?</span>
        </div>
      );
    }

    const baseClass = `w-12 h-12 ${element.color} shadow-sm transition-transform duration-300`;
    
    switch (element.type) {
      case "circle":
        return <div className={`${baseClass} rounded-full`} />;
      case "square":
        return <div className={`${baseClass} rounded-lg`} />;
      case "triangle":
        return <div className={`${baseClass} [clip-path:polygon(50%_0%,0%_100%,100%_100%)]`} />;
      case "hexagon":
        return <div className={`${baseClass} [clip-path:polygon(25%_0%,75%_0%,100%_50%,75%_100%,25%_100%,0%_50%)]`} />;
      default:
        return <div className={`${baseClass} rounded-md`} />;
    }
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
          <div className="w-24 h-24 bg-amber-100 text-amber-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-amber-50">
             <div className="flex gap-1.5 h-8 items-center">
                <div className="w-4 h-4 rounded-full bg-amber-500" />
                <div className="w-4 h-4 bg-amber-400" />
                <div className="w-0 h-0 border-l-[10px] border-l-transparent border-r-[10px] border-r-transparent border-b-[18px] border-b-amber-300" />
             </div>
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
                <div className="text-2xl font-black text-blue-600">{Math.round(metrics.averageResponseTime / 1000 * 10) / 10}s</div>
             </div>
          </div>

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

      {/* Sequence Display */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <div className="flex flex-wrap items-center justify-center gap-6 bg-white p-12 rounded-[3.5rem] shadow-xl border border-slate-50 mb-16 px-16 relative">
          <div className="absolute top-0 right-0 p-8 opacity-5">
             <svg className="w-24 h-24 text-slate-900" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2m0 3.45L18.15 19H5.85L12 5.45z"/></svg>
          </div>
           {sequence.map((el: PatternElement, i: number) => (
             <div key={el.id} className="flex items-center gap-6">
               <div className="transform transition-transform hover:scale-110 duration-500">
                  {renderShape(el)}
               </div>
               {i < sequence.length - 1 && <span className="text-slate-200 text-2xl font-black opacity-50">→</span>}
             </div>
           ))}
        </div>

        {/* Options */}
        <div className="w-full max-w-lg">
           <p className="text-center text-[10px] font-black text-slate-400 uppercase tracking-[0.4em] mb-8">{t('complete')}:</p>
           <div className="grid grid-cols-3 gap-8">
              {options_list.map((opt: PatternElement) => (
                <button
                  key={opt.id}
                  onClick={() => handleOptionSelect(opt)}
                  className={`
                    p-8 bg-white rounded-[2.5rem] border border-slate-100
                    hover:border-amber-200 hover:shadow-2xl transition-all duration-300
                    flex items-center justify-center transform active:scale-90
                    shadow-sm group
                  `}
                >
                  <div className="group-hover:scale-125 transition-transform duration-500">
                     {renderShape(opt)}
                  </div>
                </button>
              ))}
           </div>
        </div>
      </div>

      {feedback?.show && (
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
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M5 13l4 4L19 7" />
                </svg>
             ) : (
                <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={5} d="M6 18L18 6M6 6l12 12" />
                </svg>
             )}
           </div>
        </div>
      )}
    </div>
  );
}
