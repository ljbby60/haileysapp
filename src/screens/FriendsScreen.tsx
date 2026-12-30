import React, { useMemo, useState } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS, QUIET_VIBES } from '../data/vibePresets';
import { CoverArt } from '../components/CoverArt';
import { tapLight, tapMedium, tapSuccess } from '../utils/haptics';

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const FriendsScreen: React.FC = () => {
  const { theme, friends, friendPosts, sendQuietVibe, togglePocketPost, echoFriendPost } =
    useNook();
  const insets = useSafeAreaInsets();
  const [selectedFriendId, setSelectedFriendId] = useState<string | null>(null);
  const [openPickerPostId, setOpenPickerPostId] = useState<string | null>(null);

  const visiblePosts = useMemo(() => {
    if (!selectedFriendId) return friendPosts;
    return friendPosts.filter((p) => p.friendId === selectedFriendId);
  }, [friendPosts, selectedFriendId]);

  const activeFriend = useMemo(
    () => friends.find((f) => f.id === selectedFriendId),
    [friends, selectedFriendId]
  );

  return (
    <ScrollView
      style={[styles.screen, { backgroundColor: theme.bg }]}
      contentContainerStyle={{
        paddingTop: Math.max(insets.top + 16, 24),
        paddingBottom: 120,
      }}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.header}>
        <Text style={[styles.pageTitle, { color: theme.text, fontFamily: SERIF_FONT }]}>
          Close Circle
        </Text>
        <Text style={[styles.pageSub, { color: theme.textMuted }]}>
          {friends.length} friends · no follower counts · no public likes
        </Text>
      </View>

      {/* Cozy Quiet-Vibe Philosophy Note */}
      <View style={{ paddingHorizontal: 18, marginBottom: 14 }}>
        <View
          style={[
            styles.notePill,
            { backgroundColor: theme.quoteBg, borderColor: theme.quoteBorder },
          ]}
        >
          <Text style={{ fontSize: 15 }}>🤍</Text>
          <Text style={[styles.noteText, { color: theme.textMuted }]}>
            Send a <Text style={{ color: theme.text, fontWeight: '700' }}>Quiet Vibe</Text> (only
            your friend sees it — zero counters) or{' '}
            <Text style={{ color: theme.text, fontWeight: '700' }}>Pocket</Text> privately without
            reposting.
          </Text>
        </View>
      </View>

      {/* Friends Strip with Shared Taste Overlap */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.friendsScroll}
      >
        <Pressable
          onPress={() => {
            tapLight();
            setSelectedFriendId(null);
          }}
          style={[
            styles.allFriendsPill,
            {
              backgroundColor: selectedFriendId === null ? theme.accent : theme.surface,
              borderColor: selectedFriendId === null ? theme.accent : theme.surfaceBorder,
            },
          ]}
        >
          <Text style={{ fontSize: 18 }}>✦</Text>
          <Text
            style={[
              styles.friendCardName,
              { color: selectedFriendId === null ? theme.accentText : theme.text },
            ]}
          >
            All Friends
          </Text>
          <Text
            style={[
              styles.friendCardTiny,
              { color: selectedFriendId === null ? theme.accentText : theme.textMuted },
            ]}
          >
            chronological
          </Text>
        </Pressable>

        {friends.map((friend) => {
          const isSelected = selectedFriendId === friend.id;
          return (
            <Pressable
              key={friend.id}
              onPress={() => {
                tapLight();
                setSelectedFriendId(isSelected ? null : friend.id);
              }}
              style={[
                styles.friendCard,
                {
                  backgroundColor: theme.surface,
                  borderColor: isSelected ? theme.accent : theme.surfaceBorder,
                },
              ]}
            >
              <View style={styles.friendTopRow}>
                <LinearGradient colors={friend.avatarColors} style={styles.friendAvatar}>
                  <Text style={{ fontSize: 16 }}>{friend.avatarEmoji}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <Text style={[styles.friendCardName, { color: theme.text }]}>{friend.name}</Text>
                  <Text style={[styles.friendCardTiny, { color: theme.textSubtle }]}>
                    {friend.overlapCount} shared vibes
                  </Text>
                </View>
              </View>
              <Text style={[styles.friendEra, { color: theme.accent }]} numberOfLines={1}>
                {friend.era}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {activeFriend && (
        <View style={{ paddingHorizontal: 18, marginBottom: 14 }}>
          <View
            style={[
              styles.overlapCard,
              { backgroundColor: theme.accentSoft, borderColor: theme.quoteBorder },
            ]}
          >
            <Ionicons name="sparkles" size={15} color={theme.accent} />
            <Text style={[styles.overlapText, { color: theme.text }]}>
              <Text style={{ fontWeight: '700' }}>Taste overlap with {activeFriend.name}:</Text>{' '}
              {activeFriend.sharedTasteNote}
            </Text>
          </View>
        </View>
      )}

      {/* Friends Feed */}
      <View style={styles.feedList}>
        {visiblePosts.map((post) => {
          const friend = friends.find((f) => f.id === post.friendId)!;
          const kindMeta = MEDIA_KINDS[post.kind];
          const sentVibeObj = QUIET_VIBES.find((v) => v.id === post.sentVibe);
          const pickerOpen = openPickerPostId === post.id;

          return (
            <View
              key={post.id}
              style={[
                styles.postCard,
                { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
              ]}
            >
              {/* Friend Author Header */}
              <View style={styles.postAuthorRow}>
                <LinearGradient colors={friend.avatarColors} style={styles.smallAvatar}>
                  <Text style={{ fontSize: 15 }}>{friend.avatarEmoji}</Text>
                </LinearGradient>
                <View style={{ flex: 1 }}>
                  <View style={styles.authorNameRow}>
                    <Text style={[styles.authorName, { color: theme.text }]}>{friend.name}</Text>
                    <Text style={[styles.authorHandle, { color: theme.textSubtle }]}>
                      {friend.handle}
                    </Text>
                  </View>
                  <Text style={[styles.postedAgo, { color: theme.textSubtle }]}>
                    {post.kind === 'quote' ? 'dropped words' : `logged a ${kindMeta.label.toLowerCase()}`}{' '}
                    · {post.postedAgo}
                  </Text>
                </View>

                {post.score !== undefined && (
                  <View style={[styles.scoreBadge, { backgroundColor: theme.accentSoft }]}>
                    <Text style={[styles.scoreText, { color: theme.accent }]}>
                      ★ {post.score.toFixed(post.score % 1 === 0 ? 0 : 1)}/10
                    </Text>
                  </View>
                )}
              </View>

              {/* Post Body: Quote Card or Media Diary Card */}
              {post.kind === 'quote' ? (
                <View
                  style={[
                    styles.quoteBox,
                    { backgroundColor: theme.quoteBg, borderColor: theme.quoteBorder },
                  ]}
                >
                  <Text
                    style={[styles.quoteBody, { color: theme.text, fontFamily: SERIF_FONT }]}
                  >
                    “{post.review}”
                  </Text>
                  <Text style={[styles.quoteAttrib, { color: theme.textSubtle }]}>
                    — {post.title}
                  </Text>
                </View>
              ) : (
                <View style={styles.mediaPostBody}>
                  <CoverArt
                    kind={post.kind}
                    title={post.title}
                    year={post.year}
                    cover={post.cover}
                    height={102}
                    width={80}
                    compact
                  />
                  <View style={styles.mediaPostInfo}>
                    <Text style={[styles.mediaTitle, { color: theme.text }]} numberOfLines={2}>
                      {post.title}
                      {post.year ? ` (${post.year})` : ''}
                    </Text>
                    <Text style={[styles.mediaSub, { color: theme.textSubtle }]} numberOfLines={1}>
                      {kindMeta.label} · {post.subtitle}
                    </Text>
                    <Text style={[styles.mediaReview, { color: theme.text }]}>
                      {post.review}
                    </Text>
                    {post.memoryStamp ? (
                      <View style={styles.memoryRow}>
                        <Ionicons name="location-outline" size={12} color={theme.secondaryAccent} />
                        <Text
                          style={[styles.memoryText, { color: theme.secondaryAccent }]}
                          numberOfLines={2}
                        >
                          {post.memoryStamp}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              )}

              {/* Vibe Tags */}
              {post.vibeTags.length > 0 && (
                <View style={styles.tagRow}>
                  {post.vibeTags.map((tag) => (
                    <View key={tag} style={[styles.tagPill, { backgroundColor: theme.surfaceSoft }]}>
                      <Text style={[styles.tagText, { color: theme.textMuted }]}>#{tag}</Text>
                    </View>
                  ))}
                </View>
              )}

              {/* Quiet Vibe Tray (expandable, private — NO public counts!) */}
              {pickerOpen && (
                <View
                  style={[
                    styles.vibeTray,
                    { backgroundColor: theme.bgElevated, borderColor: theme.surfaceBorder },
                  ]}
                >
                  {QUIET_VIBES.map((v) => {
                    const selected = post.sentVibe === v.id;
                    return (
                      <Pressable
                        key={v.id}
                        onPress={() => {
                          tapMedium();
                          sendQuietVibe(post.id, v.id);
                          setOpenPickerPostId(null);
                        }}
                        style={[
                          styles.vibeOption,
                          selected && { backgroundColor: theme.accentSoft },
                        ]}
                      >
                        <Text style={{ fontSize: 18 }}>{v.emoji}</Text>
                        <Text style={[styles.vibeOptionLabel, { color: theme.textMuted }]}>
                          {v.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}

              {/* Signature Anti-Clout Action Row */}
              <View style={[styles.actionRow, { borderTopColor: theme.surfaceBorder }]}>
                <Pressable
                  onPress={() => {
                    tapLight();
                    setOpenPickerPostId(pickerOpen ? null : post.id);
                  }}
                  style={[
                    styles.postActionBtn,
                    sentVibeObj && { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Text style={{ fontSize: 14 }}>{sentVibeObj ? sentVibeObj.emoji : '🤍'}</Text>
                  <Text
                    style={[
                      styles.postActionLabel,
                      { color: sentVibeObj ? theme.accent : theme.textMuted },
                    ]}
                  >
                    {sentVibeObj ? sentVibeObj.sentNote : 'Quiet Vibe'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    tapLight();
                    togglePocketPost(post.id);
                  }}
                  style={[
                    styles.postActionBtn,
                    post.pocketed && { backgroundColor: theme.accentSoft },
                  ]}
                >
                  <Ionicons
                    name={post.pocketed ? 'bookmark' : 'bookmark-outline'}
                    size={15}
                    color={post.pocketed ? theme.accent : theme.textMuted}
                  />
                  <Text
                    style={[
                      styles.postActionLabel,
                      { color: post.pocketed ? theme.accent : theme.textMuted },
                    ]}
                  >
                    {post.pocketed ? 'Pocketed' : 'Pocket'}
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    if (post.echoed) return;
                    tapSuccess();
                    echoFriendPost(post.id);
                  }}
                  style={[
                    styles.postActionBtn,
                    post.echoed && { backgroundColor: theme.surfaceSoft },
                  ]}
                >
                  <Ionicons
                    name={post.echoed ? 'checkmark-done' : 'repeat-outline'}
                    size={15}
                    color={post.echoed ? theme.secondaryAccent : theme.textMuted}
                  />
                  <Text
                    style={[
                      styles.postActionLabel,
                      { color: post.echoed ? theme.secondaryAccent : theme.textMuted },
                    ]}
                  >
                    {post.echoed ? 'On Nook' : 'Echo'}
                  </Text>
                </Pressable>
              </View>
            </View>
          );
        })}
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
  notePill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    padding: 12,
    borderRadius: 16,
    borderWidth: 1,
  },
  noteText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 17,
  },
  friendsScroll: {
    paddingHorizontal: 18,
    gap: 10,
    paddingBottom: 16,
  },
  allFriendsPill: {
    width: 112,
    borderRadius: 18,
    borderWidth: 1,
    padding: 12,
    justifyContent: 'space-between',
    gap: 4,
  },
  friendCard: {
    width: 172,
    borderRadius: 18,
    borderWidth: 1,
    padding: 11,
    gap: 8,
  },
  friendTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },
  friendAvatar: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },
  friendCardName: {
    fontSize: 14,
    fontWeight: '700',
  },
  friendCardTiny: {
    fontSize: 11,
  },
  friendEra: {
    fontSize: 11.5,
    fontWeight: '600',
  },
  overlapCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 11,
    borderRadius: 14,
    borderWidth: 1,
  },
  overlapText: {
    fontSize: 12.5,
    flex: 1,
    lineHeight: 17,
  },
  feedList: {
    paddingHorizontal: 18,
    gap: 14,
  },
  postCard: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  postAuthorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  smallAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  authorNameRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
  },
  authorName: {
    fontSize: 14.5,
    fontWeight: '700',
  },
  authorHandle: {
    fontSize: 12,
  },
  postedAgo: {
    fontSize: 11.5,
    marginTop: 1,
  },
  scoreBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  scoreText: {
    fontSize: 11.5,
    fontWeight: '800',
  },
  quoteBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 8,
  },
  quoteBody: {
    fontSize: 15.5,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  quoteAttrib: {
    fontSize: 12,
  },
  mediaPostBody: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'flex-start',
  },
  mediaPostInfo: {
    flex: 1,
    gap: 4,
  },
  mediaTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  mediaSub: {
    fontSize: 12,
  },
  mediaReview: {
    fontSize: 13.5,
    lineHeight: 19,
    marginTop: 3,
  },
  memoryRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 4,
    marginTop: 4,
  },
  memoryText: {
    fontSize: 11.5,
    lineHeight: 16,
    flex: 1,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  tagPill: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: {
    fontSize: 11,
    fontWeight: '600',
  },
  vibeTray: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderRadius: 16,
    borderWidth: 1,
    padding: 6,
  },
  vibeOption: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 6,
    borderRadius: 12,
    gap: 2,
  },
  vibeOptionLabel: {
    fontSize: 9.5,
    fontWeight: '600',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    paddingTop: 10,
    borderTopWidth: 1,
  },
  postActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
  },
  postActionLabel: {
    fontSize: 12,
    fontWeight: '700',
  },
});
