"use client";

import { useState, useEffect, useCallback, useRef } from "react";

export type GoNoGoStatus = "idle" | "countdown" | "playing" | "finished";
export type StimulusType = "go" | "no-go" | null;
export type FeedbackType = "correct" | "error" | null;

export interface GoNoGoMetrics {
  correctGo: number;
  missedGo: number;
  falseAlarm: number;
  correctInhibition: number;
  reactionTimes: number[];
}

export interface UseGoNoGoOptions {
  totalDurationMs?: number;
  minDurationMs?: number;
  maxDurationMs?: number;
  probGo?: number;
}

export function useGoNoGoGame({
  totalDurationMs = 60000,
  minDurationMs = 800,
  maxDurationMs = 1200,
  probGo = 0.7,
}: UseGoNoGoOptions = {}) {
  const [status, setStatus] = useState<GoNoGoStatus>("idle");
  const [countdownNum, setCountdownNum] = useState(3);
  const [stimulus, setStimulus] = useState<StimulusType>(null);
  const [hasPressed, setHasPressed] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackType>(null);
  const [timeLeft, setTimeLeft] = useState(totalDurationMs / 1000);
  const [currentInterval, setCurrentInterval] = useState({ min: minDurationMs, max: maxDurationMs });

  const [metrics, setMetrics] = useState<GoNoGoMetrics>({
    correctGo: 0,
    missedGo: 0,
    falseAlarm: 0,
    correctInhibition: 0,
    reactionTimes: [],
  });

  const stateRef = useRef({
    hasPressed: false,
    currentStimulus: null as StimulusType,
    stimulusStartTime: 0 as number,
    interval: { min: minDurationMs, max: maxDurationMs }
  });

  // Countdown logic
  useEffect(() => {
    if (status !== "countdown") return;

    if (countdownNum > 0) {
      const timer = setTimeout(() => setCountdownNum((prev) => prev - 1), 1000);
      return () => clearTimeout(timer);
    } else {
      // Transition to playing state asynchronously to avoid cascading render warnings
      setTimeout(() => {
        setStatus("playing");
        setTimeLeft(Math.floor(totalDurationMs / 1000));
        setCurrentInterval({ min: minDurationMs, max: maxDurationMs });
        stateRef.current.interval = { min: minDurationMs, max: maxDurationMs };
      }, 0);
    }
  }, [status, countdownNum, totalDurationMs, minDurationMs, maxDurationMs]);

  // Timer logic for UI
  useEffect(() => {
    if (status !== "playing") return;
    
    // UI Timer interval
    const intervalId = setInterval(() => {
      setTimeLeft(prev => Math.max(0, prev - 1));
    }, 1000);
    
    return () => clearInterval(intervalId);
  }, [status]);

  // Difficulty adjustment logic
  const adjustDifficulty = useCallback(() => {
    setMetrics(prev => {
      const totalGo = prev.correctGo + prev.missedGo;
      if (totalGo < 3) return prev; // Wait for at least 3 GO attempts to calibrate

      const accuracy = prev.correctGo / totalGo;
      const { min, max } = stateRef.current.interval;
      
      let nextMin = min;
      let nextMax = max;

      if (accuracy > 0.85) {
        // Efficiency: reduce duration (faster)
        nextMin = Math.max(400, min - 50);
        nextMax = Math.max(600, max - 50);
      } else if (accuracy < 0.60) {
        // Failure: increase duration (slower)
        nextMin = Math.min(1500, min + 50);
        nextMax = Math.min(2000, max + 50);
      }

      if (nextMin !== min || nextMax !== max) {
        stateRef.current.interval = { min: nextMin, max: nextMax };
        setCurrentInterval({ min: nextMin, max: nextMax });
      }

      return prev;
    });
  }, []);

  // Core Game Loop
  useEffect(() => {
    if (status !== "playing") return;

    const gameEndTime = Date.now() + totalDurationMs;
    let timeoutId: ReturnType<typeof setTimeout>;
    let active = true;

    // This runs recursively until time is up
    const runLoop = () => {
      if (!active) return;

      // 1. Process INACTION outcomes
      if (stateRef.current.currentStimulus) {
        setMetrics((prev) => {
          const m = { ...prev };
          if (stateRef.current.currentStimulus === "go" && !stateRef.current.hasPressed) {
            m.missedGo++;
          } else if (stateRef.current.currentStimulus === "no-go" && !stateRef.current.hasPressed) {
            m.correctInhibition++;
          }
          return m;
        });
        
        // Adjust difficulty after a trial ends
        adjustDifficulty();
      }

      // 2. Check time ending
      if (Date.now() >= gameEndTime) {
        setStatus("finished");
        setStimulus(null);
        stateRef.current.currentStimulus = null;
        setTimeLeft(0);
        return;
      }

      // 3. Pause gap before new stimulus
      setStimulus(null);
      setHasPressed(false);
      setFeedback(null);
      stateRef.current.currentStimulus = null;
      stateRef.current.hasPressed = false;

      timeoutId = setTimeout(() => {
        if (!active) return;

        // 4. Show new stimulus
        const isGo = Math.random() < probGo;
        const nextStim = isGo ? "go" : "no-go";
        stateRef.current.currentStimulus = nextStim;
        stateRef.current.hasPressed = false;
        stateRef.current.stimulusStartTime = Date.now();
        
        setStimulus(nextStim);
        setHasPressed(false);

        // Use the dynamic interval from stateRef
        const { min, max } = stateRef.current.interval;
        const showTime = Math.floor(Math.random() * (max - min + 1)) + min;
        
        // Loop again
        timeoutId = setTimeout(runLoop, showTime);
      }, 300); // 300ms inter-stimulus gap
    };

    runLoop();

    return () => {
      active = false;
      clearTimeout(timeoutId);
    };
  }, [status, totalDurationMs, probGo, adjustDifficulty]);

  const startGame = useCallback(() => {
    setMetrics({ correctGo: 0, missedGo: 0, falseAlarm: 0, correctInhibition: 0, reactionTimes: [] });
    setCountdownNum(3);
    setStatus("countdown");
    setFeedback(null);
    stateRef.current.interval = { min: minDurationMs, max: maxDurationMs };
    setCurrentInterval({ min: minDurationMs, max: maxDurationMs });
  }, [minDurationMs, maxDurationMs]);

  const handleInput = useCallback(() => {
    if (status !== "playing" || !stateRef.current.currentStimulus || stateRef.current.hasPressed) return;
    
    stateRef.current.hasPressed = true;
    setHasPressed(true);

    const isCorrect = stateRef.current.currentStimulus === "go";
    const reactionTime = Date.now() - stateRef.current.stimulusStartTime;
    
    // Eagerly calculate score/metrics for immediate feedback
    setMetrics((prev) => {
      const m = { ...prev, reactionTimes: [...prev.reactionTimes] };
      if (isCorrect) {
        m.correctGo++;
        m.reactionTimes.push(reactionTime);
      } else {
        m.falseAlarm++;
      }
      return m;
    });

    setFeedback(isCorrect ? "correct" : "error");

    // Adjust difficulty after an action
    adjustDifficulty();
  }, [status, adjustDifficulty]);

  return {
    status,
    countdownNum,
    stimulus,
    metrics,
    hasPressed,
    feedback,
    timeLeft,
    currentInterval,
    startGame,
    handleInput,
  };
}
