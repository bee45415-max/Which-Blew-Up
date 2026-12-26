import type { CrowdId, GameHistoryEntry, PlayerStats } from '../../shared/types.ts';

const STATS_KEY = 'wobu_player_stats_v1';
const SOUND_KEY = 'wobu_sound_enabled_v1';

export function createEmptyStats(): PlayerStats {
  return {
    gamesPlayed: 0,
    totalCorrect: 0,
    totalRounds: 0,
    bestStreak: 0,
    bestByCrowd: {
      afrobeats: 0,
      football: 0,
      nollywood: 0,
      crypto: 0,
    },
    history: [],
    lastDailyByCrowd: {},
  };
}

export function loadStats(): PlayerStats {
  try {
    const raw = window.localStorage.getItem(STATS_KEY);
    if (!raw) return createEmptyStats();
    const parsed = JSON.parse(raw) as Partial<PlayerStats>;
    return {
      gamesPlayed: typeof parsed.gamesPlayed === 'number' ? parsed.gamesPlayed : 0,
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalRounds: typeof parsed.totalRounds === 'number' ? parsed.totalRounds : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      bestByCrowd: {
        afrobeats: parsed.bestByCrowd?.afrobeats ?? 0,
        football: parsed.bestByCrowd?.football ?? 0,
        nollywood: parsed.bestByCrowd?.nollywood ?? 0,
        crypto: parsed.bestByCrowd?.crypto ?? 0,
      },
      history: Array.isArray(parsed.history) ? parsed.history.slice(0, 20) : [],
      lastDailyByCrowd: parsed.lastDailyByCrowd ?? {},
    };
  } catch {
    return createEmptyStats();
  }
}

export function saveGameResult(
  prev: PlayerStats,
  entry: {
    crowd: CrowdId;
    date: string;
    score: number;
    totalRounds: number;
    bestStreak: number;
    pattern: string;
  }
): PlayerStats {
  const historyItem: GameHistoryEntry = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    date: entry.date,
    crowd: entry.crowd,
    score: entry.score,
    totalRounds: entry.totalRounds,
    bestStreak: entry.bestStreak,
    pattern: entry.pattern,
    playedAt: new Date().toISOString(),
  };

  const next: PlayerStats = {
    gamesPlayed: prev.gamesPlayed + 1,
    totalCorrect: prev.totalCorrect + entry.score,
    totalRounds: prev.totalRounds + entry.totalRounds,
    bestStreak: Math.max(prev.bestStreak, entry.bestStreak),
    bestByCrowd: {
      ...prev.bestByCrowd,
      [entry.crowd]: Math.max(prev.bestByCrowd[entry.crowd] ?? 0, entry.score),
    },
    history: [historyItem, ...prev.history].slice(0, 20),
    lastDailyByCrowd: {
      ...prev.lastDailyByCrowd,
      [entry.crowd]: {
        date: entry.date,
        score: entry.score,
        pattern: entry.pattern,
      },
    },
  };

  try {
    window.localStorage.setItem(STATS_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors cleanly.
  }

  return next;
}

export function clearStats(): PlayerStats {
  const empty = createEmptyStats();
  try {
    window.localStorage.removeItem(STATS_KEY);
  } catch {
    // Ignore storage errors cleanly.
  }
  return empty;
}

export function loadSoundPreference(): boolean {
  try {
    const raw = window.localStorage.getItem(SOUND_KEY);
    if (raw === null) return true;
    return raw === 'true';
  } catch {
    return true;
  }
}

export function saveSoundPreference(enabled: boolean): void {
  try {
    window.localStorage.setItem(SOUND_KEY, enabled ? 'true' : 'false');
  } catch {
    // Ignore storage errors cleanly.
  }
}
