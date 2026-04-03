import { DailySession, CognitiveProfile } from "./storage";

export type CognitiveRating = "Elite" | "Advanced" | "Solid" | "Developing" | "Beginner";

export function getRating(score: number): CognitiveRating {
  if (score >= 90) return "Elite";
  if (score >= 75) return "Advanced";
  if (score >= 60) return "Solid";
  if (score >= 40) return "Developing";
  return "Beginner";
}

/**
 * Normalizes Reaction Time (RT) to a 0-100 score.
 * 300ms or less = 100
 * 1200ms or more = 0
 */
function normalizeRT(rt: number): number {
  if (!rt || rt <= 0) return 0;
  const min = 300;
  const max = 1200;
  const score = 100 - ((rt - min) / (max - min)) * 100;
  return Math.min(100, Math.max(0, Math.round(score)));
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
  const metricsByGame: Record<string, any[]> = {};

  recentSessions.forEach(s => {
    if (s.gameScores) {
      Object.entries(s.gameScores).forEach(([id, score]) => {
        if (!scoresByGame[id]) scoresByGame[id] = [];
        scoresByGame[id].push(score);
      });
    }
    if (s.gameMetrics) {
      Object.entries(s.gameMetrics).forEach(([id, metrics]) => {
        if (!metricsByGame[id]) metricsByGame[id] = [];
        metricsByGame[id].push(metrics);
      });
    }
  });

  const getGameAvg = (id: string) => {
    const scores = scoresByGame[id];
    return scores ? scores.reduce((a, b) => a + b, 0) / scores.length : 0;
  };

  const getMetricAvg = (id: string, metricKey: string) => {
    const metrics = metricsByGame[id];
    if (!metrics) return 0;
    const values = metrics.map(m => m[metricKey]).filter(v => typeof v === 'number');
    return values.length > 0 ? values.reduce((a, b) => a + b, 0) / values.length : 0;
  };

  // 1. MEMORY: N-Back + Memory Sequence + Delayed Recall (Consolidation)
  const memNBack = getGameAvg("n-back");
  // memory-sequence historically stored raw level (1-12+), normalize to 0-100
  const memSeqRaw = getGameAvg("memory-sequence");
  const memSeq = memSeqRaw > 0 && memSeqRaw <= 20
    ? Math.min(100, Math.round((memSeqRaw / 12) * 100))
    : memSeqRaw;
  const memConsolidation = getGameAvg("delayed-recall");
  
  // Weighting: 40% Consolidation, 30% N-Back, 30% Sequence
  const memory = Math.round((memConsolidation * 0.4) + (memNBack * 0.3) + (memSeq * 0.3));

  // 2. ATTENTION: Visual Search + Rapid Categorization + Sustained Attention
  // Give importance to accuracy and consistency
  const attnVS = getGameAvg("visual-search");
  const attnRC = getGameAvg("rapid-categorization");
  const attnSA = getGameAvg("sustained-attention");
  const attention = Math.round((attnVS + attnRC + attnSA) / 3);

  // 3. INHIBITION: Go/No-Go + Stroop
  const inhibGNG = getGameAvg("go-no-go");
  const inhibStroop = getGameAvg("stroop");
  const inhibition = Math.round((inhibGNG + inhibStroop) / 2);

  // 4. FLEXIBILITY: Task Switch + Pattern Match
  const flexTS = getGameAvg("task-switch");
  const flexPM = getGameAvg("pattern-match");
  const flexibility = Math.round((flexTS + flexPM) / 2);

  // 5. PROCESSING SPEED: Rapid Categorization + Avg RT of all games
  let allRTs: number[] = [];
  Object.keys(metricsByGame).forEach(id => {
    const rt = getMetricAvg(id, "reactionTime") || getMetricAvg(id, "avgResponseTime") || getMetricAvg(id, "avgResponseTimeMs") || getMetricAvg(id, "avgRT") || getMetricAvg(id, "averageResponseTime");
    if (rt > 0) allRTs.push(rt);
  });
  
  const avgSystemRT = allRTs.length > 0 ? allRTs.reduce((a, b) => a + b, 0) / allRTs.length : 0;
  const speedScore = Math.round((attnRC * 0.6) + (normalizeRT(avgSystemRT) * 0.4));

  // Prepare details from latest session
  const details: Record<string, any> = {};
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
