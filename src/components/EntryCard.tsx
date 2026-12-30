import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Entry } from '../types';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS, STATUS_META } from '../data/vibePresets';
import { CoverArt } from './CoverArt';
import { tapLight } from '../utils/haptics';

interface EntryCardProps {
  entry: Entry;
  variant: 'pinterest' | 'shelf';
  tall?: boolean;
  onPress: (entry: Entry) => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const EntryCard: React.FC<EntryCardProps> = ({ entry, variant, tall = false, onPress }) => {
  const { theme } = useNook();
  const kindMeta = MEDIA_KINDS[entry.kind];
  const statusMeta = STATUS_META[entry.status];

  const handlePress = () => {
    tapLight();
    onPress(entry);
  };

  // Quote / Words card — the "hint of Twitter" inside Pinterest boards!
  if (entry.kind === 'quote') {
    if (variant === 'shelf') {
      return (
        <Pressable
          onPress={handlePress}
          style={({ pressed }) => [
            styles.shelfQuoteCard,
            {
              backgroundColor: theme.quoteBg,
              borderColor: theme.quoteBorder,
              opacity: pressed ? 0.88 : 1,
            },
          ]}
        >
          <View style={styles.quoteTopRow}>
            <View style={[styles.kindChip, { backgroundColor: theme.accentSoft }]}>
              <Text style={[styles.kindChipText, { color: theme.accent }]}>
                {entry.cover.symbol} WORDS
              </Text>
            </View>
            <Text style={[styles.subtitleTiny, { color: theme.textSubtle }]} numberOfLines={1}>
              {entry.subtitle}
            </Text>
          </View>
          <Text
            style={[
              styles.quoteBodyShelf,
              { color: theme.text, fontFamily: SERIF_FONT },
            ]}
            numberOfLines={3}
          >
            {entry.review}
          </Text>
          {entry.vibeTags.length > 0 && (
            <View style={styles.tagRow}>
              {entry.vibeTags.slice(0, 2).map((tag) => (
                <Text key={tag} style={[styles.tinyTag, { color: theme.textMuted }]}>
                  #{tag}
                </Text>
              ))}
            </View>
          )}
        </Pressable>
      );
    }

    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.pinQuoteCard,
          {
            backgroundColor: theme.quoteBg,
            borderColor: theme.quoteBorder,
            opacity: pressed ? 0.9 : 1,
          },
        ]}
      >
        <View style={styles.quoteTopRow}>
          <Text style={{ fontSize: 16 }}>{entry.cover.symbol}</Text>
          <Text style={[styles.quoteHeading, { color: theme.accent }]} numberOfLines={1}>
            {entry.title}
          </Text>
        </View>
        <Text
          style={[
            styles.quoteBodyPin,
            { color: theme.text, fontFamily: SERIF_FONT },
          ]}
          numberOfLines={6}
        >
          {entry.review}
        </Text>
        <View style={styles.quoteFooter}>
          <Text style={[styles.subtitleTiny, { color: theme.textSubtle }]} numberOfLines={1}>
            — {entry.subtitle}
          </Text>
          {entry.echoedFrom ? (
            <Text style={[styles.echoNote, { color: theme.secondaryAccent }]}>
              echoed from {entry.echoedFrom}
            </Text>
          ) : null}
        </View>
      </Pressable>
    );
  }

  // Shelf horizontal row variant
  if (variant === 'shelf') {
    return (
      <Pressable
        onPress={handlePress}
        style={({ pressed }) => [
          styles.shelfRow,
          {
            backgroundColor: theme.surface,
            borderColor: theme.surfaceBorder,
            opacity: pressed ? 0.88 : 1,
          },
        ]}
      >
        <CoverArt
          kind={entry.kind}
          title={entry.title}
          cover={entry.cover}
          height={76}
          width={62}
          compact
        />
        <View style={styles.shelfInfo}>
          <View style={styles.shelfTitleRow}>
            <Text style={[styles.shelfTitle, { color: theme.text }]} numberOfLines={1}>
              {entry.title}
            </Text>
            {entry.score !== undefined ? (
              <View style={[styles.scoreBadge, { backgroundColor: theme.accentSoft }]}>
                <Text style={[styles.scoreText, { color: theme.accent }]}>
                  {entry.score.toFixed(entry.score % 1 === 0 ? 0 : 1)}/10
                </Text>
              </View>
            ) : (
              <View style={[styles.statusBadge, { backgroundColor: theme.surfaceSoft }]}>
                <Text style={[styles.statusBadgeText, { color: theme.textMuted }]}>
                  {statusMeta.shortLabel}
                </Text>
              </View>
            )}
          </View>
          <Text style={[styles.shelfSubtitle, { color: theme.textMuted }]} numberOfLines={1}>
            {kindMeta.label} · {entry.subtitle}
            {entry.year ? ` · ${entry.year}` : ''}
          </Text>
          {entry.review ? (
            <Text style={[styles.shelfReview, { color: theme.textSubtle }]} numberOfLines={2}>
              “{entry.review}”
            </Text>
          ) : null}
          {entry.memoryStamp ? (
            <View style={styles.memoryInline}>
              <Ionicons name="location-outline" size={11} color={theme.secondaryAccent} />
              <Text
                style={[styles.memoryInlineText, { color: theme.secondaryAccent }]}
                numberOfLines={1}
              >
                {entry.memoryStamp}
              </Text>
            </View>
          ) : null}
        </View>
      </Pressable>
    );
  }

  // Pinterest visual card variant
  return (
    <Pressable
      onPress={handlePress}
      style={({ pressed }) => [
        styles.pinCard,
        {
          backgroundColor: theme.surface,
          borderColor: theme.surfaceBorder,
          opacity: pressed ? 0.9 : 1,
        },
      ]}
    >
      <View style={styles.coverWrap}>
        <CoverArt
          kind={entry.kind}
          title={entry.title}
          year={entry.year}
          cover={entry.cover}
          height={tall ? 178 : 142}
        />
        <View style={[styles.floatingKindPill, { backgroundColor: 'rgba(10, 10, 14, 0.65)' }]}>
          <Ionicons name={kindMeta.icon as any} size={11} color="#F7F3F8" />
          <Text style={styles.floatingKindText}>{kindMeta.label}</Text>
        </View>
        {entry.score !== undefined ? (
          <View style={[styles.floatingScorePill, { backgroundColor: theme.accent }]}>
            <Text style={[styles.floatingScoreText, { color: theme.accentText }]}>
              ★ {entry.score.toFixed(entry.score % 1 === 0 ? 0 : 1)}
            </Text>
          </View>
        ) : (
          <View style={[styles.floatingScorePill, { backgroundColor: 'rgba(10, 10, 14, 0.72)' }]}>
            <Text style={[styles.floatingScoreText, { color: '#F4F0F7' }]}>
              {statusMeta.shortLabel}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.pinBody}>
        <Text style={[styles.pinSubtitle, { color: theme.textSubtle }]} numberOfLines={1}>
          {entry.subtitle}
        </Text>
        {entry.review ? (
          <Text style={[styles.pinReview, { color: theme.text }]} numberOfLines={3}>
            {entry.review}
          </Text>
        ) : null}
        {entry.memoryStamp ? (
          <View style={styles.memoryInline}>
            <Ionicons name="sparkles" size={10} color={theme.accent} />
            <Text style={[styles.memoryInlineText, { color: theme.textMuted }]} numberOfLines={1}>
              {entry.memoryStamp}
            </Text>
          </View>
        ) : null}
        {entry.vibeTags.length > 0 && (
          <View style={styles.tagRow}>
            {entry.vibeTags.slice(0, 2).map((tag) => (
              <View key={tag} style={[styles.tagPill, { backgroundColor: theme.surfaceSoft }]}>
                <Text style={[styles.tagPillText, { color: theme.textMuted }]} numberOfLines={1}>
                  {tag}
                </Text>
              </View>
            ))}
          </View>
        )}
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  pinCard: {
    borderRadius: 20,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: 12,
  },
  coverWrap: {
    position: 'relative',
    padding: 6,
    paddingBottom: 0,
  },
  floatingKindPill: {
    position: 'absolute',
    top: 14,
    left: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  floatingKindText: {
    color: '#F7F3F8',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  floatingScorePill: {
    position: 'absolute',
    top: 14,
    right: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  floatingScoreText: {
    fontSize: 10,
    fontWeight: '800',
  },
  pinBody: {
    padding: 11,
    gap: 6,
  },
  pinSubtitle: {
    fontSize: 11,
    fontWeight: '600',
  },
  pinReview: {
    fontSize: 12.5,
    lineHeight: 17.5,
  },
  tagRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 5,
    marginTop: 2,
  },
  tagPill: {
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 999,
  },
  tagPillText: {
    fontSize: 10,
    fontWeight: '600',
  },
  pinQuoteCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 14,
    marginBottom: 12,
    gap: 10,
  },
  shelfQuoteCard: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 10,
    gap: 8,
  },
  quoteTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  quoteHeading: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    flex: 1,
  },
  quoteBodyPin: {
    fontSize: 14.5,
    lineHeight: 21,
    fontStyle: 'italic',
  },
  quoteBodyShelf: {
    fontSize: 14.5,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  quoteFooter: {
    gap: 3,
  },
  subtitleTiny: {
    fontSize: 11,
    fontWeight: '500',
  },
  echoNote: {
    fontSize: 10,
    fontWeight: '600',
  },
  kindChip: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  kindChipText: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  tinyTag: {
    fontSize: 11,
    fontWeight: '500',
  },
  shelfRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 10,
  },
  shelfInfo: {
    flex: 1,
    gap: 3,
  },
  shelfTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  shelfTitle: {
    fontSize: 15,
    fontWeight: '700',
    flex: 1,
  },
  scoreBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  scoreText: {
    fontSize: 11,
    fontWeight: '800',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 10.5,
    fontWeight: '700',
  },
  shelfSubtitle: {
    fontSize: 12,
    fontWeight: '500',
  },
  shelfReview: {
    fontSize: 12.5,
    lineHeight: 17,
    marginTop: 2,
  },
  memoryInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  memoryInlineText: {
    fontSize: 11,
    fontWeight: '500',
    flex: 1,
  },
});
