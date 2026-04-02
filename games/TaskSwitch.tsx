"use client";

import { useTranslations } from "next-intl";
import { useTaskSwitchGame } from "@/lib/games/useTaskSwitchGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import type { GameProps } from "./index";
import { useEffect, useState } from "react";

export default function TaskSwitch({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations('Games.task-switch');
  const tc = useTranslations('Common');
  
  const { 
    status, 
    currentRound, 
    currentRule, 
    currentStimulus, 
    choices,
    feedback, 
    startGame, 
    handleChoice, 
    getFinalMetrics,
    roundsCount
  } = useTaskSwitchGame({
    roundsCount: options?.roundsCount || 12,
    switchProbability: options?.switchProbability || 0.4
  });

  const { finalizeScore } = useScoring("task-switch");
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
          <div className="w-24 h-24 bg-orange-100 text-orange-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-orange-50">
             <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-orange-500" />
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                </svg>
                <div className="w-6 h-6 bg-orange-400" />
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
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">{tc('flexibility') || 'Cognitive Flexibility'}</p>
          <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{metrics.total}</div>
          
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc('accuracy')}</div>
                <div className="text-2xl font-black text-slate-800">{Math.round(metrics.accuracy)}%</div>
             </div>
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('switching') || 'Switching Speed'}</div>
                <div className="text-2xl font-black text-orange-600">{metrics.avgReactionTime}ms</div>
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

      <div className="flex-1 flex flex-col items-center justify-center p-4">
        {status === "playing" && currentStimulus && (
          <div className="w-full max-w-md flex flex-col items-center">
            {/* Rule Indicator */}
            <div className="mb-12 px-10 py-4 rounded-3xl bg-white shadow-xl border border-slate-100 flex flex-col items-center animate-in slide-in-from-top-4 duration-500">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-1">{t('rule')}</span>
               <span className={`text-3xl font-black ${currentRule === 'color' ? 'text-blue-600' : 'text-purple-600'} uppercase tracking-tight`}>
                 {t(currentRule)}
               </span>
            </div>

            {/* Stimulus */}
            <div className="bg-white w-64 h-64 rounded-[3.5rem] shadow-2xl border border-slate-50 flex items-center justify-center mb-16 relative overflow-hidden group">
               <div className={`
                 w-32 h-32 transition-all duration-300 transform scale-110 shadow-2xl
                 ${currentStimulus.color === 'blue' ? 'bg-blue-500' : 'bg-purple-500'}
                 ${currentStimulus.shape === 'circle' ? 'rounded-full' : 'rounded-none'}
                 animate-in zoom-in-50 duration-200
               `} />
            </div>

            {/* Buttons */}
            <div className="w-full grid grid-cols-2 gap-8">
               {choices.map((choice: any) => (
                 <button
                   key={choice.id}
                   onClick={() => handleChoice(choice)}
                   className="h-28 bg-white border-2 border-slate-100 rounded-[2.5rem] shadow-xl hover:border-slate-300 transition-all active:scale-95 flex flex-col items-center justify-center group"
                 >
                    <div className={`w-10 h-10 mb-2 group-hover:scale-110 transition-transform ${choice.color === 'blue' ? 'bg-blue-500' : 'bg-purple-500'} ${choice.shape === 'circle' ? 'rounded-full' : 'rounded-none'}`} />
                    <span className="text-[10px] font-black uppercase text-slate-400 tracking-widest">
                      {t(choice.color)}
                    </span>
                 </button>
               ))}
            </div>
          </div>
        )}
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
