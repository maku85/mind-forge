"use client";

import { useTranslations } from "next-intl";
import { useSustainedAttentionGame } from "@/lib/games/useSustainedAttentionGame";
import { useScoring } from "@/lib/scoring";
import { Link } from "@/i18n/navigation";
import { useEffect } from "react";
import type { GameProps } from "./index";

export default function SustainedAttentionGame({ name, onGameFinish, hideHeader, options }: GameProps) {
  const t = useTranslations('Games.sustained-attention');
  const tc = useTranslations('Common');
  const tcat = useTranslations('Categories');
  
  const {
    status,
    currentStimulus,
    timeLeft,
    feedback,
    results,
    progress,
    startGame,
    handleInput,
  } = useSustainedAttentionGame({
    sessionDuration: options?.duration || 60000,
    stimulusInterval: options?.interval || 1200,
    targetFrequency: options?.frequency || 0.15,
  });

  const { finalizeScore } = useScoring("sustained-attention");

  useEffect(() => {
    if (status === "finished" && results) {
      finalizeScore(results.total);
      if (onGameFinish) {
        onGameFinish(results.total, results);
      }
    }
  }, [status, results, finalizeScore, onGameFinish]);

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
          <div className="w-24 h-24 bg-cyan-100 text-cyan-600 rounded-[2rem] flex items-center justify-center mb-10 shadow-sm border border-cyan-50">
             <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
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

  if (status === "finished" && results) {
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
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-3">{t('vigilance')}</p>
          <div className="text-8xl font-black text-slate-900 mb-6 tracking-tighter">{results.total}</div>
          
          <div className="grid grid-cols-1 gap-4 w-full max-w-sm mb-10 text-left">
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('hitRate')}</div>
                <div className="text-2xl font-black text-slate-800">{results.accuracy}%</div>
             </div>
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{t('falseAlarms')}</div>
                <div className="text-2xl font-black text-red-500">{results.falseAlarms}</div>
             </div>
             <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm flex justify-between items-center px-8">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tc('time')}</div>
                <div className="text-2xl font-black text-cyan-600">{results.avgResponseTime}ms</div>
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
    <div 
      className="flex-1 flex flex-col relative select-none cursor-pointer overflow-hidden touch-none"
      onClick={handleInput}
    >
      {!hideHeader && (
        <div className="absolute top-0 left-0 w-full p-8 flex justify-between items-center z-10">
          <Link href="/" className="text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em]">
            ← {tc('quit')}
          </Link>
          <div className="h-2 w-32 bg-slate-100 rounded-full overflow-hidden">
            <div 
              className="h-full bg-slate-900 transition-all duration-100 ease-linear"
              style={{ width: `${100 - progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Main Stimulus */}
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="text-[12rem] font-black text-slate-900 tracking-tighter animate-in zoom-in duration-100" key={currentStimulus?.id}>
          {currentStimulus?.value}
        </div>
      </div>

      {/* Feedback Overlays */}
      {feedback?.show && (
        <div className={`absolute inset-0 pointer-events-none z-50 transition-opacity duration-150 ${feedback.correct ? 'bg-emerald-500/10' : 'bg-red-500/10'}`}>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className={`p-10 rounded-full backdrop-blur-sm shadow-2xl animate-in zoom-in duration-150 ${feedback.correct ? 'bg-emerald-500 text-white' : 'bg-red-500 text-white'}`}>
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
        </div>
      )}

      {/* Warning: Don't show too much UI here to avoid distraction as per requirements */}
    </div>
  );
}
