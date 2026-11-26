"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useState, useEffect, useMemo, useTransition, ViewTransition } from "react";
import { getGameById } from "@/games";
import { getCognitiveProfile, type GameMetrics } from "@/lib/storage";
import { useDailyProgress } from "@/lib/useDailyProgress";
import { useDailyRoutineAdvanced } from "@/lib/useDailyRoutineAdvanced";
import ProgressDashboardAdvanced from "@/components/ProgressDashboardAdvanced";

type SessionStep = "intro" | "memorize" | "playing" | "transition" | "results";

export default function DailyContent() {
  const t = useTranslations('DailyTraining');
  const tg = useTranslations('Games');
  const tc = useTranslations('Common');
  const tt = useTranslations('GameTransitions');
  const catT = useTranslations("Categories");
  const dashT = useTranslations("Dashboard");
  const profT = useTranslations("Profile");
  
  const [step, setStep] = useState<SessionStep>("intro");
  const [gameIndex, setGameIndex] = useState(0);
  const [scores, setScores] = useState<Record<string, number>>({});
  const [metrics, setMetrics] = useState<Record<string, GameMetrics>>({});
  const [sessionRecallTargets, setSessionRecallTargets] = useState<string[]>([]);
  
  const { history, recordSession, generateFeedback } = useDailyProgress();
  const [, startTransitionStep] = useTransition();
  const cognitiveProfile = useMemo(() => getCognitiveProfile(), []);
  const { sequence: rawRoutine, motivationalMessage, sessionTarget, estimatedTotalScore } = useDailyRoutineAdvanced(history, cognitiveProfile);

  // Inject Delayed Recall as the last game of every session
  const plannedRoutine = useMemo(() => {
    if (rawRoutine.length === 0) return [];
    const recallGame = {
      id: "delayed-recall",
      name: tg("delayed-recall.name"),
      category: catT("memory"),
      options: { targets: sessionRecallTargets },
      durationEstimate: "1 min",
      targetScore: 80
    };
    return [...rawRoutine, recallGame];
  }, [rawRoutine, sessionRecallTargets, tg, catT]);

  // The planned routine is re-randomized whenever history changes (e.g. when the session is recorded),
  // so freeze it at start: otherwise the results screen lists games that were never played.
  const [frozenRoutine, setFrozenRoutine] = useState<typeof plannedRoutine | null>(null);
  const routine = frozenRoutine ?? plannedRoutine;

  const currentGame = routine[gameIndex];
  const gameConfig = currentGame ? getGameById(currentGame.id) : null;

  // Generate targets on mount - Use localized word pool
  const wordPool = useMemo(() => t('delayed-recall.words').split(','), [t]);

  useEffect(() => {
    const picked = [...wordPool].sort(() => Math.random() - 0.5).slice(0, 5);
    setSessionRecallTargets(picked);
  }, [wordPool]);

  // Transition and completion logic
  useEffect(() => {
    if (step === "transition") {
      const timer = setTimeout(() => {
        if (gameIndex + 1 < routine.length) {
          startTransitionStep(() => {
            setGameIndex(prev => prev + 1);
            setStep("playing");
          });
        } else {
          // Finalize session
          recordSession(scores, metrics);

          (async () => {
            try {
              const { computeCognitiveProfile } = await import("@/lib/computeCognitiveProfile");
              const { saveCognitiveProfile, getDailyHistory } = await import("@/lib/storage");
              const updatedHistory = getDailyHistory();
              const profile = computeCognitiveProfile(updatedHistory);
              saveCognitiveProfile(profile);
            } catch {
              // profile will be recomputed on next session
            }
          })();

          startTransitionStep(() => setStep("results"));
        }
      }, 2500); 
      return () => clearTimeout(timer);
    }
  }, [step, gameIndex, scores, metrics, recordSession, routine.length]);

  // Memorize timer
  useEffect(() => {
    if (step === "memorize") {
      const timer = setTimeout(() => {
        startTransitionStep(() => setStep("playing"));
      }, 12000); // 12 seconds for memorization
      return () => clearTimeout(timer);
    }
  }, [step]);

  const feedbackMessage = useMemo(() => {
    if (step === "results") {
      return generateFeedback(routine.map(r => r.id));
    }
    return "";
  }, [step, generateFeedback, routine]);

  if (routine.length === 0) return <div className="p-10 text-center text-slate-500">{t('loading')}</div>;

  const handleGameFinish = (score: number, gameMetrics?: GameMetrics) => {
    startTransitionStep(() => {
      if (currentGame) {
        setScores(prev => ({ ...prev, [currentGame.id]: score }));
        if (gameMetrics) {
          setMetrics(prev => ({ ...prev, [currentGame.id]: gameMetrics }));
        }
      }
      setStep("transition");
    });
  };

  const startSession = () => {
    startTransitionStep(() => {
      setScores({});
      setMetrics({});
      setGameIndex(0);
      setFrozenRoutine(plannedRoutine);
      setStep("memorize");
    });
  };

  // --- RENDERING LOGIC ---

  // 1. INTRO SCREEN
  if (step === "intro") {
    return (
      <ViewTransition enter="fade-in" exit="fade-out" default="none">
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-[3rem] p-10 max-w-lg w-full shadow-2xl border border-slate-100 animate-in fade-in zoom-in duration-500">
          <div className="w-20 h-20 bg-blue-600 text-white rounded-[2rem] flex items-center justify-center mb-8 mx-auto shadow-lg shadow-blue-200">
            <svg aria-hidden="true" className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-black text-slate-800 text-center mb-3">{t('title')}</h1>
          <p className="text-slate-500 font-medium text-center mb-10 leading-relaxed max-w-[280px] mx-auto italic">
            &quot;{motivationalMessage}&quot;
          </p>

          <div className="bg-slate-900 rounded-[2rem] p-6 mb-10 text-white shadow-xl">
             <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-black uppercase tracking-[0.2em] text-slate-400">{dashT("trendTitle")}</span>
                <span className="bg-blue-600 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">{dashT("liveMetrics")}</span>
             </div>
             <div className="text-3xl font-black mb-1">{estimatedTotalScore} {tc('score')}</div>
             <p className="text-slate-400 text-xs font-bold leading-snug">{sessionTarget}</p>
          </div>
          
          <div className="space-y-4 mb-4">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] px-2">Path:</p>
            <div className="grid grid-cols-1 gap-3">
              {routine.map((rg, i) => (
                  <div key={rg.id} className="flex items-center p-4 bg-slate-50 rounded-2xl border border-slate-100 hover:border-blue-100 transition-colors">
                    <div className="w-8 h-8 rounded-xl bg-white shadow-sm text-slate-800 flex items-center justify-center text-xs font-black mr-4 border border-slate-100">{i+1}</div>
                    <div className="flex flex-col">
                      <div className="font-black text-slate-800 text-sm">{tg(`${rg.id}.name`)}</div>
                      <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">{rg.category}</div>
                    </div>
                    <span className="ml-auto text-[10px] text-slate-500 font-black bg-white px-2 py-1 rounded-lg border border-slate-100 uppercase tracking-tighter">~{rg.durationEstimate}</span>
                  </div>
                ))}
            </div>
          </div>
          
          <div className="space-y-4">
             <button type="button" 
               onClick={startSession}
               className="w-full bg-blue-600 text-white font-black py-5 px-10 rounded-full shadow-2xl hover:bg-blue-700 active:scale-95 transition-all text-sm uppercase tracking-[0.2em]"
             >
               {t('start')}
             </button>
             <Link href="/" className="block text-center text-slate-400 hover:text-slate-900 transition-colors font-black uppercase text-[10px] tracking-[0.2em] py-2">
               ← {tc('back')}
             </Link>
          </div>
        </div>
      </div>
      </ViewTransition>
    );
  }

  // 2. MEMORIZE SCREEN
  if (step === "memorize") {
    return (
      <ViewTransition enter="fade-in" exit="fade-out" default="none">
      <div className="min-h-screen bg-slate-900 flex flex-col items-center justify-center p-8 text-white text-center">
        <div className="w-full max-w-md animate-in fade-in zoom-in duration-700">
          <p className="text-blue-400 font-black uppercase tracking-[0.4em] text-[10px] mb-8">{tt('memorizeTitle')}</p>
          <h2 className="text-3xl font-black mb-12 tracking-tight">{tt('memorizePrompt')}</h2>
          
          <div className="grid grid-cols-1 gap-4 mb-16">
            {sessionRecallTargets.map((word, i) => (
              <div 
                key={word} 
                className="bg-white/10 backdrop-blur-md p-6 rounded-[2rem] border border-white/20 text-2xl font-black shadow-2xl animate-in slide-in-from-bottom-4"
                style={{ animationDelay: `${i * 100}ms` }}
              >
                {word}
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center">
            <div className="w-12 h-12 border-4 border-white/10 border-t-blue-500 rounded-full animate-spin mb-4"></div>
            <p className="text-slate-500 font-bold text-[10px] uppercase tracking-widest">{tt('prepairing')}</p>
          </div>
        </div>
      </div>
      </ViewTransition>
    );
  }

  // 3. TRANSITION SCREEN
  if (step === "transition") {
    const nextGame = routine[gameIndex + 1];
    return (
      <ViewTransition enter="fade-in" exit="fade-out" default="none">
      <div className="min-h-screen bg-blue-600 flex flex-col items-center justify-center text-white p-8 text-center">
        <div className="w-20 h-20 border-4 border-white/20 border-t-white rounded-full animate-spin mb-8"></div>
        <h2 className="text-3xl font-black mb-4 animate-in zoom-in duration-500">{tt('greatJob')}</h2>
        {nextGame ? (
          <>
            <p className="text-blue-100 text-lg mb-2">{tt('nextGame')}:</p>
            <div className="bg-white/10 px-6 py-3 rounded-2xl border border-white/20 backdrop-blur-sm">
               <span className="text-2xl font-bold">{tg(`${nextGame.id}.name`)}</span>
            </div>
          </>
        ) : (
          <p className="text-blue-100 text-xl font-medium">{tt('calculating')}</p>
        )}
      </div>
      </ViewTransition>
    );
  }

  // 3. RESULTS SCREEN
  if (step === "results") {
    const rawScores = Object.values(scores);
    const avgScore = rawScores.length > 0 ? Math.round(rawScores.reduce((a, b) => a + b, 0) / rawScores.length) : 0;
    const metTarget = avgScore >= estimatedTotalScore;

    return (
      <ViewTransition enter="fade-in" exit="fade-out" default="none">
      <div className="min-h-screen bg-slate-50 flex flex-col items-center py-10 px-6">
        <div className="max-w-3xl w-full">
          <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden mb-10 border border-slate-100">
             <div className="bg-slate-900 p-12 text-center text-white relative">
                <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-blue-500 via-indigo-500 to-emerald-500" />
                <p className="text-blue-400 font-black uppercase tracking-[0.4em] text-[10px] mb-4">Report</p>
                <div className="flex items-center justify-center gap-8 mb-4">
                   <div className="text-8xl font-black lining-nums tracking-tighter">{avgScore}</div>
                   <div className="flex flex-col items-start text-left border-l border-white/10 pl-8">
                      <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">{tc('score')}</span>
                      <div className={`text-sm font-black px-3 py-1 rounded-full ${metTarget ? 'bg-emerald-500/20 text-emerald-400' : 'bg-amber-500/20 text-amber-400'}`}>
                         {metTarget ? `🎯 ${tt('goalMet')}` : `💪 ${tt('keepGoing')}`}
                      </div>
                   </div>
                </div>
                <p className="text-slate-500 text-xs font-bold">Target: {estimatedTotalScore} {tc('score')}</p>
             </div>
              <div className="p-10 space-y-10">
                <div className="bg-slate-50 rounded-[2rem] p-6 border border-slate-100">
                   <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] mb-6 px-2">{dashT('trendTitle')}</h3>
                   <ProgressDashboardAdvanced history={history} />
                </div>

                <div className="bg-indigo-600 rounded-[2rem] p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
                  <div className="absolute top-0 right-0 p-4 opacity-10">
                     <svg aria-hidden="true" className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L1 21h22L12 2zm0 3.45l8.15 14.1H3.85L12 5.45zM11 16h2v2h-2v-2zm0-7h2v5h-2V9z"/></svg>
                  </div>
                  <h4 className="text-indigo-200 font-black text-[10px] uppercase tracking-[0.3em] mb-2">{dashT('coachAnalysis')}</h4>
                  <p className="text-xl font-bold leading-relaxed italic">
                    &quot;{feedbackMessage}&quot;
                  </p>
                </div>

                <div className="space-y-6">
                  <h3 className="font-black text-slate-800 text-xl tracking-tight flex items-center px-2">
                    <span className="w-2 h-2 bg-blue-600 rounded-full mr-3 shadow-sm shadow-blue-200"></span>
                    {profT('lastSessionDetails')}
                  </h3>
                  <div className="grid grid-cols-1 gap-4">
                    {routine.map(rg => {
                      const g = getGameById(rg.id);
                      if (!g) return null;
                      const score = scores[rg.id] || 0;
                      const isGood = score >= rg.targetScore;

                      return (
                        <div key={rg.id} className="group flex items-center gap-5 p-5 rounded-[2rem] bg-white border border-slate-100 hover:border-blue-100 hover:shadow-lg transition-all duration-300">
                          <div className={`w-14 h-14 rounded-2xl ${g.color} flex items-center justify-center text-white shadow-sm transition-transform group-hover:scale-110`}>
                             <span className="text-xs font-black uppercase tracking-tighter opacity-80">{g.category.slice(0, 3)}</span>
                          </div>
                          <div className="flex-1">
                            <h4 className="font-black text-slate-800 text-sm mb-1">{tg(`${rg.id}.name`)}</h4>
                            <div className="flex items-center gap-3">
                               <span className="text-[10px] font-bold text-slate-400 uppercase">Target: {rg.targetScore}</span>
                               <span className={`text-[10px] font-black uppercase px-2 py-0.5 rounded-full ${isGood ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-100 text-slate-500'}`}>
                                  {isGood ? tt('great') : tt('needsWork')}
                               </span>
                            </div>
                          </div>
                          <div className="text-3xl font-black text-slate-900 lining-nums tabular-nums">
                            {score}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
             </div>
          </div>

          <Link href="/" className="block w-full">
            <button type="button" className="w-full bg-slate-900 h-20 rounded-full text-white font-black uppercase tracking-[0.2em] text-sm shadow-2xl shadow-slate-200 hover:bg-black transition-all active:scale-95">
              {tc('finish')}
            </button>
          </Link>
        </div>
      </div>
      </ViewTransition>
    );
  }

  // 4. PLAYING STEP
  if (!gameConfig || !currentGame) return null;
  const GameComponent = gameConfig.component;

  return (
    <ViewTransition enter="fade-in" exit="fade-out" default="none">
    <div className="min-h-screen bg-slate-50 flex flex-col items-center">
      <div className="w-full bg-slate-900 py-3 px-6 text-white flex justify-between items-center z-10 shadow-md">
        <Link href="/" className="text-slate-400 hover:text-white transition-colors text-xs font-bold uppercase tracking-wider">
          ← {tc('quit')}
        </Link>
        <div className="font-bold flex items-center text-sm">
          <span className="hidden sm:inline text-slate-500 mr-2 uppercase tracking-widest text-[10px]">Session:</span>
          <span className="bg-blue-600 px-2.5 py-0.5 rounded-full text-xs animate-pulse mr-2"></span>
          {gameIndex + 1} / {routine.length}
        </div>
      </div>

      <div className="flex-1 w-full flex relative">
        <GameComponent
          key={currentGame.id}
          name={tg(`${currentGame.id}.name`)}
          hideHeader={true}
          onGameFinish={handleGameFinish}
          options={currentGame.options}
        />
      </div>
    </div>
    </ViewTransition>
  );
}
