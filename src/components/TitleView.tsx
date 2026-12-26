import { ArrowRight, Play } from 'lucide-react';
import type { CrowdId, DataSource, PlayerStats } from '../../shared/types.ts';
import { CROWD_ORDER, CROWD_VISUALS } from '../constants/crowds.ts';
import { formatDisplayDate } from '../utils/format.ts';

interface TitleViewProps {
  selectedCrowd: CrowdId;
  todayDate: string;
  poolSize: number;
  dataSource: DataSource;
  notice?: string;
  isLoading: boolean;
  stats: PlayerStats;
  challenge: { crowd: CrowdId; score: number; day?: string } | null;
  onSelectCrowd: (crowd: CrowdId) => void;
  onStart: () => void;
}

export function TitleView({
  selectedCrowd,
  todayDate,
  poolSize,
  dataSource,
  notice,
  isLoading,
  stats,
  challenge,
  onSelectCrowd,
  onStart,
}: TitleViewProps) {
  const activeVisual = CROWD_VISUALS[selectedCrowd];
  const dailyDone = stats.lastDailyByCrowd[selectedCrowd];
  const playedToday = dailyDone?.date === todayDate;

  return (
    <div className="space-y-16 md:space-y-20">
      <section className="grid grid-cols-1 items-stretch gap-10 lg:grid-cols-[1.08fr_0.92fr] lg:gap-12">
        <div className="flex flex-col justify-between">
          <div>
            {challenge && challenge.crowd === selectedCrowd && (
              <p className="mb-5 text-sm font-medium text-accent">
                A friend scored <span className="font-mono-nums font-semibold">{challenge.score}/10</span> on{' '}
                {CROWD_VISUALS[challenge.crowd].label}
                {challenge.day ? ` (${formatDisplayDate(challenge.day)})` : ''}. Think you can beat it?
              </p>
            )}

            <p className="mb-3 text-sm text-ink-muted">
              Daily edition
              <span className="mx-2" aria-hidden="true">·</span>
              <span className="font-mono-nums">{formatDisplayDate(todayDate)}</span>
              <span className="mx-2" aria-hidden="true">·</span>
              <span>{dataSource === 'mindcase' ? 'Live Mindcase feed' : 'Sample archive'}</span>
            </p>

            <h1 className="font-display text-balance text-[clamp(2.5rem,5vw,4rem)] font-bold leading-[1.04] tracking-[-0.03em] text-ink">
              Guess which post got more likes.
            </h1>

            <p className="mt-5 max-w-[54ch] text-base leading-relaxed text-ink-muted md:text-lg">
              Two posts from the same crowd face off with the numbers hidden. Tap the one you think blew up, survive 10 rounds, and send your score to friends.
            </p>

            <div className="mt-8">
              <p className="mb-3 text-xs font-medium text-ink-muted">Pick today’s crowd</p>
              <div
                role="radiogroup"
                aria-label="Choose a crowd"
                className="grid grid-cols-2 gap-2.5 sm:grid-cols-4"
              >
                {CROWD_ORDER.map((crowdId) => {
                  const visual = CROWD_VISUALS[crowdId];
                  const isActive = crowdId === selectedCrowd;
                  return (
                    <button
                      key={crowdId}
                      type="button"
                      role="radio"
                      aria-checked={isActive}
                      onClick={() => onSelectCrowd(crowdId)}
                      className={`group flex flex-col overflow-hidden rounded-lg border text-left transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
                        isActive
                          ? 'border-ink bg-surface shadow-[0_2px_0_0_#141413]'
                          : 'border-hairline bg-surface hover:border-hairline-strong'
                      }`}
                    >
                      <div className="relative h-14 w-full overflow-hidden bg-surface-muted">
                        <img
                          src={visual.image}
                          alt={visual.imageAlt}
                          referrerPolicy="no-referrer"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <div className={`absolute inset-0 bg-gradient-to-t ${visual.accentTint}`} aria-hidden="true" />
                      </div>
                      <span
                        className={`px-3 py-2 text-sm font-semibold whitespace-nowrap truncate ${
                          isActive ? 'text-ink' : 'text-ink-muted group-hover:text-ink'
                        }`}
                      >
                        {visual.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-hairline">
            <div className="flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onStart}
                disabled={isLoading}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-6 py-3.5 text-base font-semibold text-white transition-colors duration-150 hover:bg-accent-hover disabled:opacity-60 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                {isLoading ? 'Loading deck...' : playedToday ? 'Replay Today’s Set' : 'Start Playing'}
              </button>

              <span className="text-sm text-ink-muted">
                10 rounds
                <span className="mx-1.5" aria-hidden="true">·</span>
                About 60 seconds
                <span className="mx-1.5" aria-hidden="true">·</span>
                No login
              </span>
            </div>

            {playedToday && dailyDone && (
              <p className="mt-3 text-xs text-ink-muted">
                Your earlier {activeVisual.label} score today:{' '}
                <span className="font-mono-nums font-semibold text-ink">{dailyDone.score}/10</span>
              </p>
            )}

            {notice && dataSource === 'sample' && (
              <p className="mt-3 text-xs leading-relaxed text-ink-muted">{notice}</p>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onStart}
          disabled={isLoading}
          aria-label={`Start ${activeVisual.label} showdown`}
          className="group relative flex min-h-[340px] flex-col justify-between overflow-hidden rounded-2xl border border-hairline bg-surface p-6 text-left transition-transform duration-200 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent md:p-8"
        >
          <div className="absolute inset-0">
            <img
              src={activeVisual.image}
              alt={activeVisual.imageAlt}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-black/82 via-black/48 to-black/28"
              aria-hidden="true"
            />
          </div>

          <div className="relative z-10 flex items-center justify-between text-xs text-white/85">
            <span className="font-medium">{activeVisual.label}</span>
            <span className="font-mono-nums">{poolSize} posts in today’s pool</span>
          </div>

          <div className="relative z-10 mt-10 space-y-3">
            <div className="rounded-xl bg-white/95 p-4 text-ink shadow-sm transition-transform duration-200 group-hover:-translate-x-1">
              <p className="text-xs text-ink-muted">Post 1 · Likes hidden</p>
              <p className="mt-1.5 text-sm font-medium leading-snug">
                “Two posts enter the arena. Same day, same crowd, completely different reach.”
              </p>
            </div>

            <div className="ml-6 rounded-xl bg-white/95 p-4 text-ink shadow-sm transition-transform duration-200 group-hover:translate-x-1">
              <div className="flex items-center justify-between text-xs text-ink-muted">
                <span>Post 2 · Likes hidden</span>
                <span className="font-semibold text-accent">Pick one</span>
              </div>
              <p className="mt-1.5 text-sm font-medium leading-snug">
                “The quiet one-liner often beats the thread everybody predicted would go viral.”
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-6 flex items-center justify-between text-sm text-white">
            <span className="text-white/85">{activeVisual.tagline}</span>
            <span className="inline-flex items-center gap-1.5 font-semibold whitespace-nowrap">
              Play now
              <ArrowRight className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-1" aria-hidden="true" />
            </span>
          </div>
        </button>
      </section>

      <section aria-labelledby="how-it-works-heading" className="border-t border-hairline pt-12">
        <h2 id="how-it-works-heading" className="sr-only">
          How it works
        </h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-10">
          <div>
            <p className="font-mono-nums text-xs font-semibold text-accent">01</p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.015em] text-ink">
              Same daily batch for everyone
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              One set of posts per crowd rotates each day UTC, so your score against friends is always a fair head-to-head match.
            </p>
          </div>

          <div>
            <p className="font-mono-nums text-xs font-semibold text-accent">02</p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.015em] text-ink">
              Tap the post that blew up
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Every engagement number starts locked. Click either card — or press keys 1 and 2 — to reveal the exact like count.
            </p>
          </div>

          <div>
            <p className="font-mono-nums text-xs font-semibold text-accent">03</p>
            <h3 className="mt-2 font-display text-xl font-bold tracking-[-0.015em] text-ink">
              Share your score card on X
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-muted">
              Finish in about a minute, post your 10-round pattern to X, and send a direct link that challenges friends to beat your number.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
