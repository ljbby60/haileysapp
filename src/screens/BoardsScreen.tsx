import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Board, Entry } from '../types';
import { useNook } from '../store/NookContext';
import { EntryCard } from '../components/EntryCard';
import { tapLight } from '../utils/haptics';

interface BoardsScreenProps {
  onOpenEntry: (entry: Entry) => void;
  onOpenCreateBoard: () => void;
  onOpenComposeForBoard: (boardId: string) => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const BoardsScreen: React.FC<BoardsScreenProps> = ({
  onOpenEntry,
  onOpenCreateBoard,
  onOpenComposeForBoard,
}) => {
  const { theme, boards, entries, profile, deleteBoard } = useNook();
  const insets = useSafeAreaInsets();
  const [activeBoardId, setActiveBoardId] = useState<string | null>(null);

  const activeBoard: Board | undefined = useMemo(
    () => boards.find((b) => b.id === activeBoardId),
    [boards, activeBoardId]
  );

  const boardEntries = useMemo(() => {
    if (!activeBoard) return [];
    return entries.filter((e) => e.boardIds.includes(activeBoard.id));
  }, [entries, activeBoard]);

  if (activeBoard) {
    const left = boardEntries.filter((_, i) => i % 2 === 0);
    const right = boardEntries.filter((_, i) => i % 2 === 1);

    return (
      <ScrollView
        style={[styles.screen, { backgroundColor: theme.bg }]}
        contentContainerStyle={{ paddingBottom: 120 }}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={activeBoard.gradient}
          style={[styles.boardHero, { paddingTop: Math.max(insets.top + 14, 24) }]}
        >
          <View style={styles.heroTopBar}>
            <Pressable
              onPress={() => {
                tapLight();
                setActiveBoardId(null);
              }}
              style={styles.heroBackBtn}
            >
              <Ionicons name="chevron-back" size={18} color="#FFFFFF" />
              <Text style={styles.heroBackText}>All Boards</Text>
            </Pressable>

            <View style={styles.heroRightActions}>
              <Pressable
                onPress={() => {
                  tapLight();
                  onOpenComposeForBoard(activeBoard.id);
                }}
                style={styles.heroAddBtn}
              >
                <Ionicons name="add" size={16} color="#16141C" />
                <Text style={styles.heroAddText}>Add Item</Text>
              </Pressable>
            </View>
          </View>

          <Text style={{ fontSize: 34, marginTop: 8 }}>{activeBoard.emoji}</Text>
          <Text style={[styles.heroTitle, { fontFamily: SERIF_FONT }]}>{activeBoard.name}</Text>
          <Text style={styles.heroDesc}>{activeBoard.description}</Text>
          <View style={styles.heroFooterRow}>
            <Text style={styles.heroCount}>
              {boardEntries.length} {boardEntries.length === 1 ? 'piece' : 'pieces'} collected
            </Text>
            {!activeBoard.pinned && (
              <Pressable
                onPress={() => {
                  tapLight();
                  deleteBoard(activeBoard.id);
                  setActiveBoardId(null);
                }}
                style={styles.deleteBoardBtn}
              >
                <Ionicons name="trash-outline" size={13} color="rgba(255,255,255,0.75)" />
                <Text style={styles.deleteBoardText}>Remove board</Text>
              </Pressable>
            )}
          </View>
        </LinearGradient>

        <View style={styles.boardContent}>
          {boardEntries.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
            >
              <Text style={{ fontSize: 28 }}>{activeBoard.emoji}</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                This board is ready for your vibe
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Mix movies, songs, books, games, and quotes together in one collection.
              </Text>
              <Pressable
                onPress={() => onOpenComposeForBoard(activeBoard.id)}
                style={[styles.emptyBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={[styles.emptyBtnText, { color: theme.accentText }]}>
                  + Add first piece
                </Text>
              </Pressable>
            </View>
          ) : profile.layoutMode === 'pinterest' ? (
            <View style={styles.masonryRow}>
              <View style={styles.masonryCol}>
                {left.map((entry, idx) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    variant="pinterest"
                    tall={idx % 2 === 0}
                    onPress={onOpenEntry}
                  />
                ))}
              </View>
              <View style={styles.masonryCol}>
                {right.map((entry, idx) => (
                  <EntryCard
                    key={entry.id}
                    entry={entry}
                    variant="pinterest"
                    tall={idx % 2 === 1}
                    onPress={onOpenEntry}
                  />
                ))}
              </View>
            </View>
          ) : (
            boardEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} variant="shelf" onPress={onOpenEntry} />
            ))
          )}
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.bg }]}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top + 16, 24),
        paddingHorizontal: 18,
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.pageTitle, { color: theme.text, fontFamily: SERIF_FONT }]}>
            Boards & Shelves
          </Text>
          <Text style={[styles.pageSub, { color: theme.textMuted }]}>
            Mix movies, playlists, books, games & quotes by vibe
          </Text>
        </View>

        <Pressable
          onPress={() => {
            tapLight();
            onOpenCreateBoard();
          }}
          style={[styles.newBoardBtn, { backgroundColor: theme.accent }]}
        >
          <Ionicons name="add" size={16} color={theme.accentText} />
          <Text style={[styles.newBoardText, { color: theme.accentText }]}>New</Text>
        </Pressable>
      </View>

      <View style={styles.boardGrid}>
        {boards.map((board) => {
          const items = entries.filter((e) => e.boardIds.includes(board.id));
          const previewSymbols = items.slice(0, 4).map((i) => i.cover.symbol);
          return (
            <Pressable
              key={board.id}
              onPress={() => {
                tapLight();
                setActiveBoardId(board.id);
              }}
              style={({ pressed }) => [
                styles.boardCardWrap,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.surfaceBorder,
                  opacity: pressed ? 0.9 : 1,
                },
              ]}
            >
              <LinearGradient
                colors={board.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.boardCover}
              >
                <View style={styles.boardCoverTop}>
                  <Text style={{ fontSize: 28 }}>{board.emoji}</Text>
                  <View style={styles.countPill}>
                    <Text style={styles.countPillText}>{items.length}</Text>
                  </View>
                </View>

                <View style={styles.previewRow}>
                  {previewSymbols.length > 0 ? (
                    previewSymbols.map((sym, idx) => (
                      <View key={`${board.id}-${idx}`} style={styles.miniThumb}>
                        <Text style={{ fontSize: 13 }}>{sym}</Text>
                      </View>
                    ))
                  ) : (
                    <Text style={styles.emptyPreviewLabel}>empty board</Text>
                  )}
                </View>
              </LinearGradient>

              <View style={styles.boardMeta}>
                <Text style={[styles.boardName, { color: theme.text }]} numberOfLines={1}>
                  {board.name}
                </Text>
                <Text style={[styles.boardDesc, { color: theme.textMuted }]} numberOfLines={2}>
                  {board.description}
                </Text>
              </View>
            </Pressable>
          );
        })}

        {/* Create new board tile */}
        <Pressable
          onPress={() => {
            tapLight();
            onOpenCreateBoard();
          }}
          style={({ pressed }) => [
            styles.createTile,
            {
              backgroundColor: theme.surfaceSoft,
              borderColor: theme.surfaceBorder,
              opacity: pressed ? 0.85 : 1,
            },
          ]}
        >
          <View style={[styles.createPlusCircle, { backgroundColor: theme.accentSoft }]}>
            <Ionicons name="add" size={24} color={theme.accent} />
          </View>
          <Text style={[styles.createTileTitle, { color: theme.text }]}>New Board</Text>
          <Text style={[styles.createTileSub, { color: theme.textMuted }]}>
            Columns, playlists, or mood shelves
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 18,
  },
  pageTitle: {
    fontSize: 27,
    fontWeight: '700',
    letterSpacing: -0.5,
  },
  pageSub: {
    fontSize: 13,
    marginTop: 3,
  },
  newBoardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  newBoardText: {
    fontSize: 13,
    fontWeight: '800',
  },
  boardGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  boardCardWrap: {
    width: '48%',
    flexGrow: 1,
    minWidth: 156,
    borderRadius: 22,
    borderWidth: 1,
    overflow: 'hidden',
  },
  boardCover: {
    height: 118,
    padding: 12,
    justifyContent: 'space-between',
  },
  boardCoverTop: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  countPill: {
    backgroundColor: 'rgba(0,0,0,0.35)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  countPillText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '800',
  },
  previewRow: {
    flexDirection: 'row',
    gap: 6,
    alignItems: 'center',
  },
  miniThumb: {
    width: 26,
    height: 26,
    borderRadius: 8,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyPreviewLabel: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
    fontStyle: 'italic',
  },
  boardMeta: {
    padding: 12,
    gap: 4,
  },
  boardName: {
    fontSize: 15,
    fontWeight: '700',
  },
  boardDesc: {
    fontSize: 12,
    lineHeight: 16.5,
  },
  createTile: {
    width: '48%',
    flexGrow: 1,
    minWidth: 156,
    minHeight: 196,
    borderRadius: 22,
    borderWidth: 1,
    borderStyle: 'dashed',
    padding: 16,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createPlusCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createTileTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  createTileSub: {
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 16,
  },
  boardHero: {
    paddingHorizontal: 18,
    paddingBottom: 22,
    gap: 6,
  },
  heroTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBackBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 6,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(0,0,0,0.28)',
  },
  heroBackText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '700',
  },
  heroRightActions: {
    flexDirection: 'row',
    gap: 8,
  },
  heroAddBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: '#FFFFFF',
  },
  heroAddText: {
    color: '#16141C',
    fontSize: 12.5,
    fontWeight: '800',
  },
  heroTitle: {
    color: '#FFFFFF',
    fontSize: 26,
    fontWeight: '700',
  },
  heroDesc: {
    color: 'rgba(255,255,255,0.82)',
    fontSize: 13.5,
    lineHeight: 19,
  },
  heroFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  heroCount: {
    color: 'rgba(255,255,255,0.72)',
    fontSize: 12,
    fontWeight: '600',
  },
  deleteBoardBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  deleteBoardText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 12,
  },
  boardContent: {
    padding: 16,
  },
  masonryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  masonryCol: {
    flex: 1,
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 8,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  emptySub: {
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 18,
  },
  emptyBtn: {
    marginTop: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 999,
  },
  emptyBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
});
