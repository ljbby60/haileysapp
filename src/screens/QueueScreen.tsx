import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Entry, EntryStatus } from '../types';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS, STATUS_META } from '../data/vibePresets';
import { CoverArt } from '../components/CoverArt';
import { tapLight, tapSuccess } from '../utils/haptics';

interface QueueScreenProps {
  onOpenEntry: (entry: Entry) => void;
  onOpenSpin: () => void;
  onOpenComposeWithStatus: (status: EntryStatus) => void;
}

type QueueTab = 'now' | 'want' | 'thinking' | 'pocketed';

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const QueueScreen: React.FC<QueueScreenProps> = ({
  onOpenEntry,
  onOpenSpin,
  onOpenComposeWithStatus,
}) => {
  const {
    theme,
    entries,
    friendPosts,
    friends,
    setEntryStatus,
    togglePocketPost,
    addEntry,
  } = useNook();
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<QueueTab>('want');

  const nowItems = useMemo(
    () => entries.filter((e) => e.status === 'now' && e.kind !== 'quote'),
    [entries]
  );
  const wantItems = useMemo(
    () => entries.filter((e) => e.status === 'want' && e.kind !== 'quote'),
    [entries]
  );
  const thinkingItems = useMemo(
    () => entries.filter((e) => e.status === 'thinking' && e.kind !== 'quote'),
    [entries]
  );
  const pocketedPosts = useMemo(
    () => friendPosts.filter((p) => p.pocketed),
    [friendPosts]
  );

  const tabs: { key: QueueTab; label: string; count: number }[] = [
    { key: 'now', label: 'Now', count: nowItems.length },
    { key: 'want', label: 'Want To', count: wantItems.length },
    { key: 'thinking', label: 'Maybe', count: thinkingItems.length },
    { key: 'pocketed', label: 'Pocketed', count: pocketedPosts.length },
  ];

  const currentItems =
    activeTab === 'now'
      ? nowItems
      : activeTab === 'want'
      ? wantItems
      : activeTab === 'thinking'
      ? thinkingItems
      : [];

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
      {/* Header + Spin a Vibe Button */}
      <View style={styles.headerRow}>
        <View style={{ flex: 1 }}>
          <Text style={[styles.pageTitle, { color: theme.text, fontFamily: SERIF_FONT }]}>
            Future You
          </Text>
          <Text style={[styles.pageSub, { color: theme.textMuted }]}>
            Plan what you want to watch, read, play, or try next
          </Text>
        </View>
      </View>

      {/* Tonight Picker Banner */}
      <Pressable
        onPress={() => {
          tapLight();
          onOpenSpin();
        }}
        style={({ pressed }) => [
          styles.spinBanner,
          {
            backgroundColor: theme.surface,
            borderColor: theme.accent,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={[styles.spinIconCircle, { backgroundColor: theme.accentSoft }]}>
          <Ionicons name="shuffle" size={20} color={theme.accent} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.spinTitle, { color: theme.text }]}>
            Can’t pick what to watch or play tonight?
          </Text>
          <Text style={[styles.spinSub, { color: theme.textMuted }]}>
            Spin a random vibe from your Want To & Thinking About queue
          </Text>
        </View>
        <Ionicons name="chevron-forward" size={18} color={theme.accent} />
      </Pressable>

      {/* Segment Pills */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.segmentScroll}
      >
        {tabs.map((t) => {
          const active = activeTab === t.key;
          return (
            <Pressable
              key={t.key}
              onPress={() => {
                tapLight();
                setActiveTab(t.key);
              }}
              style={[
                styles.segmentPill,
                {
                  backgroundColor: active ? theme.accent : theme.surface,
                  borderColor: active ? theme.accent : theme.surfaceBorder,
                },
              ]}
            >
              <Text
                style={[
                  styles.segmentText,
                  { color: active ? theme.accentText : theme.textMuted },
                ]}
              >
                {t.label}
              </Text>
              <View
                style={[
                  styles.segmentBadge,
                  {
                    backgroundColor: active ? 'rgba(0,0,0,0.18)' : theme.surfaceSoft,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.segmentBadgeText,
                    { color: active ? theme.accentText : theme.textMuted },
                  ]}
                >
                  {t.count}
                </Text>
              </View>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* Pocketed Stash (Private saves from friends without reposting!) */}
      {activeTab === 'pocketed' ? (
        <View style={styles.listGap}>
          <View
            style={[
              styles.infoBanner,
              { backgroundColor: theme.quoteBg, borderColor: theme.quoteBorder },
            ]}
          >
            <Ionicons name="lock-closed-outline" size={15} color={theme.accent} />
            <Text style={[styles.infoBannerText, { color: theme.textMuted }]}>
              Only you can see your Pocketed stash — save things friends share without reposting
              them to your profile.
            </Text>
          </View>

          {pocketedPosts.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
            >
              <Text style={{ fontSize: 28 }}>🫧</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Your private pocket is empty
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Tap “Pocket” on anything in your Friends circle to keep it just for yourself.
              </Text>
            </View>
          ) : (
            pocketedPosts.map((post) => {
              const friend = friends.find((f) => f.id === post.friendId);
              const kindMeta = MEDIA_KINDS[post.kind];
              return (
                <View
                  key={post.id}
                  style={[
                    styles.queueCard,
                    { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
                  ]}
                >
                  <View style={styles.queueCardTop}>
                    <CoverArt
                      kind={post.kind}
                      title={post.title}
                      cover={post.cover}
                      height={74}
                      width={60}
                      compact
                    />
                    <View style={styles.queueInfo}>
                      <Text style={[styles.kickerText, { color: theme.accent }]}>
                        POCKETED FROM {friend?.name.toUpperCase() ?? 'FRIEND'} · {kindMeta.label}
                      </Text>
                      <Text style={[styles.queueTitle, { color: theme.text }]} numberOfLines={1}>
                        {post.title}
                      </Text>
                      <Text style={[styles.queueSub, { color: theme.textMuted }]} numberOfLines={1}>
                        {post.subtitle}
                      </Text>
                      <Text style={[styles.queueNote, { color: theme.textSubtle }]} numberOfLines={2}>
                        {post.review}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.quickActionBar}>
                    <Pressable
                      onPress={() => {
                        tapSuccess();
                        addEntry({
                          kind: post.kind,
                          title: post.title,
                          subtitle: post.subtitle,
                          year: post.year,
                          status: 'want',
                          review: `Pocketed from ${friend?.name ?? 'a friend'} — want to check this out.`,
                          vibeTags: post.vibeTags,
                          boardIds: ['board-future'],
                          cover: post.cover,
                        });
                        togglePocketPost(post.id);
                        setActiveTab('want');
                      }}
                      style={[styles.actionBtn, { backgroundColor: theme.accentSoft }]}
                    >
                      <Ionicons name="add-circle-outline" size={14} color={theme.accent} />
                      <Text style={[styles.actionBtnText, { color: theme.accent }]}>
                        Move to Want To
                      </Text>
                    </Pressable>

                    <Pressable
                      onPress={() => {
                        tapLight();
                        togglePocketPost(post.id);
                      }}
                      style={[styles.actionBtn, { backgroundColor: theme.surfaceSoft }]}
                    >
                      <Text style={[styles.actionBtnText, { color: theme.textMuted }]}>Remove</Text>
                    </Pressable>
                  </View>
                </View>
              );
            })
          )}
        </View>
      ) : (
        <View style={styles.listGap}>
          {currentItems.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
            >
              <Text style={{ fontSize: 28 }}>{STATUS_META[activeTab].emoji}</Text>
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Nothing in “{STATUS_META[activeTab].label}” yet
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                {STATUS_META[activeTab].description} — add movies, shows, albums, books, or games.
              </Text>
              <Pressable
                onPress={() => onOpenComposeWithStatus(activeTab)}
                style={[styles.emptyBtn, { backgroundColor: theme.accent }]}
              >
                <Text style={[styles.emptyBtnText, { color: theme.accentText }]}>
                  + Add to {STATUS_META[activeTab].label}
                </Text>
              </Pressable>
            </View>
          ) : (
            currentItems.map((entry) => {
              const kindMeta = MEDIA_KINDS[entry.kind];
              return (
                <Pressable
                  key={entry.id}
                  onPress={() => {
                    tapLight();
                    onOpenEntry(entry);
                  }}
                  style={[
                    styles.queueCard,
                    { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
                  ]}
                >
                  <View style={styles.queueCardTop}>
                    <CoverArt
                      kind={entry.kind}
                      title={entry.title}
                      cover={entry.cover}
                      height={76}
                      width={62}
                      compact
                    />
                    <View style={styles.queueInfo}>
                      <View style={styles.queueTitleRow}>
                        <Text style={[styles.queueTitle, { color: theme.text }]} numberOfLines={1}>
                          {entry.title}
                        </Text>
                        <View style={[styles.kindPill, { backgroundColor: theme.surfaceSoft }]}>
                          <Text style={[styles.kindPillText, { color: theme.textMuted }]}>
                            {kindMeta.label}
                          </Text>
                        </View>
                      </View>
                      <Text style={[styles.queueSub, { color: theme.textMuted }]} numberOfLines={1}>
                        {entry.subtitle}
                        {entry.year ? ` · ${entry.year}` : ''}
                      </Text>
                      {entry.review ? (
                        <Text
                          style={[styles.queueNote, { color: theme.textSubtle }]}
                          numberOfLines={2}
                        >
                          {entry.review}
                        </Text>
                      ) : null}
                    </View>
                  </View>

                  <View style={styles.quickActionBar}>
                    {activeTab !== 'now' && (
                      <Pressable
                        onPress={() => {
                          tapSuccess();
                          setEntryStatus(entry.id, 'now');
                        }}
                        style={[styles.actionBtn, { backgroundColor: theme.accentSoft }]}
                      >
                        <Ionicons name="play-outline" size={14} color={theme.accent} />
                        <Text style={[styles.actionBtnText, { color: theme.accent }]}>
                          Start Now
                        </Text>
                      </Pressable>
                    )}

                    {activeTab === 'thinking' && (
                      <Pressable
                        onPress={() => {
                          tapLight();
                          setEntryStatus(entry.id, 'want');
                        }}
                        style={[styles.actionBtn, { backgroundColor: theme.surfaceSoft }]}
                      >
                        <Text style={[styles.actionBtnText, { color: theme.text }]}>
                          Move to Want To
                        </Text>
                      </Pressable>
                    )}

                    <Pressable
                      onPress={() => {
                        tapSuccess();
                        setEntryStatus(entry.id, 'past');
                        onOpenEntry({ ...entry, status: 'past' });
                      }}
                      style={[styles.actionBtn, { backgroundColor: theme.surfaceSoft }]}
                    >
                      <Ionicons name="star-outline" size={13} color={theme.text} />
                      <Text style={[styles.actionBtnText, { color: theme.text }]}>
                        Finished & Rate
                      </Text>
                    </Pressable>
                  </View>
                </Pressable>
              );
            })
          )}
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  headerRow: {
    marginBottom: 14,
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
  spinBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  spinIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spinTitle: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  spinSub: {
    fontSize: 12,
    marginTop: 2,
  },
  segmentScroll: {
    gap: 8,
    paddingBottom: 16,
  },
  segmentPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingLeft: 13,
    paddingRight: 8,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  segmentText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  segmentBadge: {
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
  segmentBadgeText: {
    fontSize: 11,
    fontWeight: '800',
  },
  listGap: {
    gap: 12,
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  queueCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 12,
    gap: 11,
  },
  queueCardTop: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center',
  },
  queueInfo: {
    flex: 1,
    gap: 3,
  },
  queueTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  kickerText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  queueTitle: {
    fontSize: 15.5,
    fontWeight: '700',
    flex: 1,
  },
  kindPill: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kindPillText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  queueSub: {
    fontSize: 12,
  },
  queueNote: {
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  quickActionBar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  actionBtnText: {
    fontSize: 12,
    fontWeight: '700',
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
