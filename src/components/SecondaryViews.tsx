import { useState } from 'react';
import { ArrowRight, ExternalLink, Trash2 } from 'lucide-react';
import type { CrowdId, DataSource, PlayerStats } from '../../shared/types.ts';
import { CROWD_ORDER, CROWD_VISUALS } from '../constants/crowds.ts';
import { formatDisplayDate } from '../utils/format.ts';

export interface CrowdSummaryItem {
  id: CrowdId;
  label: string;
  shortDesc: string;
  queryHint: string;
  poolSize: number;
  source: DataSource;
}

interface CrowdInfoViewProps {
  date: string;
  mindcaseConfigured: boolean;
  crowds: CrowdSummaryItem[];
  onPlayCrowd: (crowd: CrowdId) => void;
}

export function CrowdInfoView({ date, mindcaseConfigured, crowds, onPlayCrowd }: CrowdInfoViewProps) {
  return (
    <div className="space-y-12">
      <div className="max-w-2xl">
        <p className="text-sm text-ink-muted">
          Batch date
          <span className="mx-2" aria-hidden="true">·</span>
          <span className="font-mono-nums">{formatDisplayDate(date)}</span>
          <span className="mx-2" aria-hidden="true">·</span>
          <span>{mindcaseConfigured ? 'Mindcase API connected' : 'Built-in archive mode'}</span>
        </p>
        <h1 className="font-display mt-2 text-3xl font-bold tracking-[-0.025em] text-ink md:text-4xl">
          Today’s crowds
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          One batch is fetched and cached each day UTC per crowd so every player compares the exact same matchups with zero repeat API cost per player.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {crowds.map((item) => {
          const visual = CROWD_VISUALS[item.id];
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between overflow-hidden rounded-xl border border-hairline bg-surface"
            >
              <div className="flex gap-4 p-5">
                <img
                  src={visual.image}
                  alt={visual.imageAlt}
                  referrerPolicy="no-referrer"
                  className="h-20 w-20 shrink-0 rounded-lg object-cover"
                />
                <div className="min-w-0">
                  <div className="flex items-baseline justify-between gap-2">
                    <h2 className="font-display text-xl font-bold text-ink">{item.label}</h2>
                    <span className="font-mono-nums text-xs text-ink-muted whitespace-nowrap">
                      {item.poolSize} posts
                    </span>
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-ink-muted">{item.shortDesc}</p>
                  <p className="mt-2 text-xs text-ink-muted">
                    Source: {item.source === 'mindcase' ? 'Mindcase X posts API' : 'Sample archive'}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between border-t border-hairline bg-canvas/50 px-5 py-3">
                <span className="truncate font-mono-nums text-xs text-ink-muted">
                  Daily seed · {date}
                </span>
                <button
                  type="button"
                  onClick={() => onPlayCrowd(item.id)}
                  className="inline-flex items-center gap-1 text-sm font-semibold text-accent hover:text-accent-hover whitespace-nowrap"
                >
                  Play
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      <section className="border-t border-hairline pt-10">
        <h2 className="font-display text-xl font-bold text-ink">Connecting live daily posts</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-muted">
          This server calls the Mindcase posts endpoint once per day per crowd when{' '}
          <code className="font-mono-nums rounded bg-surface-muted px-1.5 py-0.5 text-ink">
            MINDCASE_API_KEY
          </code>{' '}
          is set in your server environment, then caches the batch for everyone. Your API key stays strictly on the server and is never exposed in the browser.
        </p>
        <div className="mt-4 overflow-x-auto rounded-xl border border-hairline bg-surface p-4 font-mono-nums text-xs leading-relaxed text-ink">
          POST https://api.mindcase.co/v1/data/twitter/tweets/run?wait=true
        </div>
        <a
          href="https://mindcase.co/break-the-feed"
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:underline"
        >
          Visit Break the Feed on Mindcase
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </section>
    </div>
  );
}

interface HowToPlayViewProps {
  onStart: () => void;
}

export function HowToPlayView({ onStart }: HowToPlayViewProps) {
  return (
    <div className="max-w-2xl space-y-10">
      <div>
        <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-ink md:text-4xl">
          How to play
        </h1>
        <p className="mt-3 text-base leading-relaxed text-ink-muted">
          No sign-in, no timer, and no trick menus. Ten pairs of posts, one minute of guessing, and a score card built to challenge your friends.
        </p>
      </div>

      <ol className="divide-y divide-hairline border-y border-hairline">
        <li className="flex gap-5 py-6">
          <span className="font-mono-nums text-sm font-semibold text-accent">01</span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Pick a crowd</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Start with Afrobeats or switch to Football, Nollywood, or Crypto. Each crowd has its own daily 10-round lineup.
            </p>
          </div>
        </li>
        <li className="flex gap-5 py-6">
          <span className="font-mono-nums text-sm font-semibold text-accent">02</span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Guess which post got more likes</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              Both posts show the author, handle, date, and full text, while likes, reposts, and replies stay hidden. Tap a card (or press 1 / 2) to lock in your answer.
            </p>
          </div>
        </li>
        <li className="flex gap-5 py-6">
          <span className="font-mono-nums text-sm font-semibold text-accent">03</span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Read the reveal and keep your streak</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              After each tap, the real counts roll up side by side so you can see how close the matchup was. Hit Space or Enter to jump straight into the next round.
            </p>
          </div>
        </li>
        <li className="flex gap-5 py-6">
          <span className="font-mono-nums text-sm font-semibold text-accent">04</span>
          <div>
            <h2 className="font-display text-lg font-bold text-ink">Share your score to challenge friends</h2>
            <p className="mt-1 text-sm leading-relaxed text-ink-muted">
              At round 10 you get a shareable card with your score, your 10-round streak grid, a Share on X button, and a direct challenge link showing your score to beat.
            </p>
          </div>
        </li>
      </ol>

      <button
        type="button"
        onClick={onStart}
        className="inline-flex items-center gap-2 rounded-lg bg-accent px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-accent-hover"
      >
        Start a round
        <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

interface StatsViewProps {
  stats: PlayerStats;
  onResetStats: () => void;
  onPlay: () => void;
}

export function StatsView({ stats, onResetStats, onPlay }: StatsViewProps) {
  const [confirmingReset, setConfirmingReset] = useState(false);
  const accuracy =
    stats.totalRounds > 0 ? Math.round((stats.totalCorrect / stats.totalRounds) * 100) : 0;

  return (
    <div className="space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold tracking-[-0.025em] text-ink md:text-4xl">
            My stats
          </h1>
          <p className="mt-2 text-sm text-ink-muted">
            Saved locally on this device — no account needed.
          </p>
        </div>

        {stats.gamesPlayed > 0 && (
          <div className="flex items-center gap-2">
            {!confirmingReset ? (
              <button
                type="button"
                onClick={() => setConfirmingReset(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-hairline px-3.5 py-2 text-xs font-semibold text-ink-muted transition-colors hover:border-miss hover:text-miss whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                Reset stats
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onResetStats();
                    setConfirmingReset(false);
                  }}
                  className="rounded-lg bg-miss px-3 py-2 text-xs font-semibold text-white whitespace-nowrap"
                >
                  Confirm reset
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmingReset(false)}
                  className="rounded-lg border border-hairline px-3 py-2 text-xs font-semibold text-ink whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-6 border-y border-hairline py-7 md:grid-cols-4">
        <div>
          <p className="text-xs text-ink-muted">Games played</p>
          <p className="font-mono-nums mt-1 text-3xl font-semibold text-ink">{stats.gamesPlayed}</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Accuracy</p>
          <p className="font-mono-nums mt-1 text-3xl font-semibold text-ink">{accuracy}%</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Best streak</p>
          <p className="font-mono-nums mt-1 text-3xl font-semibold text-ink">{stats.bestStreak}</p>
        </div>
        <div>
          <p className="text-xs text-ink-muted">Total right</p>
          <p className="font-mono-nums mt-1 text-3xl font-semibold text-ink">
            {stats.totalCorrect}
            <span className="text-base font-normal text-ink-muted">/{stats.totalRounds}</span>
          </p>
        </div>
      </div>

      <section>
        <h2 className="font-display text-xl font-bold text-ink">Personal best by crowd</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
          {CROWD_ORDER.map((id) => (
            <div key={id} className="rounded-xl border border-hairline bg-surface p-4">
              <p className="text-sm font-medium text-ink-muted">{CROWD_VISUALS[id].label}</p>
              <p className="font-mono-nums mt-1 text-2xl font-semibold text-ink">
                {stats.bestByCrowd[id] ?? 0}
                <span className="text-sm font-normal text-ink-muted">/10</span>
              </p>
            </div>
          ))}
        </div>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold text-ink">Recent rounds</h2>
        {stats.history.length === 0 ? (
          <div className="mt-4 rounded-xl border border-hairline bg-surface p-8 text-center">
            <p className="text-sm text-ink-muted">No completed games yet. Finish your first 10-round set to track your scores here.</p>
            <button
              type="button"
              onClick={onPlay}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white hover:bg-accent-hover"
            >
              Play first round
            </button>
          </div>
        ) : (
          <div className="mt-4 divide-y divide-hairline border-y border-hairline">
            {stats.history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-4 py-4 text-sm"
              >
                <div className="flex items-center gap-3">
                  <span className="font-semibold text-ink">{CROWD_VISUALS[entry.crowd].label}</span>
                  <span className="font-mono-nums text-xs text-ink-muted">
                    {formatDisplayDate(entry.date)}
                  </span>
                </div>
                <div className="flex items-center gap-5">
                  <span className="text-xs tracking-tight" aria-label={`Pattern ${entry.pattern}`}>
                    {entry.pattern}
                  </span>
                  <span className="font-mono-nums font-semibold text-ink">
                    {entry.score}/{entry.totalRounds}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
