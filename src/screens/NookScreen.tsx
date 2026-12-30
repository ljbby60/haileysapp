import React, { useMemo, useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Entry, MediaKind } from '../types';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS } from '../data/vibePresets';
import { EntryCard } from '../components/EntryCard';
import { CoverArt } from '../components/CoverArt';
import { tapLight } from '../utils/haptics';

interface NookScreenProps {
  onOpenEntry: (entry: Entry) => void;
  onOpenCustomize: () => void;
  onOpenCompose: (defaultKind?: MediaKind) => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const FILTER_OPTIONS: { key: MediaKind | 'all'; label: string }[] = [
  { key: 'all', label: 'Everything' },
  { key: 'movie', label: 'Movies' },
  { key: 'show', label: 'Shows' },
  { key: 'music', label: 'Music' },
  { key: 'book', label: 'Books' },
  { key: 'game', label: 'Games' },
  { key: 'quote', label: 'Words' },
];

export const NookScreen: React.FC<NookScreenProps> = ({
  onOpenEntry,
  onOpenCustomize,
  onOpenCompose,
}) => {
  const { theme, profile, entries, setLayoutMode } = useNook();
  const insets = useSafeAreaInsets();
  const [selectedKind, setSelectedKind] = useState<MediaKind | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);

  const pinnedEntry = useMemo(
    () => entries.find((e) => e.id === profile.pinnedEntryId) ?? entries[0],
    [entries, profile.pinnedEntryId]
  );

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((entry) => {
      if (selectedKind !== 'all' && entry.kind !== selectedKind) return false;
      if (!q) return true;
      return (
        entry.title.toLowerCase().includes(q) ||
        entry.subtitle.toLowerCase().includes(q) ||
        entry.review.toLowerCase().includes(q) ||
        entry.vibeTags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entries, selectedKind, searchQuery]);

  const { leftCol, rightCol } = useMemo(() => {
    const left: Entry[] = [];
    const right: Entry[] = [];
    filteredEntries.forEach((item, idx) => {
      if (idx % 2 === 0) left.push(item);
      else right.push(item);
    });
    return { leftCol: left, rightCol: right };
  }, [filteredEntries]);

  const loggedCount = entries.filter((e) => e.kind !== 'quote').length;
  const quoteCount = entries.filter((e) => e.kind === 'quote').length;

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.bg }]}
      contentContainerStyle={{ paddingBottom: 120 }}
      showsVerticalScrollIndicator={false}
    >
      {/* Customizable Personal Header */}
      <LinearGradient
        colors={theme.headerGradient}
        style={[styles.header, { paddingTop: Math.max(insets.top + 14, 24) }]}
      >
        <View style={styles.topActions}>
          <View style={styles.brandRow}>
            <Text style={[styles.brandWord, { color: theme.text, fontFamily: SERIF_FONT }]}>
              nook
            </Text>
            <View style={[styles.privateBadge, { backgroundColor: theme.accentSoft }]}>
              <Text style={[styles.privateBadgeText, { color: theme.accent }]}>personal diary</Text>
            </View>
          </View>

          <View style={styles.headerButtons}>
            <Pressable
              onPress={() => {
                tapLight();
                setSearchOpen((v) => !v);
              }}
              style={[
                styles.iconPill,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
              accessibilityLabel="Search your nook"
            >
              <Ionicons
                name={searchOpen ? 'close' : 'search-outline'}
                size={17}
                color={theme.text}
              />
            </Pressable>

            <Pressable
              onPress={() => {
                tapLight();
                onOpenCustomize();
              }}
              style={[
                styles.customizePill,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
            >
              <Ionicons name="color-palette-outline" size={15} color={theme.accent} />
              <Text style={[styles.customizeText, { color: theme.text }]}>Vibe</Text>
            </Pressable>
          </View>
        </View>

        {searchOpen && (
          <View
            style={[
              styles.searchBar,
              { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
            ]}
          >
            <Ionicons name="search-outline" size={16} color={theme.textSubtle} />
            <TextInput
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search movies, songs, quotes, #tags..."
              placeholderTextColor={theme.textSubtle}
              style={[styles.searchInput, { color: theme.text }]}
              autoFocus
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => setSearchQuery('')}>
                <Ionicons name="close-circle" size={16} color={theme.textSubtle} />
              </Pressable>
            )}
          </View>
        )}

        {/* Profile Identity Card */}
        <View style={styles.profileRow}>
          <Pressable
            onPress={() => {
              tapLight();
              onOpenCustomize();
            }}
            style={[
              styles.avatarCircle,
              { backgroundColor: theme.surfaceSoft, borderColor: theme.accent },
            ]}
          >
            <Text style={{ fontSize: 28 }}>{profile.avatarEmoji}</Text>
          </Pressable>

          <View style={styles.profileText}>
            <View style={styles.nameRow}>
              <Text style={[styles.profileName, { color: theme.text, fontFamily: SERIF_FONT }]}>
                {profile.name}
              </Text>
              <Text style={[styles.handleText, { color: theme.textSubtle }]}>{profile.handle}</Text>
            </View>
            <Pressable
              onPress={() => {
                tapLight();
                onOpenCustomize();
              }}
              style={[styles.eraPill, { backgroundColor: theme.accentSoft }]}
            >
              <Text style={[styles.eraText, { color: theme.accent }]} numberOfLines={1}>
                {profile.era}
              </Text>
            </Pressable>
          </View>
        </View>

        <Text style={[styles.bioText, { color: theme.textMuted }]}>{profile.bio}</Text>

        {/* Soft personal diary counters (no follower counts!) */}
        <View style={styles.diaryStatsRow}>
          <Text style={[styles.diaryStat, { color: theme.textSubtle }]}>
            <Text style={{ color: theme.text, fontWeight: '700' }}>{loggedCount}</Text> logged things
          </Text>
          <Text style={[styles.dotSep, { color: theme.textSubtle }]}>·</Text>
          <Text style={[styles.diaryStat, { color: theme.textSubtle }]}>
            <Text style={{ color: theme.text, fontWeight: '700' }}>{quoteCount}</Text> words & quotes
          </Text>
          <Text style={[styles.dotSep, { color: theme.textSubtle }]}>·</Text>
          <Text style={[styles.diaryStat, { color: theme.accent }]}>0 follower stress</Text>
        </View>

        {/* Pinned "On My Mind / Spotlight" Card */}
        {pinnedEntry && pinnedEntry.kind !== 'quote' && (
          <Pressable
            onPress={() => {
              tapLight();
              onOpenEntry(pinnedEntry);
            }}
            style={({ pressed }) => [
              styles.spotlightCard,
              {
                backgroundColor: theme.surface,
                borderColor: theme.surfaceBorder,
                opacity: pressed ? 0.92 : 1,
              },
            ]}
          >
            <CoverArt
              kind={pinnedEntry.kind}
              title={pinnedEntry.title}
              cover={pinnedEntry.cover}
              height={78}
              width={64}
              compact
            />
            <View style={styles.spotlightInfo}>
              <View style={styles.spotlightTop}>
                <Text style={[styles.spotlightKicker, { color: theme.accent }]}>
                  ✦ PINNED TO MY NOOK
                </Text>
                {pinnedEntry.score !== undefined && (
                  <Text style={[styles.spotlightScore, { color: theme.accent }]}>
                    {pinnedEntry.score}/10
                  </Text>
                )}
              </View>
              <Text style={[styles.spotlightTitle, { color: theme.text }]} numberOfLines={1}>
                {pinnedEntry.title}
                {pinnedEntry.year ? ` (${pinnedEntry.year})` : ''}
              </Text>
              <Text style={[styles.spotlightQuote, { color: theme.textMuted }]} numberOfLines={2}>
                “{pinnedEntry.review}”
              </Text>
            </View>
          </Pressable>
        )}
      </LinearGradient>

      {/* Quick Action Strip: Drop a Quote / Log Something */}
      <View style={styles.quickActionRow}>
        <Pressable
          onPress={() => {
            tapLight();
            onOpenCompose('quote');
          }}
          style={({ pressed }) => [
            styles.quickQuoteBtn,
            {
              backgroundColor: theme.quoteBg,
              borderColor: theme.quoteBorder,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <Ionicons name="create-outline" size={16} color={theme.accent} />
          <Text style={[styles.quickQuoteText, { color: theme.textMuted }]}>
            Drop a quote, lyric, or 2am thought...
          </Text>
        </Pressable>

        {/* Layout Toggle: Pinterest Grid vs Shelf List */}
        <Pressable
          onPress={() => {
            tapLight();
            setLayoutMode(profile.layoutMode === 'pinterest' ? 'shelf' : 'pinterest');
          }}
          style={[
            styles.layoutToggle,
            { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
          ]}
          accessibilityLabel="Switch between Pinterest grid and Shelf view"
        >
          <Ionicons
            name={profile.layoutMode === 'pinterest' ? 'list-outline' : 'grid-outline'}
            size={17}
            color={theme.accent}
          />
        </Pressable>
      </View>

      {/* Media Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterScroll}
      >
        {FILTER_OPTIONS.map((opt) => {
          const active = selectedKind === opt.key;
          return (
            <Pressable
              key={opt.key}
              onPress={() => {
                tapLight();
                setSelectedKind(opt.key);
              }}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? theme.accent : theme.surface,
                  borderColor: active ? theme.accent : theme.surfaceBorder,
                },
              ]}
            >
              {opt.key !== 'all' && (
                <Ionicons
                  name={MEDIA_KINDS[opt.key].icon as any}
                  size={13}
                  color={active ? theme.accentText : theme.textMuted}
                />
              )}
              <Text
                style={[
                  styles.filterChipText,
                  { color: active ? theme.accentText : theme.textMuted },
                ]}
              >
                {opt.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Feed Content: Pinterest 2-column Masonry OR Shelf List */}
      <View style={styles.feedWrap}>
        {filteredEntries.length === 0 ? (
          <View
            style={[
              styles.emptyBox,
              { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
            ]}
          >
            <Text style={{ fontSize: 28 }}>🌙</Text>
            <Text style={[styles.emptyTitle, { color: theme.text }]}>Nothing here yet</Text>
            <Text style={[styles.emptySub, { color: theme.textMuted }]}>
              Tap + to add a movie, song, game, book, or stray quote to your nook.
            </Text>
          </View>
        ) : profile.layoutMode === 'pinterest' ? (
          <View style={styles.masonryRow}>
            <View style={styles.masonryCol}>
              {leftCol.map((entry, idx) => (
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
              {rightCol.map((entry, idx) => (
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
          <View>
            {filteredEntries.map((entry) => (
              <EntryCard key={entry.id} entry={entry} variant="shelf" onPress={onOpenEntry} />
            ))}
          </View>
        )}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 18,
    paddingBottom: 16,
    gap: 14,
  },
  topActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  brandWord: {
    fontSize: 26,
    fontWeight: '700',
    letterSpacing: -0.6,
  },
  privateBadge: {
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  privateBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  headerButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  iconPill: {
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  customizePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 12,
    height: 36,
    borderRadius: 18,
    borderWidth: 1,
  },
  customizeText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 13,
  },
  avatarCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    borderWidth: 1.8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileText: {
    flex: 1,
    gap: 6,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 8,
  },
  profileName: {
    fontSize: 22,
    fontWeight: '700',
  },
  handleText: {
    fontSize: 13,
    fontWeight: '500',
  },
  eraPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  eraText: {
    fontSize: 12,
    fontWeight: '700',
  },
  bioText: {
    fontSize: 13.5,
    lineHeight: 19,
  },
  diaryStatsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 7,
  },
  diaryStat: {
    fontSize: 12,
    fontWeight: '500',
  },
  dotSep: {
    fontSize: 12,
  },
  spotlightCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 11,
    borderRadius: 20,
    borderWidth: 1,
  },
  spotlightInfo: {
    flex: 1,
    gap: 3,
  },
  spotlightTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  spotlightKicker: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  spotlightScore: {
    fontSize: 12,
    fontWeight: '800',
  },
  spotlightTitle: {
    fontSize: 15,
    fontWeight: '700',
  },
  spotlightQuote: {
    fontSize: 12.5,
    lineHeight: 17,
    fontStyle: 'italic',
  },
  quickActionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 18,
    marginBottom: 12,
  },
  quickQuoteBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    paddingHorizontal: 14,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
  },
  quickQuoteText: {
    fontSize: 13,
    fontWeight: '500',
  },
  layoutToggle: {
    width: 44,
    height: 44,
    borderRadius: 16,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  filterScroll: {
    paddingHorizontal: 18,
    gap: 8,
    paddingBottom: 14,
  },
  filterChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  filterChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  feedWrap: {
    paddingHorizontal: 16,
  },
  masonryRow: {
    flexDirection: 'row',
    gap: 12,
  },
  masonryCol: {
    flex: 1,
  },
  emptyBox: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 28,
    alignItems: 'center',
    gap: 8,
    marginTop: 12,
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
});
