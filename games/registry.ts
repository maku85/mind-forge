import { ComponentType } from "react";
import dynamic from "next/dynamic";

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
  id: string;
  name: string;
  color: string;
  onGameFinish?: (score: number, metrics?: Record<string, any>) => void;
  hideHeader?: boolean;
  options?: Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
};

export type GameConfig = {
  id: string;
  name: string;
  description: string;
  category: string;
  color: string;
  component: ComponentType<GameProps>;
  benefits: {
    trains: string;
    usefulFor: string;
    realLife: string;
  };
};

export const gamesRegistry: GameConfig[] = [
  {
    id: "go-no-go",
    name: "Controllo Attenzione",
    description: "Allena il controllo degli impulsi e i riflessi ignorando i falsi target.",
    category: "inhibition",
    color: "bg-red-500",
    component: GoNoGoGame,
    benefits: {
      trains: "Il sistema di inibizione e la concentrazione focalizzata.",
      usefulFor: "Frenare le risposte automatiche e lo stress decisionale.",
      realLife: "Evitare di frenare bruscamente per un errore di percezione o non rispondere a una provocazione impulsiva."
    }
  },
  {
    id: "memory-sequence",
    name: "Memory Sequence",
    description: "Ripeti la sequenza luminosa in questo gioco stile Simon.",
    category: "memory",
    color: "bg-purple-500",
    component: MemorySequence,
    benefits: {
      trains: "La memoria di lavoro visiva e la capacità di pianificazione.",
      usefulFor: "Ricordare liste temporanee, codici o istruzioni in più passaggi.",
      realLife: "Tener a mente un numero civico o un IBAN mentre cerchi una penna per scriverlo."
    }
  },
  {
    id: "visual-search",
    name: "Attenzione Selettiva",
    description: "Trova l'elemento diverso il più velocemente possibile.",
    category: "attention",
    color: "bg-emerald-500",
    component: VisualSearch,
    benefits: {
      trains: "Attenzione selettiva, scanning visivo",
      usefulFor: "Trovare informazioni rapidamente in contesti complessi",
      realLife: "Leggere elenchi, individuare oggetti in ambienti affollati"
    }
  },
  {
    id: "pattern-match",
    name: "Ragionamento Logico",
    description: "Completa la sequenza individuando lo schema logico.",
    category: "flexibility",
    color: "bg-amber-500",
    component: PatternMatch,
    benefits: {
      trains: "Ragionamento logico, pattern recognition",
      usefulFor: "Risolvere problemi e individuare schemi",
      realLife: "Completare sequenze, risolvere puzzle o problemi quotidiani"
    }
  },
  {
    id: "task-switch",
    name: "Flessibilità Cognitiva",
    description: "Adattati rapidamente al cambio di regole tra colore e forma.",
    category: "flexibility",
    color: "bg-indigo-500",
    component: TaskSwitch,
    benefits: {
      trains: "Flessibilità cognitiva, switching mentale",
      usefulFor: "Adattarsi rapidamente a nuove situazioni",
      realLife: "Cambiare strategia o risolvere problemi con regole diverse"
    }
  },
  {
    id: "n-back",
    name: "Memoria di Lavoro",
    description: "Riconosci se lo stimolo corrente è uguale a quello di pochi passi prima.",
    category: "memory",
    color: "bg-purple-600",
    component: NBackGame,
    benefits: {
      trains: "working memory, updating",
      usefulFor: "mantenere e manipolare informazioni temporanee",
      realLife: "ricordare istruzioni, seguire conversazioni, multitasking mentale"
    }
  },
  {
    id: "stroop",
    name: "Controllo Cognitivo",
    description: "Seleziona il colore dell'inchiostro ignorando il significato della parola.",
    category: "inhibition",
    color: "bg-red-600",
    component: StroopGame,
    benefits: {
      trains: "inibizione, controllo esecutivo",
      usefulFor: "resistere a distrazioni e automatismi",
      realLife: "mantenere concentrazione ignorando stimoli irrilevanti"
    }
  },
  {
    id: "rapid-categorization",
    name: "Velocità Cognitiva",
    description: "Classifica rapidamente gli stimoli numerici come pari o dispari.",
    category: "attention",
    color: "bg-blue-600",
    component: RapidCategorizationGame,
    benefits: {
      trains: "processing speed, decision speed",
      usefulFor: "prendere decisioni rapide",
      realLife: "reagire velocemente a informazioni semplici"
    }
  },
  {
    id: "sustained-attention",
    name: "Attenzione Sostenuta",
    description: "Mantieni la concentrazione nel tempo reagendo solo ai target specifici.",
    category: "attention",
    color: "bg-cyan-600",
    component: SustainedAttentionGame,
    benefits: {
      trains: "attenzione sostenuta, vigilanza, resistenza mentale",
      usefulFor: "mantenere la concentrazione per periodi prolungati senza distrazioni",
      realLife: "lavorare su compiti monotoni ma critici, seguire lunghe conferenze, guidare per ore"
    }
  },
  {
    id: "delayed-recall",
    name: "Recupero Ritardato",
    description: "Richiama gli oggetti presentati all'inizio della sessione dopo l'interferenza degli altri giochi.",
    category: "memory",
    color: "bg-indigo-700",
    component: DelayedRecallGame,
    benefits: {
      trains: "consolidamento a lungo termine, resistenza all'interferenza",
      usefulFor: "ricordare informazioni dopo aver svolto altri compiti",
      realLife: "ricordare una commissione da fare mentre sei impegnato al lavoro o a guidare"
    }
  }
];

export function getGameById(id: string): GameConfig | undefined {
  return gamesRegistry.find(g => g.id === id);
}
