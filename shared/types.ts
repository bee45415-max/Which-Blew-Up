export type CrowdId = 'afrobeats' | 'football' | 'nollywood' | 'crypto';

export type DataSource = 'mindcase' | 'sample';

export interface CrowdDefinition {
  id: CrowdId;
  label: string;
  shortDesc: string;
  queryHint: string;
  sampleNote: string;
}

export interface SocialPost {
  id: string;
  crowd: CrowdId;
  authorName: string;
  handle: string;
  verified?: boolean;
  text: string;
  dateLabel: string;
  topic: string;
  likes: number;
  reposts: number;
  replies: number;
  url?: string;
}

export interface Matchup {
  round: number;
  left: SocialPost;
  right: SocialPost;
}

export interface DailyBatchResponse {
  crowd: CrowdId;
  date: string;
  source: DataSource;
  poolSize: number;
  totalRounds: number;
  mindcaseConfigured: boolean;
  notice?: string;
  matchups: Matchup[];
}

export interface RoundResult {
  round: number;
  left: SocialPost;
  right: SocialPost;
  pickedSide: 'left' | 'right';
  winnerSide: 'left' | 'right';
  isCorrect: boolean;
}

export interface GameHistoryEntry {
  id: string;
  date: string;
  crowd: CrowdId;
  score: number;
  totalRounds: number;
  bestStreak: number;
  pattern: string;
  playedAt: string;
}

export interface PlayerStats {
  gamesPlayed: number;
  totalCorrect: number;
  totalRounds: number;
  bestStreak: number;
  bestByCrowd: Record<CrowdId, number>;
  history: GameHistoryEntry[];
  lastDailyByCrowd: Partial<Record<CrowdId, { date: string; score: number; pattern: string }>>;
}

export type GameState = 'TITLE_MENU' | 'PLAYING' | 'GAME_OVER';
export type ActiveView = 'home' | 'crowd' | 'rules' | 'stats';
