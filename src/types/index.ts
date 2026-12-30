export type MediaKind = 'movie' | 'show' | 'music' | 'book' | 'game' | 'quote';

export type EntryStatus = 'now' | 'want' | 'thinking' | 'past';

export type ThemeId = 'midnight-velvet' | 'twilight-fog' | 'matcha-paper' | 'cherry-milk';

export type LayoutMode = 'pinterest' | 'shelf';

export type QuietVibeId = 'heart' | 'sparkle' | 'tears' | 'fire' | 'moon';

export interface CoverStyle {
  colors: [string, string, string?];
  accent: string;
  symbol: string;
  imageUrl?: string;
}

export interface Entry {
  id: string;
  kind: MediaKind;
  title: string;
  subtitle: string; // director, artist, author, studio, or quote author
  year?: string;
  status: EntryStatus;
  score?: number; // 1.0 to 10.0 in 0.5 steps
  review: string; // personal diary note / mini-review OR quote body
  memoryStamp?: string; // where / when / with who you first experienced it
  vibeTags: string[];
  boardIds: string[];
  cover: CoverStyle;
  createdAt: string;
  echoedFrom?: string; // friend handle if reposted
}

export interface Board {
  id: string;
  name: string;
  emoji: string;
  description: string;
  gradient: [string, string];
  pinned?: boolean;
}

export interface Friend {
  id: string;
  name: string;
  handle: string;
  era: string;
  avatarEmoji: string;
  avatarColors: [string, string];
  sharedTasteNote: string;
  overlapCount: number;
}

export interface FriendPost {
  id: string;
  friendId: string;
  kind: MediaKind;
  title: string;
  subtitle: string;
  year?: string;
  status: EntryStatus;
  score?: number;
  review: string;
  memoryStamp?: string;
  vibeTags: string[];
  cover: CoverStyle;
  postedAgo: string;
  sentVibe?: QuietVibeId; // private appreciation sent by you (never shows public counts!)
  pocketed?: boolean; // saved privately to your stash without reposting
  echoed?: boolean; // optionally reposted to your own Nook
}

export interface UserProfile {
  name: string;
  handle: string;
  era: string;
  bio: string;
  avatarEmoji: string;
  themeId: ThemeId;
  layoutMode: LayoutMode;
  pinnedEntryId?: string;
}

export type TabKey = 'nook' | 'boards' | 'queue' | 'friends';
