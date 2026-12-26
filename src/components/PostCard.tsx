import { useEffect, useState } from 'react';
import { Check, ExternalLink, Heart, Lock, MessageCircle, Repeat2, X } from 'lucide-react';
import type { SocialPost } from '../../shared/types.ts';
import { formatCompact, formatExact, getAvatarTone, getInitials, safeHref } from '../utils/format.ts';

interface PostCardProps {
  post: SocialPost;
  sideLabel: '1' | '2';
  revealed: boolean;
  isPicked: boolean;
  isWinner: boolean;
  maxLikes: number;
  disabled: boolean;
  onSelect: () => void;
}

function useAnimatedCount(target: number, active: boolean): number {
  const [value, setValue] = useState(0);

  useEffect(() => {
    if (!active) {
      setValue(0);
      return;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setValue(target);
      return;
    }

    const duration = 520;
    const start = performance.now();
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      // Cubic ease-out for crisp landing
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(target * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [target, active]);

  return value;
}

export function PostCard({
  post,
  sideLabel,
  revealed,
  isPicked,
  isWinner,
  maxLikes,
  disabled,
  onSelect,
}: PostCardProps) {
  const displayLikes = useAnimatedCount(post.likes, revealed);
  const ratioPct = maxLikes > 0 ? Math.max(8, Math.round((post.likes / maxLikes) * 100)) : 50;
  const externalUrl = safeHref(post.url);
  const isCorrectPick = revealed && isPicked && isWinner;
  const isWrongPick = revealed && isPicked && !isWinner;

  let containerStyle =
    'bg-surface border border-hairline hover:border-ink hover:-translate-y-0.5 active:translate-y-0';
  if (revealed) {
    if (isCorrectPick) {
      containerStyle = 'bg-surface border border-correct ring-1 ring-correct/25';
    } else if (isWrongPick) {
      containerStyle = 'bg-surface border border-miss ring-1 ring-miss/20';
    } else if (isWinner) {
      containerStyle = 'bg-surface border border-correct/70';
    } else {
      containerStyle = 'bg-surface/80 border border-hairline opacity-90';
    }
  }

  return (
    <article
      className={`group flex h-full w-full flex-col justify-between rounded-xl text-left transition-all duration-150 ${containerStyle}`}
    >
      <button
        type="button"
        onClick={onSelect}
        disabled={disabled}
        aria-label={`Pick post ${sideLabel} by ${post.authorName}`}
        className={`flex flex-1 flex-col justify-between rounded-t-xl p-6 text-left focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-accent md:p-7 ${
          disabled ? 'cursor-default' : 'cursor-pointer'
        }`}
      >
        <div className="w-full">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <div
                className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-sm font-semibold ${getAvatarTone(
                  post.handle
                )}`}
                aria-hidden="true"
              >
                {getInitials(post.authorName)}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate font-semibold text-ink">{post.authorName}</span>
                  {post.verified && (
                    <span
                      className="inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-accent text-white"
                      title="Verified account"
                    >
                      <Check className="h-2.5 w-2.5" strokeWidth={3} />
                    </span>
                  )}
                </div>
                <p className="truncate text-xs text-ink-muted">
                  @{post.handle}
                  <span className="mx-1.5" aria-hidden="true">·</span>
                  <span>{post.dateLabel}</span>
                </p>
              </div>
            </div>

            <span
              className="font-mono-nums shrink-0 text-xs font-medium text-ink-muted"
              aria-hidden="true"
            >
              {sideLabel}
            </span>
          </div>

          <p className="text-[17px] leading-[1.6] text-ink md:text-[18.5px]">{post.text}</p>

          <p className="mt-4 text-xs text-ink-muted">{post.topic}</p>
        </div>
      </button>

      <div className="border-t border-hairline px-6 py-4 md:px-7">
        {!revealed ? (
          <button
            type="button"
            onClick={onSelect}
            disabled={disabled}
            className="flex w-full items-center justify-between gap-3 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            <span className="flex items-center gap-2 text-sm text-ink-muted">
              <Lock className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>Likes hidden</span>
            </span>
            <span className="text-sm font-semibold text-accent transition-transform duration-150 group-hover:translate-x-0.5 whitespace-nowrap">
              This blew up →
            </span>
          </button>
        ) : (
          <div className="animate-pop-subtle space-y-3">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <div className="flex items-center gap-2">
                <Heart
                  className={`h-4 w-4 shrink-0 ${
                    isWinner ? 'fill-correct text-correct' : 'text-ink-muted'
                  }`}
                  aria-hidden="true"
                />
                <span className="font-mono-nums text-2xl font-semibold tracking-tight text-ink">
                  {formatExact(displayLikes)}
                </span>
                <span className="text-xs text-ink-muted">likes</span>
              </div>

              {isCorrectPick && (
                <span className="flex items-center gap-1 text-xs font-semibold text-correct whitespace-nowrap">
                  <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                  Correct · Higher
                </span>
              )}
              {isWrongPick && (
                <span className="flex items-center gap-1 text-xs font-semibold text-miss whitespace-nowrap">
                  <X className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                  Your pick · Lower
                </span>
              )}
              {!isPicked && isWinner && (
                <span className="text-xs font-semibold text-correct whitespace-nowrap">
                  Higher · Winner
                </span>
              )}
              {!isPicked && !isWinner && (
                <span className="text-xs text-ink-muted whitespace-nowrap">Lower</span>
              )}
            </div>

            <div className="h-1.5 w-full overflow-hidden rounded-full bg-surface-muted" aria-hidden="true">
              <div
                className={`h-full rounded-full transition-all duration-500 ease-out ${
                  isWinner ? 'bg-correct' : 'bg-hairline-strong'
                }`}
                style={{ width: `${ratioPct}%` }}
              />
            </div>

            <div className="flex items-center justify-between gap-3 text-xs text-ink-muted">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1 font-mono-nums">
                  <Repeat2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatCompact(post.reposts)}
                </span>
                <span className="flex items-center gap-1 font-mono-nums">
                  <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  {formatCompact(post.replies)}
                </span>
              </div>

              {externalUrl && (
                <a
                  href={externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 font-medium text-ink-muted hover:text-accent whitespace-nowrap"
                >
                  View post
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              )}
            </div>
          </div>
        )}
      </div>
    </article>
  );
}
