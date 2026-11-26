"use client";

import { useState, useCallback, useRef, useEffect } from "react";

export type NBackStimulus = {
  id: string;
  color: string;
};

export type NBackFeedback = {
  show: boolean;
  correct?: boolean;
};

export type NBackOptions = {
  nLevel?: number;
  roundsCount?: number;
  interval?: number;
};

const COLORS = [
  "bg-red-500",
  "bg-blue-500",
  "bg-emerald-500",
  "bg-amber-500",
  "bg-purple-500",
  "bg-indigo-500",
];

export function useNBackGame(options: NBackOptions = {}) {
  const { 
    // 1-back is barely a working-memory load; 2-back is the usual starting level
    nLevel = 2,
    roundsCount = 20,
    interval = 2000 
  } = options;

  const [status, setStatus] = useState<"idle" | "playing" | "finished">("idle");
  const [currentRound, setCurrentRound] = useState(0);
  const [sequence, setSequence] = useState<NBackStimulus[]>([]);
  const [feedback, setFeedback] = useState<NBackFeedback>({ show: false });
  const [responses, setResponses] = useState<{ correct: boolean; responseTime: number }[]>([]);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const hasRespondedRef = useRef<boolean>(false);

  const startGame = useCallback(() => {
    // Generate sequence with some guaranteed matches
    const newSequence: NBackStimulus[] = [];
    for (let i = 0; i < roundsCount; i++) {
        // 30% chance of being a match if i >= nLevel
        if (i >= nLevel && Math.random() < 0.3) {
            newSequence.push({ ...newSequence[i - nLevel], id: `round-${i}` });
        } else {
            const randomColor = COLORS[Math.floor(Math.random() * COLORS.length)];
            newSequence.push({ id: `round-${i}`, color: randomColor });
        }
    }
    
    setSequence(newSequence);
    setResponses([]);
    setCurrentRound(0);
    setFeedback({ show: false });
    setStatus("playing");
    startTimeRef.current = Date.now();
    hasRespondedRef.current = false;
  }, [roundsCount, nLevel]);

  const handleResponse = useCallback((isMatch: boolean) => {
    if (status !== "playing" || hasRespondedRef.current) return;

    const responseTime = Date.now() - startTimeRef.current;
    hasRespondedRef.current = true;

    const actualIsMatch = currentRound >= nLevel && 
      sequence[currentRound].color === sequence[currentRound - nLevel].color;

    const correct = isMatch === actualIsMatch;

    setFeedback({ show: true, correct });
    setResponses(prev => [...prev, { correct, responseTime }]);

    // Move to next round slightly faster than the interval if the user responds
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setFeedback({ show: false });
      if (currentRound + 1 < roundsCount) {
        setCurrentRound(prev => prev + 1);
        hasRespondedRef.current = false;
      } else {
        setStatus("finished");
      }
    }, 600);
  }, [status, currentRound, nLevel, sequence, roundsCount]);

  // Auto-advance if no response
  useEffect(() => {
    if (status === "playing" && !hasRespondedRef.current) {
        startTimeRef.current = Date.now();
        timerRef.current = setTimeout(() => {
            // If no response, count as incorrect if it WAS a match
            const actualIsMatch = currentRound >= nLevel && 
                sequence[currentRound].color === sequence[currentRound - nLevel].color;
            
            if (actualIsMatch) {
                setResponses(prev => [...prev, { correct: false, responseTime: interval }]);
                setFeedback({ show: true, correct: false });
            } else {
                // If it wasn't a match and they didn't click "Match", that's correct?
                // Actually in N-Back typically you only click if it's a match.
                // But the user requested two buttons: "Match" and "No Match".
                // So if they don't click anything, it should be an error or just missed.
                setResponses(prev => [...prev, { correct: false, responseTime: interval }]);
                setFeedback({ show: true, correct: false });
            }

            setTimeout(() => {
                setFeedback({ show: false });
                if (currentRound + 1 < roundsCount) {
                    setCurrentRound(prev => prev + 1);
                    hasRespondedRef.current = false;
                } else {
                    setStatus("finished");
                }
            }, 600);
        }, interval);
    }
    return () => {
        if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [status, currentRound, roundsCount, interval, nLevel, sequence]);

  const getFinalMetrics = useCallback(() => {
    const totalResponses = responses.length;
    const correctCount = responses.filter(r => r.correct).length;
    const accuracy = totalResponses > 0 ? (correctCount / totalResponses) * 100 : 0;
    const avgResponseTime = totalResponses > 0 
      ? responses.reduce((acc, r) => acc + r.responseTime, 0) / totalResponses 
      : 0;

    // Bonus for speed, penalty for errors
    const speedBonus = Math.max(0, (2000 - avgResponseTime) / 20);
    const totalScore = Math.min(100, Math.max(0, Math.round(accuracy + (accuracy > 70 ? speedBonus : 0))));

    return {
      total: totalScore,
      accuracy,
      avgResponseTime: Math.round(avgResponseTime),
      correctCount,
      totalResponses
    };
  }, [responses]);

  return {
    status,
    currentRound,
    totalRounds: roundsCount,
    currentStimulus: sequence[currentRound],
    feedback,
    startGame,
    handleResponse,
    getFinalMetrics,
    nLevel
  };
}
