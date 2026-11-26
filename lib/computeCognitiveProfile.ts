import type { DailySession, CognitiveProfile } from "./storage";

export type CognitiveRating = "Elite" | "Advanced" | "Solid" | "Developing" | "Beginner";

export function getRating(score: number): CognitiveRating {
  if (score >= 90) return "Elite";
  if (score >= 75) return "Advanced";
  if (score >= 60) return "Solid";
  if (score >= 40) return "Developing";
  return "Beginner";
}

export function computeCognitiveProfile(sessions: DailySession[]): CognitiveProfile {
  if (sessions.length === 0) {
    return {
      memory: 0,
      attention: 0,
      inhibition: 0,
      flexibility: 0,
      processingSpeed: 0,
      details: {},
      lastUpdated: new Date().toISOString()
    };
  }

  // Use the most recent session as the primary source for "details"
  const latestSession = sessions[0];
  
  // Aggregate data across available sessions for more stability (e.g., last 7)
  const recentSessions = sessions.slice(0, 7);
  
  const scoresByGame: Record<string, number[]> = {};

  recentSessions.forEach(s => {
    if (s.gameScores) {
      Object.entries(s.gameScores).forEach(([id, score]) => {
        if (!scoresByGame[id]) scoresByGame[id] = [];
        scoresByGame[id].push(score);
      });
    }
  });

  const getGameAvg = (id: string) => {
    const scores = scoresByGame[id];
    return scores ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  };

  // Weighted mean over the games of a domain that have been played. A session plays one
  // game per domain, so counting the unplayed ones as 0 would halve every score.
  const domainScore = (weights: Record<string, number>) => {
    const played = Object.entries(weights).filter(([id]) => scoresByGame[id]);
    const totalWeight = played.reduce((acc, [, w]) => acc + w, 0);
    if (totalWeight === 0) return 0;
    return Math.round(played.reduce((acc, [id, w]) => acc + getGameAvg(id) * w, 0) / totalWeight);
  };

  // Delayed recognition weighs more: it is the only test of memory over a filled delay
  const memory = domainScore({ "delayed-recall": 0.4, "n-back": 0.3, "memory-sequence": 0.3 });
  const attention = domainScore({ "visual-search": 1, "sustained-attention": 1 });
  const inhibition = domainScore({ "go-no-go": 1, stroop: 1 });
  // Task Switch has the rule on screen, Rule Finder makes you infer it
  const flexibility = domainScore({ "task-switch": 1, "rule-finder": 1 });
  // Only the speed games: reaction times from other games mix tasks of very different difficulty
  const speedScore = domainScore({ "rapid-categorization": 1, "symbol-digit": 1 });

  // Prepare details from latest session
  const details: CognitiveProfile["details"] = {};
  if (latestSession.gameScores) {
    Object.keys(latestSession.gameScores).forEach(id => {
      details[id] = {
        score: latestSession.gameScores[id],
        metrics: latestSession.gameMetrics?.[id] || {}
      };
    });
  }

  return {
    memory: Math.min(100, memory || 0),
    attention: Math.min(100, attention || 0),
    inhibition: Math.min(100, inhibition || 0),
    flexibility: Math.min(100, flexibility || 0),
    processingSpeed: Math.min(100, speedScore || 0),
    details,
    lastUpdated: new Date().toISOString()
  };
}
