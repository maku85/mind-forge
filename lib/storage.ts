export type GameScore = {
  best: number;
  latest: number;
  history?: number[];
};

const SCORE_PREFIX = 'mindforge_score_';

export function getScore(gameId: string): GameScore {
  try {
    if (typeof window === 'undefined') return { best: 0, latest: 0, history: [] };
    
    const data = window.localStorage.getItem(`${SCORE_PREFIX}${gameId}`);
    if (data) {
      return JSON.parse(data) as GameScore;
    }
  } catch (error) {
    console.error("Failed to read score from LocalStorage:", error);
  }
  
  return { best: 0, latest: 0, history: [] };
}

export function saveScore(gameId: string, latestScore: number): GameScore {
  try {
    if (typeof window === 'undefined') return { best: latestScore, latest: latestScore, history: [latestScore] };

    const currentData = getScore(gameId);
    const newBest = Math.max(currentData.best, latestScore);
    const newHistory = [...(currentData.history || []), latestScore].slice(-5); // Keep last 5
    
    const newData: GameScore = {
      best: newBest,
      latest: latestScore,
      history: newHistory,
    };
    
    window.localStorage.setItem(`${SCORE_PREFIX}${gameId}`, JSON.stringify(newData));
    return newData;
  } catch (error) {
    console.error("Failed to save score to LocalStorage:", error);
    // Return optimistic data anyway for the session
    return { best: latestScore, latest: latestScore, history: [latestScore] };
  }
}

// Per-game result details; shape differs per game, so readers must narrow
export type GameMetrics = Record<string, unknown>;

export type DailySession = {
  date: string;
  totalScore: number;
  gameScores: Record<string, number>;
  gameMetrics: Record<string, GameMetrics>;
};

export type CognitiveProfile = {
  memory: number;
  attention: number;
  inhibition: number;
  flexibility: number;
  processingSpeed: number;
  details: {
    [gameId: string]: {
      score: number;
      metrics: GameMetrics;
    };
  };
  lastUpdated: string;
};

const DAILY_HISTORY_KEY = 'mindforge_daily_history';
const COGNITIVE_PROFILE_KEY = 'mindforge_cognitive_profile';

let _dailyHistoryCache: DailySession[] | null = null;
let _cognitiveProfileCache: CognitiveProfile | null | undefined ;

export function getDailyHistory(): DailySession[] {
  if (_dailyHistoryCache !== null) return _dailyHistoryCache;
  try {
    if (typeof window === 'undefined') return [];
    const data = window.localStorage.getItem(DAILY_HISTORY_KEY);
    _dailyHistoryCache = data ? JSON.parse(data) as DailySession[] : [];
    return _dailyHistoryCache;
  } catch (error) {
    console.error("Failed to read daily history:", error);
    return [];
  }
}

export function saveDailySession(session: DailySession) {
  try {
    if (typeof window === 'undefined') return;
    const history = getDailyHistory();
    // Keep only last 14 days for better analysis
    const newHistory = [session, ...history].slice(0, 14);
    window.localStorage.setItem(DAILY_HISTORY_KEY, JSON.stringify(newHistory));
    _dailyHistoryCache = newHistory;
  } catch (error) {
    console.error("Failed to save daily session:", error);
  }
}

export function getCognitiveProfile(): CognitiveProfile | null {
  if (_cognitiveProfileCache !== undefined) return _cognitiveProfileCache;
  try {
    if (typeof window === 'undefined') return null;
    const data = window.localStorage.getItem(COGNITIVE_PROFILE_KEY);
    _cognitiveProfileCache = data ? JSON.parse(data) as CognitiveProfile : null;
    return _cognitiveProfileCache;
  } catch {
    return null;
  }
}

export function saveCognitiveProfile(profile: CognitiveProfile) {
  try {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(COGNITIVE_PROFILE_KEY, JSON.stringify(profile));
    _cognitiveProfileCache = profile;
  } catch (error) {
    console.error("Failed to save cognitive profile:", error);
  }
}
