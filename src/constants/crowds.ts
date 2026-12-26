import type { CrowdId } from '../../shared/types.ts';

export interface CrowdVisual {
  id: CrowdId;
  label: string;
  tagline: string;
  image: string;
  imageAlt: string;
  accentTint: string;
}

export const CROWD_VISUALS: Record<CrowdId, CrowdVisual> = {
  afrobeats: {
    id: 'afrobeats',
    label: 'Afrobeats',
    tagline: 'Studio lore, Lagos nights & album takes',
    image: '/src/assets/images/crowd_afrobeats_1798272055826.jpg',
    imageAlt: 'Brass condenser microphone beside a black vinyl record',
    accentTint: 'from-amber-900/20 to-blue-900/20',
  },
  football: {
    id: 'football',
    label: 'Football',
    tagline: 'Matchday drama, VAR & late winners',
    image: '/src/assets/images/crowd_football_1798272057002.jpg',
    imageAlt: 'Classic leather football on a chalk turf line',
    accentTint: 'from-emerald-900/25 to-slate-900/20',
  },
  nollywood: {
    id: 'nollywood',
    label: 'Nollywood',
    tagline: 'Cinema nights, box office & classics',
    image: '/src/assets/images/crowd_nollywood_1798272057337.jpg',
    imageAlt: 'Wooden cinema clapperboard beside a vintage camera lens',
    accentTint: 'from-stone-900/20 to-blue-900/15',
  },
  crypto: {
    id: 'crypto',
    label: 'Crypto',
    tagline: 'Cycle lore, wallet slips & builders',
    image: '/src/assets/images/crowd_crypto_1798272057818.jpg',
    imageAlt: 'Brushed titanium cubes beside a frosted glass prism',
    accentTint: 'from-slate-900/15 to-blue-900/25',
  },
};

export const CROWD_ORDER: CrowdId[] = ['afrobeats', 'football', 'nollywood', 'crypto'];
