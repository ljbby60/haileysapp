import { EntryStatus, MediaKind, QuietVibeId } from '../types';

export const MEDIA_KINDS: Record<
  MediaKind,
  {
    label: string;
    plural: string;
    icon: string;
    verbPast: string;
    verbNow: string;
    verbWant: string;
    subtitlePlaceholder: string;
    defaultPalette: [string, string];
    accent: string;
  }
> = {
  movie: {
    label: 'Movie',
    plural: 'Movies',
    icon: 'film-outline',
    verbPast: 'Watched',
    verbNow: 'Watching',
    verbWant: 'Watchlist',
    subtitlePlaceholder: 'Director or vibe (e.g. Catherine Hardwicke)',
    defaultPalette: ['#1E3A40', '#0F1C22'],
    accent: '#8EC5C8',
  },
  show: {
    label: 'Show',
    plural: 'Shows',
    icon: 'tv-outline',
    verbPast: 'Finished',
    verbNow: 'Binging',
    verbWant: 'Want to watch',
    subtitlePlaceholder: 'Creator or network (e.g. Gilmore Girls · 7 seasons)',
    defaultPalette: ['#3A2742', '#1C1324'],
    accent: '#D8A6E8',
  },
  music: {
    label: 'Music',
    plural: 'Music',
    icon: 'musical-notes-outline',
    verbPast: 'Played on repeat',
    verbNow: 'On rotation',
    verbWant: 'Listen later',
    subtitlePlaceholder: 'Artist or album (e.g. Lana Del Rey)',
    defaultPalette: ['#4A2233', '#1E0E17'],
    accent: '#F09BB4',
  },
  book: {
    label: 'Book',
    plural: 'Books',
    icon: 'book-outline',
    verbPast: 'Read',
    verbNow: 'Reading',
    verbWant: 'TBR',
    subtitlePlaceholder: 'Author (e.g. Holly Jackson)',
    defaultPalette: ['#3D3324', '#1E1810'],
    accent: '#E3C28A',
  },
  game: {
    label: 'Game',
    plural: 'Games',
    icon: 'game-controller-outline',
    verbPast: 'Played',
    verbNow: 'Playing',
    verbWant: 'Want to play',
    subtitlePlaceholder: 'Platform or vibe (e.g. Stardew Valley · Switch)',
    defaultPalette: ['#1D3C34', '#0F1F1B'],
    accent: '#87D6B5',
  },
  quote: {
    label: 'Words',
    plural: 'Words & Quotes',
    icon: 'sparkles-outline',
    verbPast: 'Saved thought',
    verbNow: 'Current mood',
    verbWant: 'Mantra',
    subtitlePlaceholder: 'Who said it or context (e.g. 2am note to self)',
    defaultPalette: ['#2C243D', '#181324'],
    accent: '#E4A8C7',
  },
};

export const STATUS_META: Record<
  EntryStatus,
  { label: string; shortLabel: string; emoji: string; description: string }
> = {
  now: {
    label: 'Into Now',
    shortLabel: 'Now',
    emoji: '✦',
    description: 'Currently obsessed with',
  },
  want: {
    label: 'Want To',
    shortLabel: 'Want To',
    emoji: '◌',
    description: 'Definitely planning for soon',
  },
  thinking: {
    label: 'Thinking About',
    shortLabel: 'Maybe',
    emoji: '☁',
    description: 'On my radar, might try',
  },
  past: {
    label: 'Experienced',
    shortLabel: 'Past',
    emoji: '★',
    description: 'Watched, read, played, or lived',
  },
};

export const VIBE_TAG_SUGGESTIONS: string[] = [
  'comfort rewatch',
  'life-changing',
  'rainy day',
  'late night',
  'no skips',
  'cozy',
  'chaotic',
  'core memory',
  'fall aesthetic',
  'cry session',
  'main character',
  'underrated',
];

export const QUIET_VIBES: {
  id: QuietVibeId;
  emoji: string;
  label: string;
  sentNote: string;
}[] = [
  { id: 'heart', emoji: '🤍', label: 'love this', sentNote: 'quietly sent love' },
  { id: 'sparkle', emoji: '✨', label: 'so your vibe', sentNote: 'quietly sent sparkles' },
  { id: 'tears', emoji: '🥹', label: 'hits hard', sentNote: 'quietly felt this' },
  { id: 'fire', emoji: '🎧', label: 'elite taste', sentNote: 'quietly co-signed' },
  { id: 'moon', emoji: '🌙', label: 'mood', sentNote: 'quietly matched the mood' },
];

export const COVER_PALETTES: { name: string; colors: [string, string]; accent: string }[] = [
  { name: 'Forks Mist', colors: ['#1D393F', '#0C181C'], accent: '#8EC5C8' },
  { name: 'Velvet Plum', colors: ['#3B2245', '#170E1F'], accent: '#E4A8C7' },
  { name: 'Cherry Dusk', colors: ['#5C1D2E', '#240B14'], accent: '#F29EB1' },
  { name: 'Matcha Moss', colors: ['#263D2B', '#111C14'], accent: '#9FD1A6' },
  { name: 'Golden Hour', colors: ['#543A22', '#21160D'], accent: '#F0C78B' },
  { name: 'Indigo Night', colors: ['#202752', '#0D1026'], accent: '#A8B7FA' },
];
