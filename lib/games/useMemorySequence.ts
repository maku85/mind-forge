"use client";

import { useState, useEffect, useCallback } from "react";

export type GameStatus = "idle" | "showing" | "input" | "game_over";

export interface UseMemorySequenceOptions {
  gridSize?: number;
  showSpeedMs?: number;
  delayBetweenMs?: number;
  initialSequenceLength?: number;
}

export function useMemorySequence({
  gridSize = 4,
  showSpeedMs = 600,
  delayBetweenMs = 200,
  initialSequenceLength = 1,
}: UseMemorySequenceOptions = {}) {
  const [status, setStatus] = useState<GameStatus>("idle");
  const [sequence, setSequence] = useState<number[]>([]);
  const [userStep, setUserStep] = useState<number>(0);
  const [activeCell, setActiveCell] = useState<number | null>(null);
  const [score, setScore] = useState(0);

  // Determistic sequence playback using useEffect
  useEffect(() => {
    if (status !== "showing" || sequence.length === 0) return;

    let step = 0;
    let timeoutId: ReturnType<typeof setTimeout>;

    const playNext = () => {
      if (step >= sequence.length) {
        setActiveCell(null);
        setStatus("input");
        return;
      }

      // Show cell
      setActiveCell(sequence[step]);

      // Hide after showSpeedMs
      timeoutId = setTimeout(() => {
        setActiveCell(null);
        step++;
        // Wait delay before next
        timeoutId = setTimeout(playNext, delayBetweenMs);
      }, showSpeedMs);
    };

    // Initial delay before starting the sequence
    timeoutId = setTimeout(playNext, 800);

    return () => {
      clearTimeout(timeoutId);
    };
  }, [status, sequence, showSpeedMs, delayBetweenMs]);

  const startGame = useCallback(() => {
    const initialSeq = Array.from({ length: initialSequenceLength }, () => Math.floor(Math.random() * gridSize));
    setSequence(initialSeq);
    setScore(0);
    setUserStep(0);
    setStatus("showing");
  }, [gridSize, initialSequenceLength]);

  const handleInput = useCallback(
    (cellIndex: number) => {
      if (status !== "input") return;

      const expectedCell = sequence[userStep];

      if (cellIndex !== expectedCell) {
        setStatus("game_over");
        setActiveCell(null);
        return;
      }

      // Flash correct cell briefly manually during input
      setActiveCell(cellIndex);
      setTimeout(() => setActiveCell(null), 150);

      const nextStep = userStep + 1;
      
      if (nextStep >= sequence.length) {
        // Round completed!
        setScore(s => s + 1);
        setUserStep(0);
        
        // Let user see the flash before next round starts
        setTimeout(() => {
          const nextCell = Math.floor(Math.random() * gridSize);
          setSequence(seq => [...seq, nextCell]);
          setStatus("showing");
        }, 800);
      } else {
        setUserStep(nextStep);
      }
    },
    [status, sequence, userStep, gridSize]
  );

  return {
    status,
    score,
    activeCell,
    sequenceLength: sequence.length,
    startGame,
    handleInput,
  };
}
