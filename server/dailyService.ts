import fs from 'fs';
import path from 'path';
import type { CrowdId, DailyBatchResponse, DataSource, Matchup, SocialPost } from '../shared/types.ts';
import { CROWD_DEFINITIONS, SAMPLE_POSTS } from './crowdData.ts';

interface CachedPool {
  date: string;
  crowd: CrowdId;
  source: DataSource;
  notice?: string;
  posts: SocialPost[];
  fetchedAt: number;
}

const TOTAL_ROUNDS = 10;
const CACHE_BASE_DIR = process.env.VERCEL
  ? path.resolve('/tmp', 'wobu-cache')
  : path.resolve(process.cwd(), '.cache');
const memoryCache = new Map<string, CachedPool>();

function getUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function hashSeed(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function safeExternalUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string' || !raw.trim()) {
    return undefined;
  }
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return undefined;
  } catch {
    return undefined;
  }
}

function formatShortDate(raw: unknown, fallback: string): string {
  if (typeof raw !== 'string' || !raw.trim()) {
    return fallback;
  }
  const parsed = new Date(raw);
  if (Number.isNaN(parsed.getTime())) {
    return fallback;
  }
  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function readDiskCache(key: string): CachedPool | null {
  try {
    const safeFileName = key.replace(/[^a-z0-9_-]/gi, '_') + '.json';
    const targetPath = path.resolve(CACHE_BASE_DIR, safeFileName);
    if (!targetPath.startsWith(CACHE_BASE_DIR + path.sep)) {
      return null;
    }
    if (!fs.existsSync(targetPath)) {
      return null;
    }
    const raw = fs.readFileSync(targetPath, 'utf8');
    const parsed = JSON.parse(raw) as CachedPool;
    if (!parsed || !Array.isArray(parsed.posts) || parsed.posts.length < TOTAL_ROUNDS * 2) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeDiskCache(key: string, pool: CachedPool): void {
  try {
    if (!fs.existsSync(CACHE_BASE_DIR)) {
      fs.mkdirSync(CACHE_BASE_DIR, { recursive: true });
    }
    const safeFileName = key.replace(/[^a-z0-9_-]/gi, '_') + '.json';
    const targetPath = path.resolve(CACHE_BASE_DIR, safeFileName);
    if (!targetPath.startsWith(CACHE_BASE_DIR + path.sep)) {
      return;
    }
    fs.writeFileSync(targetPath, JSON.stringify(pool), 'utf8');
  } catch {
    // Non-fatal: in-memory cache still holds today's pool.
  }
}

function normalizeMindcasePost(raw: Record<string, unknown>, crowd: CrowdId, idx: number, dateKey: string): SocialPost | null {
  const textRaw = raw.text ?? raw.fullText ?? raw.content ?? raw.tweet_text;
  if (typeof textRaw !== 'string') {
    return null;
  }
  const text = textRaw.replace(/\s+/g, ' ').trim();
  if (text.length < 28 || text.length > 360) {
    return null;
  }

  const likesVal = Number(raw.likeCount ?? raw.likes ?? raw.favoriteCount ?? raw.favorite_count ?? raw.faves ?? 0);
  if (!Number.isFinite(likesVal) || likesVal <= 0) {
    return null;
  }

  const repostsVal = Number(raw.retweetCount ?? raw.reposts ?? raw.retweet_count ?? 0);
  const repliesVal = Number(raw.replyCount ?? raw.replies ?? raw.reply_count ?? 0);

  const authorObj = (typeof raw.author === 'object' && raw.author !== null ? raw.author : {}) as Record<string, unknown>;
  const userObj = (typeof raw.user === 'object' && raw.user !== null ? raw.user : {}) as Record<string, unknown>;

  const rawHandle = String(
    authorObj.userName ??
      authorObj.username ??
      userObj.screen_name ??
      raw.username ??
      raw.handle ??
      raw.screenName ??
      `creator_${idx}`
  ).replace(/^@/, '');

  const rawName = String(
    authorObj.name ?? userObj.name ?? raw.authorName ?? raw.displayName ?? rawHandle
  ).trim();

  const verified = Boolean(authorObj.isBlueVerified ?? authorObj.verified ?? userObj.verified ?? raw.verified);
  const dateLabel = formatShortDate(raw.createdAt ?? raw.created_at ?? raw.date, formatShortDate(dateKey, dateKey));
  const url = safeExternalUrl(raw.url ?? raw.tweetUrl ?? raw.twitterUrl);
  const id = String(raw.id ?? raw.tweetId ?? `${crowd}-${dateKey}-${idx}`);

  return {
    id,
    crowd,
    authorName: rawName || rawHandle,
    handle: rawHandle || `creator_${idx}`,
    verified,
    text,
    dateLabel,
    topic: CROWD_DEFINITIONS.find((c) => c.id === crowd)?.label ?? crowd,
    likes: Math.round(likesVal),
    reposts: Number.isFinite(repostsVal) && repostsVal >= 0 ? Math.round(repostsVal) : 0,
    replies: Number.isFinite(repliesVal) && repliesVal >= 0 ? Math.round(repliesVal) : 0,
    url,
  };
}

async function fetchFromMindcase(crowd: CrowdId, dateKey: string): Promise<SocialPost[]> {
  const apiKey = process.env.MINDCASE_API_KEY?.trim();
  if (!apiKey) {
    return [];
  }

  const def = CROWD_DEFINITIONS.find((item) => item.id === crowd);
  const query = def?.queryHint ?? `${crowd} min_faves:300 -is:retweet lang:en`;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 18000);

  try {
    const response = await fetch('https://api.mindcase.co/v1/data/twitter/tweets/run?wait=true', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        params: {
          query,
          maxResults: 50,
        },
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      throw new Error(`Mindcase API responded with HTTP ${response.status}`);
    }

    const payload = (await response.json()) as { data?: unknown; rows?: unknown; results?: unknown };
    const rows = Array.isArray(payload.data)
      ? payload.data
      : Array.isArray(payload.rows)
        ? payload.rows
        : Array.isArray(payload.results)
          ? payload.results
          : [];

    const seenTexts = new Set<string>();
    const normalized: SocialPost[] = [];

    for (let i = 0; i < rows.length; i++) {
      const item = rows[i];
      if (!item || typeof item !== 'object') {
        continue;
      }
      const post = normalizeMindcasePost(item as Record<string, unknown>, crowd, i, dateKey);
      if (!post) {
        continue;
      }
      const fingerprint = post.text.slice(0, 64).toLowerCase();
      if (seenTexts.has(fingerprint)) {
        continue;
      }
      seenTexts.add(fingerprint);
      normalized.push(post);
    }

    return normalized;
  } finally {
    clearTimeout(timer);
  }
}

function buildDailyMatchups(posts: SocialPost[], crowd: CrowdId, dateKey: string): Matchup[] {
  const rng = mulberry32(hashSeed(`${dateKey}:${crowd}:v1`));
  const shuffled = [...posts];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const matchups: Matchup[] = [];
  const used = new Set<string>();

  for (let round = 1; round <= TOTAL_ROUNDS; round++) {
    const first = shuffled.find((p) => !used.has(p.id));
    if (!first) break;
    used.add(first.id);

    // Pick a partner with a distinct like count so every round has a clear winner.
    const candidates = shuffled.filter((p) => !used.has(p.id) && p.likes !== first.likes);
    const second =
      candidates.find((p) => {
        const ratio = Math.max(p.likes, first.likes) / Math.max(1, Math.min(p.likes, first.likes));
        return ratio >= 1.25 && ratio <= 12;
      }) ?? candidates[0];

    if (!second) break;
    used.add(second.id);

    // Randomize left/right placement deterministically so higher count isn't predictable.
    const swap = rng() < 0.5;
    matchups.push({
      round,
      left: swap ? second : first,
      right: swap ? first : second,
    });
  }

  return matchups;
}

export async function getDailyBatch(crowd: CrowdId): Promise<DailyBatchResponse> {
  const dateKey = getUtcDateKey();
  const cacheKey = `${dateKey}_${crowd}`;
  const mindcaseConfigured = Boolean(process.env.MINDCASE_API_KEY?.trim());

  let pool = memoryCache.get(cacheKey) ?? readDiskCache(cacheKey);
  if (pool && pool.date === dateKey && pool.crowd === crowd) {
    // If key was added after a sample fallback was cached, retry live fetch once.
    if (pool.source === 'mindcase' || !mindcaseConfigured) {
      memoryCache.set(cacheKey, pool);
    } else {
      pool = null;
    }
  } else {
    pool = null;
  }

  if (!pool) {
    if (mindcaseConfigured) {
      try {
        const livePosts = await fetchFromMindcase(crowd, dateKey);
        if (livePosts.length >= TOTAL_ROUNDS * 2) {
          pool = {
            date: dateKey,
            crowd,
            source: 'mindcase',
            posts: livePosts,
            fetchedAt: Date.now(),
          };
          memoryCache.set(cacheKey, pool);
          writeDiskCache(cacheKey, pool);
        } else {
          pool = {
            date: dateKey,
            crowd,
            source: 'sample',
            notice: 'Mindcase returned fewer than 20 posts for today’s query, so the curated archive is filling in.',
            posts: SAMPLE_POSTS[crowd],
            fetchedAt: Date.now(),
          };
          memoryCache.set(cacheKey, pool);
        }
      } catch {
        pool = {
          date: dateKey,
          crowd,
          source: 'sample',
          notice: 'Could not reach the Mindcase API right now, so today’s game is using the built-in archive.',
          posts: SAMPLE_POSTS[crowd],
          fetchedAt: Date.now(),
        };
        memoryCache.set(cacheKey, pool);
      }
    } else {
      pool = {
        date: dateKey,
        crowd,
        source: 'sample',
        notice: 'Playing with the built-in sample archive. Add MINDCASE_API_KEY on the server to pull 50 daily posts from X.',
        posts: SAMPLE_POSTS[crowd],
        fetchedAt: Date.now(),
      };
      memoryCache.set(cacheKey, pool);
    }
  }

  const matchups = buildDailyMatchups(pool.posts, crowd, dateKey);

  return {
    crowd,
    date: dateKey,
    source: pool.source,
    poolSize: pool.posts.length,
    totalRounds: matchups.length,
    mindcaseConfigured,
    notice: pool.notice,
    matchups,
  };
}

export function getCrowdSummary() {
  const dateKey = getUtcDateKey();
  const mindcaseConfigured = Boolean(process.env.MINDCASE_API_KEY?.trim());
  return {
    date: dateKey,
    mindcaseConfigured,
    crowds: CROWD_DEFINITIONS.map((def) => {
      const cached = memoryCache.get(`${dateKey}_${def.id}`) ?? readDiskCache(`${dateKey}_${def.id}`);
      return {
        ...def,
        poolSize: cached?.posts.length ?? SAMPLE_POSTS[def.id].length,
        source: (cached?.source ?? 'sample') as DataSource,
      };
    }),
  };
}
