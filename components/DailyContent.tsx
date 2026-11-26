"use client";

import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useState, useEffect, useMemo, useTransition, ViewTransition } from "react";
import { getGameById } from "@/games";
import { getCognitiveProfile, type GameMetrics } from "@/lib/storage";
import { useDailyProgress } from "@/lib/useDailyProgress";
import { useDailyRoutineAdvanced } from "@/lib/useDailyRoutineAdvanced";
import ProgressDashboardAdvanced from "@/components/ProgressDashboardAdvanced";
import Header from "@/components/Header";
import CategoryShape from "@/components/CategoryShape";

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
  
  const { history, loaded, recordSession, generateFeedback } = useDailyProgress();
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

  // The routine is random: render it only on the client, from the real history
  if (!loaded || routine.length === 0) return <div className="p-10 text-center text-ink-soft">{t('loading')}</div>;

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

  const categoryOf = (id: string) => getGameById(id)?.category ?? "memory";

  // 1. INTRO SCREEN
  if (step === "intro") {
    return (
      <ViewTransition enter="" exit="fade-out" default="none">
        <div className="min-h-screen">
          <Header />
          <main className="max-w-3xl mx-auto px-6 py-12">
            <h1 className="text-4xl sm:text-5xl font-bold">{t('title')}</h1>
            <p className="mt-4 text-lg text-ink-soft max-w-[50ch]">{motivationalMessage}</p>
            <p className="mt-2 text-sm text-ink-soft">{sessionTarget}</p>

            <ol className="mt-10 border-t border-line">
              {routine.map((rg, i) => (
                <li key={rg.id} className="flex items-center gap-4 py-4 border-b border-line">
                  <span className="w-5 text-sm text-ink-soft">{i + 1}</span>
                  <CategoryShape category={categoryOf(rg.id)} />
                  <span className="flex-1">
                    <span className="block font-semibold">{tg(`${rg.id}.name`)}</span>
                    <span className="block text-sm text-ink-soft">{catT(categoryOf(rg.id))}</span>
                  </span>
                  <span className="text-sm text-ink-soft">{rg.durationEstimate}</span>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={startSession}
              className="mt-10 rounded-full bg-ink px-8 py-3.5 font-semibold text-paper hover:bg-ink/85"
            >
              {t('start')}
            </button>
          </main>
        </div>
      </ViewTransition>
    );
  }

  // 2. MEMORIZE SCREEN
  if (step === "memorize") {
    return (
      <ViewTransition enter="" exit="fade-out" default="none">
        <div className="min-h-screen flex flex-col">
          <div className="h-1.5 bg-ink/10">
            <div className="h-full bg-ink origin-left animate-drain" style={{ animationDuration: "12s" }} />
          </div>
          <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-12">
            <p className="flex items-center gap-2 font-medium text-ink-soft">
              <CategoryShape category="memory" />
              {tt('memorizeTitle')}
            </p>
            <h1 className="mt-3 text-3xl font-bold max-w-[30ch]">{tt('memorizePrompt')}</h1>
            <ul className="mt-12 space-y-3">
              {sessionRecallTargets.map((word) => (
                <li key={word} className="text-4xl sm:text-5xl font-bold">{word}</li>
              ))}
            </ul>
          </main>
        </div>
      </ViewTransition>
    );
  }

  // 3. TRANSITION SCREEN
  if (step === "transition") {
    const nextGame = routine[gameIndex + 1];
    return (
      <ViewTransition enter="" exit="fade-out" default="none">
        <div className="min-h-screen flex flex-col">
          <div className="h-1.5 bg-ink/10">
            <div className="h-full bg-ink origin-left animate-drain" style={{ animationDuration: "2.5s" }} />
          </div>
          <main className="flex-1 w-full max-w-3xl mx-auto px-6 py-16">
            <h1 className="text-4xl font-bold">{tt('greatJob')}</h1>
            {nextGame ? (
              <>
                <p className="mt-8 text-ink-soft">{tt('nextGame')}</p>
                <p className="mt-2 flex items-center gap-3 text-3xl font-bold">
                  <CategoryShape category={categoryOf(nextGame.id)} className="w-6 h-6" />
                  {tg(`${nextGame.id}.name`)}
                </p>
              </>
            ) : (
              <p className="mt-6 text-lg text-ink-soft">{tt('calculating')}</p>
            )}
          </main>
        </div>
      </ViewTransition>
    );
  }

  // 4. RESULTS SCREEN
  if (step === "results") {
    const rawScores = Object.values(scores);
    const avgScore = rawScores.length > 0 ? Math.round(rawScores.reduce((a, b) => a + b, 0) / rawScores.length) : 0;
    const metTarget = avgScore >= estimatedTotalScore;

    return (
      <ViewTransition enter="" exit="fade-out" default="none">
        <div className="min-h-screen">
          <Header />
          <main className="max-w-3xl mx-auto px-6 py-12">
            <p className="font-medium text-ink-soft">{tt('sessionComplete')}</p>
            <p className="mt-2 text-8xl font-extrabold leading-none">
              {avgScore}
              <span className="text-2xl font-medium text-ink-soft"> / 100</span>
            </p>
            <p className={`mt-4 font-semibold ${metTarget ? 'text-ok' : 'text-ink-soft'}`}>
              {metTarget ? tt('goalMet') : tt('keepGoing')}
            </p>
            <p className="text-sm text-ink-soft">{tt('target')}: {estimatedTotalScore}</p>

            {feedbackMessage && (
              <p className="mt-8 border-l-2 border-ink pl-4 text-ink-soft max-w-[60ch]">{feedbackMessage}</p>
            )}

            <section className="mt-12">
              <h2 className="text-2xl font-bold mb-4">{profT('lastSessionDetails')}</h2>
              <ul className="border-t border-line">
                {routine.map(rg => {
                  const score = scores[rg.id] || 0;
                  const isGood = score >= rg.targetScore;
                  return (
                    <li key={rg.id} className="flex items-center gap-4 py-4 border-b border-line">
                      <CategoryShape category={categoryOf(rg.id)} />
                      <span className="flex-1">
                        <span className="block font-semibold">{tg(`${rg.id}.name`)}</span>
                        <span className={`block text-sm ${isGood ? 'text-ok' : 'text-ink-soft'}`}>
                          {tt('target')}: {rg.targetScore}
                        </span>
                      </span>
                      <span className={`text-3xl font-bold ${isGood ? 'text-ok' : ''}`}>{score}</span>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section className="mt-14 pt-10 border-t border-line">
              <h2 className="text-2xl font-bold mb-8">{dashT('analysisTitle')}</h2>
              <ProgressDashboardAdvanced history={history} />
            </section>

            <Link
              href="/"
              className="mt-12 inline-flex rounded-full bg-ink px-8 py-3.5 font-semibold text-paper hover:bg-ink/85"
            >
              {tc('finish')}
            </Link>
          </main>
        </div>
      </ViewTransition>
    );
  }

  // 5. PLAYING STEP
  if (!gameConfig || !currentGame) return null;
  const GameComponent = gameConfig.component;

  return (
    <ViewTransition enter="" exit="fade-out" default="none">
      <div className="min-h-screen flex flex-col">
        <div className="border-b border-line">
          <div className="max-w-3xl mx-auto px-6 h-14 flex items-center justify-between">
            <Link href="/" className="text-sm font-medium text-ink-soft hover:text-ink">
              ← {tc('quit')}
            </Link>
            <div className="flex items-center gap-3">
              <span className="sr-only">{tt('sessionProgress', { current: gameIndex + 1, total: routine.length })}</span>
              <span aria-hidden="true" className="flex items-center gap-1.5">
                {routine.map((rg, i) => (
                  <span key={rg.id} className={i > gameIndex ? 'opacity-25' : ''}>
                    <CategoryShape category={categoryOf(rg.id)} className={i === gameIndex ? 'w-4 h-4' : 'w-3 h-3'} />
                  </span>
                ))}
              </span>
            </div>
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
