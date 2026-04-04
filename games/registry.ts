import dynamic from "next/dynamic";
import { ComponentType } from "react";

const MemorySequence = dynamic(() => import("./MemorySequence"));
const GoNoGoGame = dynamic(() => import("./GoNoGo"));
const VisualSearch = dynamic(() => import("./VisualSearch"));
const PatternMatch = dynamic(() => import("./PatternMatch"));
const TaskSwitch = dynamic(() => import("./TaskSwitch"));
const NBackGame = dynamic(() => import("./NBackGame"));
const StroopGame = dynamic(() => import("./StroopGame"));
const RapidCategorizationGame = dynamic(() => import("./RapidCategorizationGame"));
const SustainedAttentionGame = dynamic(() => import("./SustainedAttentionGame"));
const DelayedRecallGame = dynamic(() => import("./DelayedRecallGame"));

export type GameProps = {
  name: string;
  onGameFinish?: (score: number, metrics?: Record<string, any>) => void;
  hideHeader?: boolean;
  options?: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type GameConfig = {
  id: string;
  category: string;
  color: string;
  component: ComponentType<GameProps>;
  name?: string; // Optional human-friendly name, defaults to id if not provided
};

export const gamesRegistry: GameConfig[] = [
  {
    id: "go-no-go",
    category: "inhibition",
    color: "bg-red-500",
    component: GoNoGoGame,
  },
  {
    id: "memory-sequence",
    category: "memory",
    color: "bg-purple-500",
    component: MemorySequence,
  },
  {
    id: "visual-search",
    category: "attention",
    color: "bg-emerald-500",
    component: VisualSearch,
  },
  {
    id: "pattern-match",
    category: "flexibility",
    color: "bg-amber-500",
    component: PatternMatch,
  },
  {
    id: "task-switch",
    category: "flexibility",
    color: "bg-indigo-500",
    component: TaskSwitch,
  },
  {
    id: "n-back",
    category: "memory",
    color: "bg-purple-600",
    component: NBackGame,
  },
  {
    id: "stroop",
    category: "inhibition",
    color: "bg-red-600",
    component: StroopGame,
  },
  {
    id: "rapid-categorization",
    category: "attention",
    color: "bg-blue-600",
    component: RapidCategorizationGame,
  },
  {
    id: "sustained-attention",
    category: "attention",
    color: "bg-cyan-600",
    component: SustainedAttentionGame,
  },
  {
    id: "delayed-recall",
    category: "memory",
    color: "bg-indigo-700",
    component: DelayedRecallGame,
  }
];

export function getGameById(id: string): GameConfig | undefined {
  return gamesRegistry.find(g => g.id === id);
}
