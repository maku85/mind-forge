"use client";

import { useState, useEffect, useCallback, useRef } from 'react';

export type SustainedAttentionStatus = 'idle' | 'playing' | 'finished';

export interface SustainedAttentionStimulus {
  id: number;
  value: string;
  isTarget: boolean;
  startTime: number;
}

export type SustainedAttentionMetrics = {
  hits: number;
  misses: number;
  falseAlarms: number;
  avgResponseTime: number;
  accuracy: number;
  total: number;
}

interface UseSustainedAttentionOptions {
  sessionDuration?: number; // ms
  stimulusInterval?: number; // ms
  targetFrequency?: number; // 0.1 to 0.2
  targetValue?: string;
}

export function useSustainedAttentionGame(options: UseSustainedAttentionOptions = {}) {
  const {
    sessionDuration = 60000,
    stimulusInterval = 1200,
    targetFrequency = 0.15,
    targetValue = "X"
  } = options;

  const [status, setStatus] = useState<SustainedAttentionStatus>('idle');
  const [currentStimulus, setCurrentStimulus] = useState<SustainedAttentionStimulus | null>(null);
  const [timeLeft, setTimeLeft] = useState(sessionDuration);
  const [feedback, setFeedback] = useState<{ show: boolean; correct: boolean } | null>(null);
  const [results, setResults] = useState<SustainedAttentionMetrics | null>(null);

  const statsRef = useRef({
    hits: 0,
    misses: 0,
    falseAlarms: 0,
    responseTimes: [] as number[],
  });

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const stimulusRef = useRef<NodeJS.Timeout | null>(null);
  const hasRespondedRef = useRef(false);

  const letters = "ABCDEFGHJKLMNPQRSTUVWYZ"; // Avoid I, O, U, V which might look similar to 0, 1 or each other

  const generateStimulus = useCallback(() => {
    const isTarget = Math.random() < targetFrequency;
    const value = isTarget ? targetValue : letters[Math.floor(Math.random() * letters.length)];
    
    // Check if previous was a target and not responded
    if (currentStimulus?.isTarget && !hasRespondedRef.current) {
      statsRef.current.misses++;
    }

    const newStim: SustainedAttentionStimulus = {
      id: Date.now(),
      value,
      isTarget,
      startTime: Date.now(),
    };

    hasRespondedRef.current = false;
    setCurrentStimulus(newStim);
  }, [targetFrequency, targetValue, currentStimulus]);

  const startGame = useCallback(() => {
    setStatus('playing');
    setTimeLeft(sessionDuration);
    setResults(null);
    statsRef.current = { hits: 0, misses: 0, falseAlarms: 0, responseTimes: [] };
    hasRespondedRef.current = false;
    generateStimulus();
  }, [sessionDuration, generateStimulus]);

  const handleInput = useCallback(() => {
    if (status !== 'playing' || hasRespondedRef.current || !currentStimulus) return;

    hasRespondedRef.current = true;
    const now = Date.now();
    const rt = now - currentStimulus.startTime;

    if (currentStimulus.isTarget) {
      statsRef.current.hits++;
      statsRef.current.responseTimes.push(rt);
      setFeedback({ show: true, correct: true });
    } else {
      statsRef.current.falseAlarms++;
      setFeedback({ show: true, correct: false });
    }

    setTimeout(() => setFeedback(null), 300);
  }, [status, currentStimulus]);

  useEffect(() => {
    if (status === 'playing') {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 100) {
            if (timerRef.current) clearInterval(timerRef.current);
            return 0;
          }
          return prev - 100;
        });
      }, 100);

      stimulusRef.current = setInterval(() => {
        generateStimulus();
      }, stimulusInterval);

      return () => {
        if (timerRef.current) clearInterval(timerRef.current);
        if (stimulusRef.current) clearInterval(stimulusRef.current);
      };
    }
  }, [status, stimulusInterval, generateStimulus]);

  useEffect(() => {
    if (timeLeft === 0 && status === 'playing') {
      setStatus('finished');
      if (stimulusRef.current) clearInterval(stimulusRef.current);
      
      const { hits, misses, falseAlarms, responseTimes } = statsRef.current;
      const totalTargets = hits + misses;
      const hitRate = totalTargets > 0 ? (hits / totalTargets) * 100 : 0;
      const avgRT = responseTimes.length > 0 ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length : 0;
      
      // Complex scoring: Hit rate is primary, False Alarms are heavy penalties
      // Score = (HitRate * 0.7) + (max(0, 100 - FA*10) * 0.3)
      const faPenalty = Math.max(0, 100 - falseAlarms * 10);
      const totalScore = Math.round((hitRate * 0.8) + (faPenalty * 0.2));

      setResults({
        hits,
        misses,
        falseAlarms,
        avgResponseTime: Math.round(avgRT),
        accuracy: Math.round(hitRate),
        total: totalScore
      });
    }
  }, [timeLeft, status]);

  return {
    status,
    currentStimulus,
    timeLeft,
    feedback,
    results,
    progress: ((sessionDuration - timeLeft) / sessionDuration) * 100,
    startGame,
    handleInput,
  };
}
