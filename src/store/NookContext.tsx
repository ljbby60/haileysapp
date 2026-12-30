import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Board,
  Entry,
  EntryStatus,
  Friend,
  FriendPost,
  LayoutMode,
  QuietVibeId,
  ThemeId,
  UserProfile,
} from '../types';
import {
  INITIAL_BOARDS,
  INITIAL_ENTRIES,
  INITIAL_FRIEND_POSTS,
  INITIAL_FRIENDS,
  INITIAL_PROFILE,
} from '../data/seedData';
import { NOOK_THEMES, NookTheme } from '../theme/themes';

const STORAGE_KEY = '@nook_haileysapp_v1';

interface PersistedState {
  profile: UserProfile;
  entries: Entry[];
  boards: Board[];
  friendPosts: FriendPost[];
}

interface NookContextValue {
  ready: boolean;
  theme: NookTheme;
  profile: UserProfile;
  entries: Entry[];
  boards: Board[];
  friends: Friend[];
  friendPosts: FriendPost[];
  updateProfile: (patch: Partial<UserProfile>) => void;
  setThemeId: (themeId: ThemeId) => void;
  setLayoutMode: (mode: LayoutMode) => void;
  addEntry: (entry: Omit<Entry, 'id' | 'createdAt'>) => Entry;
  updateEntry: (id: string, patch: Partial<Entry>) => void;
  deleteEntry: (id: string) => void;
  setEntryStatus: (id: string, status: EntryStatus) => void;
  toggleEntryBoard: (entryId: string, boardId: string) => void;
  addBoard: (board: Omit<Board, 'id'>) => Board;
  deleteBoard: (boardId: string) => void;
  sendQuietVibe: (postId: string, vibe?: QuietVibeId) => void;
  togglePocketPost: (postId: string) => void;
  echoFriendPost: (postId: string) => void;
  resetDemoData: () => void;
}

const NookContext = createContext<NookContextValue | null>(null);

export const NookProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [ready, setReady] = useState(false);
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [entries, setEntries] = useState<Entry[]>(INITIAL_ENTRIES);
  const [boards, setBoards] = useState<Board[]>(INITIAL_BOARDS);
  const [friends] = useState<Friend[]>(INITIAL_FRIENDS);
  const [friendPosts, setFriendPosts] = useState<FriendPost[]>(INITIAL_FRIEND_POSTS);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw && active) {
          const parsed: Partial<PersistedState> = JSON.parse(raw);
          if (parsed.profile) setProfile({ ...INITIAL_PROFILE, ...parsed.profile });
          if (Array.isArray(parsed.entries) && parsed.entries.length > 0) setEntries(parsed.entries);
          if (Array.isArray(parsed.boards) && parsed.boards.length > 0) setBoards(parsed.boards);
          if (Array.isArray(parsed.friendPosts) && parsed.friendPosts.length > 0) {
            setFriendPosts(parsed.friendPosts);
          }
        }
      } catch {
        // Fallback silently to initial seed data
      } finally {
        if (active) setReady(true);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!ready) return;
    const payload: PersistedState = { profile, entries, boards, friendPosts };
    AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(payload)).catch(() => {});
  }, [ready, profile, entries, boards, friendPosts]);

  const theme = useMemo(
    () => NOOK_THEMES[profile.themeId] ?? NOOK_THEMES['midnight-velvet'],
    [profile.themeId]
  );

  const updateProfile = (patch: Partial<UserProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const setThemeId = (themeId: ThemeId) => updateProfile({ themeId });
  const setLayoutMode = (layoutMode: LayoutMode) => updateProfile({ layoutMode });

  const addEntry = (input: Omit<Entry, 'id' | 'createdAt'>): Entry => {
    const newEntry: Entry = {
      ...input,
      id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      createdAt: new Date().toISOString(),
    };
    setEntries((prev) => [newEntry, ...prev]);
    return newEntry;
  };

  const updateEntry = (id: string, patch: Partial<Entry>) => {
    setEntries((prev) => prev.map((e) => (e.id === id ? { ...e, ...patch } : e)));
  };

  const deleteEntry = (id: string) => {
    setEntries((prev) => prev.filter((e) => e.id !== id));
    setProfile((prev) =>
      prev.pinnedEntryId === id ? { ...prev, pinnedEntryId: undefined } : prev
    );
  };

  const setEntryStatus = (id: string, status: EntryStatus) => {
    updateEntry(id, { status });
  };

  const toggleEntryBoard = (entryId: string, boardId: string) => {
    setEntries((prev) =>
      prev.map((e) => {
        if (e.id !== entryId) return e;
        const exists = e.boardIds.includes(boardId);
        return {
          ...e,
          boardIds: exists ? e.boardIds.filter((b) => b !== boardId) : [...e.boardIds, boardId],
        };
      })
    );
  };

  const addBoard = (input: Omit<Board, 'id'>): Board => {
    const created: Board = {
      ...input,
      id: `board-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
    };
    setBoards((prev) => [...prev, created]);
    return created;
  };

  const deleteBoard = (boardId: string) => {
    setBoards((prev) => prev.filter((b) => b.id !== boardId));
    setEntries((prev) =>
      prev.map((e) => ({
        ...e,
        boardIds: e.boardIds.filter((id) => id !== boardId),
      }))
    );
  };

  const sendQuietVibe = (postId: string, vibe?: QuietVibeId) => {
    setFriendPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, sentVibe: p.sentVibe === vibe ? undefined : vibe } : p))
    );
  };

  const togglePocketPost = (postId: string) => {
    setFriendPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, pocketed: !p.pocketed } : p))
    );
  };

  const echoFriendPost = (postId: string) => {
    const target = friendPosts.find((p) => p.id === postId);
    if (!target || target.echoed) return;
    const friend = friends.find((f) => f.id === target.friendId);
    setFriendPosts((prev) =>
      prev.map((p) => (p.id === postId ? { ...p, echoed: true } : p))
    );
    addEntry({
      kind: target.kind,
      title: target.title,
      subtitle: target.subtitle,
      year: target.year,
      status: target.kind === 'quote' ? 'past' : 'want',
      score: undefined,
      review:
        target.kind === 'quote'
          ? target.review
          : `Saved from ${friend?.name ?? 'a friend'}’s nook: “${target.review}”`,
      vibeTags: target.vibeTags,
      boardIds: target.kind === 'quote' ? ['board-quotes'] : ['board-future'],
      cover: target.cover,
      echoedFrom: friend?.handle,
    });
  };

  const resetDemoData = () => {
    setProfile(INITIAL_PROFILE);
    setEntries(INITIAL_ENTRIES);
    setBoards(INITIAL_BOARDS);
    setFriendPosts(INITIAL_FRIEND_POSTS);
    AsyncStorage.removeItem(STORAGE_KEY).catch(() => {});
  };

  return (
    <NookContext.Provider
      value={{
        ready,
        theme,
        profile,
        entries,
        boards,
        friends,
        friendPosts,
        updateProfile,
        setThemeId,
        setLayoutMode,
        addEntry,
        updateEntry,
        deleteEntry,
        setEntryStatus,
        toggleEntryBoard,
        addBoard,
        deleteBoard,
        sendQuietVibe,
        togglePocketPost,
        echoFriendPost,
        resetDemoData,
      }}
    >
      {children}
    </NookContext.Provider>
  );
};

export function useNook() {
  const ctx = useContext(NookContext);
  if (!ctx) throw new Error('useNook must be used inside NookProvider');
  return ctx;
}
