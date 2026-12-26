import { useState } from 'react';
import { Check, Copy, ExternalLink, RotateCcw, Share2, X } from 'lucide-react';
import type { CrowdId, DataSource, PlayerStats, RoundResult } from '../../shared/types.ts';
import { CROWD_ORDER, CROWD_VISUALS } from '../constants/crowds.ts';
import {
  buildChallengeUrl,
  buildPattern,
  buildShareText,
  buildXIntentUrl,
  formatDisplayDate,
  formatExact,
  getVerdict,
  safeHref,
} from '../utils/format.ts';

interface ResultViewProps {
  crowd: CrowdId;
  date: string;
  source: DataSource;
  results: RoundResult[];
  bestStreakThisGame: number;
  stats: PlayerStats;
  onPlayAgain: () => void;
  onSwitchCrowd: (nextCrowd: CrowdId) => void;
}

export function ResultView({
  crowd,
  date,
  source,
  results,
  bestStreakThisGame,
  stats,
  onPlayAgain,
  onSwitchCrowd,
}: ResultViewProps) {
  const [copied, setCopied] = useState(false);

  const total = results.length;
  const score = results.filter((r) => r.isCorrect).length;
  const verdict = getVerdict(score, total);
  const pattern = buildPattern(results);
  const shareUrl = buildChallengeUrl(crowd, score, date);
  const shareText = buildShareText(crowd, score, total, date, pattern);
  const xIntentHref = buildXIntentUrl(shareText, shareUrl);
  const crowdBest = stats.bestByCrowd[crowd] ?? score;
  const otherCrowds = CROWD_ORDER.filter((id) => id !== crowd);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}${shareUrl}`);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-14">
      <section className="mx-auto max-w-[680px]">
        <div className="overflow-hidden rounded-2xl border border-ink bg-surface">
          <div className="flex items-center justify-between border-b border-hairline bg-ink px-6 py-4 text-white">
            <span className="font-display text-base font-bold tracking-[-0.015em]">
              Which One Blew Up?
            </span>
            <span className="text-xs text-white/75">
              {CROWD_VISUALS[crowd].label}
              <span className="mx-1.5" aria-hidden="true">·</span>
              <span className="font-mono-nums">{formatDisplayDate(date)}</span>
            </span>
          </div>

          <div className="p-7 md:p-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-end">
              <div>
                <p className="text-sm text-ink-muted">Your final score</p>
                <p className="font-mono-nums mt-1 text-6xl font-semibold leading-none tracking-[-0.04em] text-ink md:text-7xl">
                  {score}
                  <span className="text-3xl font-medium text-ink-muted md:text-4xl">/{total}</span>
                </p>
              </div>

              <div className="flex items-center gap-6 text-sm">
                <div>
                  <p className="text-xs text-ink-muted">Best streak</p>
                  <p className="font-mono-nums mt-0.5 text-lg font-semibold text-ink">
                    {bestStreakThisGame}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-ink-muted">{CROWD_VISUALS[crowd].label} best</p>
                  <p className="font-mono-nums mt-0.5 text-lg font-semibold text-ink">
                    {crowdBest}/{total}
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-7 border-t border-hairline pt-6">
              <h2 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
                {verdict.title}
              </h2>
              <p className="mt-1 text-sm text-ink-muted">{verdict.subtitle}</p>

              <div className="mt-6 flex items-center gap-1.5" aria-label={`Round results: ${pattern}`}>
                {results.map((r) => (
                  <div
                    key={r.round}
                    title={`Round ${r.round}: ${r.isCorrect ? 'Correct' : 'Missed'}`}
                    className={`flex h-9 flex-1 items-center justify-center rounded-md border ${
                      r.isCorrect
                        ? 'border-correct/30 bg-correct-soft text-correct'
                        : 'border-miss/25 bg-miss-soft text-miss'
                    }`}
                  >
                    {r.isCorrect ? (
                      <Check className="h-4 w-4" strokeWidth={2.75} aria-hidden="true" />
                    ) : (
                      <X className="h-4 w-4" strokeWidth={2.5} aria-hidden="true" />
                    )}
                  </div>
                ))}
              </div>
              <p className="mt-2.5 text-xs text-ink-muted">
                “I got {score}/{total}, beat me.”
                <span className="mx-1.5" aria-hidden="true">·</span>
                {source === 'mindcase' ? 'Live Mindcase batch' : 'Daily sample archive'}
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href={xIntentHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors duration-150 hover:bg-accent-hover whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <Share2 className="h-4 w-4" aria-hidden="true" />
                Share on X
              </a>

              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-hairline-strong bg-surface px-4 py-3 text-sm font-semibold text-ink transition-colors duration-150 hover:border-ink whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 text-correct" aria-hidden="true" />
                    Copied link
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" aria-hidden="true" />
                    Copy challenge
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onPlayAgain}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-semibold text-ink-muted transition-colors duration-150 hover:text-ink whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                Play again
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8">
          <p className="mb-3 text-xs font-medium text-ink-muted">Try another crowd today</p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {otherCrowds.map((id) => {
              const visual = CROWD_VISUALS[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSwitchCrowd(id)}
                  className="flex items-center gap-3 rounded-xl border border-hairline bg-surface p-3 text-left transition-colors hover:border-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                >
                  <img
                    src={visual.image}
                    alt={visual.imageAlt}
                    referrerPolicy="no-referrer"
                    className="h-11 w-11 shrink-0 rounded-lg object-cover"
                  />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{visual.label}</p>
                    <p className="truncate text-xs text-ink-muted">Play 10 rounds</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-hairline pt-10">
        <h3 className="font-display text-2xl font-bold tracking-[-0.02em] text-ink">
          Round-by-round recap
        </h3>
        <p className="mt-1 text-sm text-ink-muted">
          Every pairing from today’s {CROWD_VISUALS[crowd].label} set with final like counts.
        </p>

        <div className="mt-6 divide-y divide-hairline border-y border-hairline">
          {results.map((r) => {
            const leftWon = r.winnerSide === 'left';
            const leftUrl = safeHref(r.left.url);
            const rightUrl = safeHref(r.right.url);
            return (
              <div
                key={r.round}
                className="grid grid-cols-1 gap-4 py-5 md:grid-cols-[72px_1fr_1fr] md:items-start md:gap-6"
              >
                <div className="flex items-center gap-2 md:flex-col md:items-start md:gap-1">
                  <span className="font-mono-nums text-xs font-semibold text-ink-muted">
                    Round {String(r.round).padStart(2, '0')}
                  </span>
                  <span
                    className={`inline-flex items-center gap-1 text-xs font-semibold ${
                      r.isCorrect ? 'text-correct' : 'text-miss'
                    }`}
                  >
                    {r.isCorrect ? (
                      <>
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        Correct
                      </>
                    ) : (
                      <>
                        <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                        Missed
                      </>
                    )}
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-ink">
                      @{r.left.handle}
                      {r.pickedSide === 'left' && (
                        <span className="ml-1.5 font-normal text-ink-muted">· Your pick</span>
                      )}
                    </span>
                    <span
                      className={`font-mono-nums shrink-0 font-semibold ${
                        leftWon ? 'text-correct' : 'text-ink-muted'
                      }`}
                    >
                      {formatExact(r.left.likes)} likes
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-ink-muted">{r.left.text}</p>
                  {leftUrl && (
                    <a
                      href={leftUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      Open post
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="truncate font-semibold text-ink">
                      @{r.right.handle}
                      {r.pickedSide === 'right' && (
                        <span className="ml-1.5 font-normal text-ink-muted">· Your pick</span>
                      )}
                    </span>
                    <span
                      className={`font-mono-nums shrink-0 font-semibold ${
                        !leftWon ? 'text-correct' : 'text-ink-muted'
                      }`}
                    >
                      {formatExact(r.right.likes)} likes
                    </span>
                  </div>
                  <p className="line-clamp-2 text-sm text-ink-muted">{r.right.text}</p>
                  {rightUrl && (
                    <a
                      href={rightUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                    >
                      Open post
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
