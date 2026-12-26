import type { CrowdId, RoundResult } from '../../shared/types.ts';
import { CROWD_VISUALS } from '../constants/crowds.ts';

export function formatExact(value: number): string {
  return Math.round(value).toLocaleString('en-US');
}

export function formatCompact(value: number): string {
  const n = Math.round(value);
  if (n >= 1_000_000) {
    return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (n >= 1_000) {
    return `${(n / 1_000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return n.toString();
}

export function getInitials(name: string): string {
  const cleaned = name.trim();
  if (!cleaned) return '??';
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }
  return `${parts[0][0] ?? ''}${parts[parts.length - 1][0] ?? ''}`.toUpperCase();
}

export function getAvatarTone(handle: string): string {
  const tones = [
    'bg-[#E6ECFB] text-[#1439BC]',
    'bg-[#E8F3EE] text-[#0A6240]',
    'bg-[#F3ECE6] text-[#6D4728]',
    'bg-[#ECEBF5] text-[#3F3A7A]',
    'bg-[#EFECE5] text-[#3A3832]',
    'bg-[#F5E9EA] text-[#842B30]',
  ];
  let sum = 0;
  for (let i = 0; i < handle.length; i++) {
    sum += handle.charCodeAt(i);
  }
  return tones[sum % tones.length];
}

export function formatDisplayDate(isoDate: string): string {
  const parsed = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) {
    return isoDate;
  }
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function getVerdict(score: number, total: number): { title: string; subtitle: string } {
  const ratio = total > 0 ? score / total : 0;
  if (ratio === 1) {
    return { title: 'Flawless read.', subtitle: 'Ten for ten. You practically run the algorithm.' };
  }
  if (ratio >= 0.8) {
    return { title: 'You know the timeline.', subtitle: 'Most people miss the quiet bangers. You didn’t.' };
  }
  if (ratio >= 0.6) {
    return { title: 'Solid instincts.', subtitle: 'Good eye for what lands. One or two curveballs got you.' };
  }
  if (ratio >= 0.4) {
    return { title: 'The feed fooled you.', subtitle: 'Turns out the loud posts don’t always win.' };
  }
  return { title: 'Fully humbled.', subtitle: 'Even the best timelines throw surprises. Run another crowd?' };
}

export function buildPattern(results: RoundResult[]): string {
  return results.map((r) => (r.isCorrect ? '🟦' : '⬜')).join('');
}

export function buildChallengeUrl(crowd: CrowdId, score: number, date: string): string {
  const url = new URL(window.location.href);
  url.search = '';
  url.hash = '';
  url.searchParams.set('crowd', crowd);
  url.searchParams.set('score', String(score));
  url.searchParams.set('day', date);
  return url.toString();
}

export function buildShareText(crowd: CrowdId, score: number, total: number, date: string, pattern: string): string {
  const crowdLabel = CROWD_VISUALS[crowd].label;
  const displayDate = formatDisplayDate(date);
  return `I got ${score}/${total} on Which One Blew Up? (${crowdLabel} · ${displayDate}) — beat me.\n\n${pattern}\n`;
}

export function buildXIntentUrl(text: string, shareUrl: string): string {
  const params = new URLSearchParams({
    text,
    url: shareUrl,
  });
  return `https://twitter.com/intent/tweet?${params.toString()}`;
}

export function safeHref(raw?: string): string | null {
  if (!raw) return null;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}
