import { useEffect } from 'react';
import { ArrowLeft, ArrowRight, Volume2, VolumeX } from 'lucide-react';
import type { CrowdId, Matchup, RoundResult } from '../../shared/types.ts';
import { CROWD_VISUALS } from '../constants/crowds.ts';
import { formatExact } from '../utils/format.ts';
import { PostCard } from './PostCard.tsx';

interface GameViewProps {
  crowd: CrowdId;
  matchup: Matchup;
  totalRounds: number;
  score: number;
  streak: number;
  results: RoundResult[];
  pickedSide: 'left' | 'right' | null;
  soundEnabled: boolean;
  onPick: (side: 'left' | 'right') => void;
  onNext: () => void;
  onQuit: () => void;
  onToggleSound: () => void;
}

export function GameView({
  crowd,
  matchup,
  totalRounds,
  score,
  streak,
  results,
  pickedSide,
  soundEnabled,
  onPick,
  onNext,
  onQuit,
  onToggleSound,
}: GameViewProps) {
  const revealed = pickedSide !== null;
  const winnerSide: 'left' | 'right' = matchup.left.likes >= matchup.right.likes ? 'left' : 'right';
  const maxLikes = Math.max(matchup.left.likes, matchup.right.likes);
  const diff = Math.abs(matchup.left.likes - matchup.right.likes);
  const isCorrect = pickedSide !== null && pickedSide === winnerSide;
  const isFinalRound = matchup.round >= totalRounds;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLInputElement || event.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (!revealed) {
        if (event.key === '1' || event.key === 'ArrowLeft') {
          event.preventDefault();
          onPick('left');
        } else if (event.key === '2' || event.key === 'ArrowRight') {
          event.preventDefault();
          onPick('right');
        }
      } else if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [revealed, onPick, onNext]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-5">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onQuit}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-muted transition-colors hover:text-ink whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-accent"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            Crowds
          </button>
          <span className="text-hairline-strong" aria-hidden="true">/</span>
          <span className="text-sm font-semibold text-ink">{CROWD_VISUALS[crowd].label}</span>
          <span className="text-sm text-ink-muted font-mono-nums">
            Round {matchup.round} of {totalRounds}
          </span>
        </div>

        <div className="flex items-center gap-6">
          <div className="flex items-center gap-5 text-sm">
            <span>
              <span className="text-ink-muted">Score</span>{' '}
              <span className="font-mono-nums font-semibold text-ink">{score}</span>
            </span>
            <span>
              <span className="text-ink-muted">Streak</span>{' '}
              <span className="font-mono-nums font-semibold text-ink">{streak}</span>
            </span>
          </div>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-hairline bg-surface text-ink-muted transition-colors hover:border-ink hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      <div
        className="grid grid-cols-10 gap-1.5"
        role="img"
        aria-label={`Progress: ${results.length} of ${totalRounds} rounds answered, ${score} correct`}
      >
        {Array.from({ length: totalRounds }).map((_, index) => {
          const past = results[index];
          const isCurrent = index === matchup.round - 1 && !past;
          let bg = 'bg-surface-muted';
          if (past) {
            bg = past.isCorrect ? 'bg-correct' : 'bg-miss';
          } else if (isCurrent) {
            bg = 'bg-accent';
          }
          return <div key={index} className={`h-1.5 rounded-full transition-colors duration-200 ${bg}`} />;
        })}
      </div>

      <div className="text-center">
        <h2 className="font-display text-balance text-2xl font-bold tracking-[-0.02em] text-ink md:text-3xl">
          {!revealed
            ? 'Which post got more likes?'
            : isCorrect
              ? 'Good call. You spotted the bigger hit.'
              : 'Not quite. The other post pulled ahead.'}
        </h2>
        <p className="mt-1.5 text-sm text-ink-muted">
          {!revealed
            ? 'Tap a card or press 1 / 2 to lock in your pick.'
            : `Gap: ${formatExact(diff)} likes separated these two posts.`}
        </p>
      </div>

      <div
        key={matchup.round}
        className="animate-card-reveal grid grid-cols-1 items-stretch gap-4 md:grid-cols-[1fr_auto_1fr] md:gap-5"
      >
        <PostCard
          post={matchup.left}
          sideLabel="1"
          revealed={revealed}
          isPicked={pickedSide === 'left'}
          isWinner={winnerSide === 'left'}
          maxLikes={maxLikes}
          disabled={revealed}
          onSelect={() => onPick('left')}
        />

        <div className="flex items-center justify-center py-1 md:py-0" aria-hidden="true">
          <span className="font-display text-sm font-semibold text-ink-muted">
            vs
          </span>
        </div>

        <PostCard
          post={matchup.right}
          sideLabel="2"
          revealed={revealed}
          isPicked={pickedSide === 'right'}
          isWinner={winnerSide === 'right'}
          maxLikes={maxLikes}
          disabled={revealed}
          onSelect={() => onPick('right')}
        />
      </div>

      <div className="flex min-h-[56px] items-center justify-center pt-1">
        {revealed ? (
          <button
            type="button"
            onClick={onNext}
            className="animate-pop-subtle inline-flex items-center gap-2 rounded-lg bg-accent px-7 py-3 text-base font-semibold text-white transition-colors duration-150 hover:bg-accent-hover whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {isFinalRound ? 'See My Score' : 'Next Round'}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        ) : (
          <p className="text-xs text-ink-muted">
            No timer. Trust your instinct and tap either post.
          </p>
        )}
      </div>
    </div>
  );
}
