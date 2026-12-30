import React, { useEffect, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Entry, EntryStatus } from '../types';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS, STATUS_META, VIBE_TAG_SUGGESTIONS } from '../data/vibePresets';
import { CoverArt } from './CoverArt';
import { tapLight, tapSuccess } from '../utils/haptics';

interface EntryDetailModalProps {
  entryId: string | null;
  onClose: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const STATUS_LIST: EntryStatus[] = ['now', 'want', 'thinking', 'past'];

export const EntryDetailModal: React.FC<EntryDetailModalProps> = ({ entryId, onClose }) => {
  const {
    theme,
    entries,
    boards,
    profile,
    updateEntry,
    deleteEntry,
    toggleEntryBoard,
    updateProfile,
  } = useNook();

  const entry: Entry | undefined = entries.find((e) => e.id === entryId);

  const [reviewDraft, setReviewDraft] = useState('');
  const [memoryDraft, setMemoryDraft] = useState('');
  const [scoreDraft, setScoreDraft] = useState<number | undefined>(undefined);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    if (entry) {
      setReviewDraft(entry.review);
      setMemoryDraft(entry.memoryStamp ?? '');
      setScoreDraft(entry.score);
      setDirty(false);
    }
  }, [entry?.id]);

  if (!entry) return null;

  const kindMeta = MEDIA_KINDS[entry.kind];
  const isPinned = profile.pinnedEntryId === entry.id;

  const handleSave = () => {
    tapSuccess();
    updateEntry(entry.id, {
      review: reviewDraft.trim(),
      memoryStamp: memoryDraft.trim() || undefined,
      score: scoreDraft,
    });
    setDirty(false);
  };

  const adjustScore = (delta: number) => {
    tapLight();
    const base = scoreDraft ?? 8;
    const next = Math.min(10, Math.max(1, Math.round((base + delta) * 2) / 2));
    setScoreDraft(next);
    setDirty(true);
  };

  const toggleTag = (tag: string) => {
    tapLight();
    const exists = entry.vibeTags.includes(tag);
    updateEntry(entry.id, {
      vibeTags: exists ? entry.vibeTags.filter((t) => t !== tag) : [...entry.vibeTags, tag],
    });
  };

  return (
    <Modal visible={!!entryId} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.bgElevated }]}>
          {/* Top Bar */}
          <View style={[styles.topBar, { borderBottomColor: theme.surfaceBorder }]}>
            <Pressable onPress={onClose} style={styles.topBtn}>
              <Ionicons name="close" size={22} color={theme.text} />
            </Pressable>

            <Text style={[styles.topLabel, { color: theme.textMuted }]}>
              {entry.kind === 'quote' ? 'WORDS & QUOTE' : `${kindMeta.label.toUpperCase()} DIARY`}
            </Text>

            {dirty ? (
              <Pressable
                onPress={handleSave}
                style={[styles.saveChip, { backgroundColor: theme.accent }]}
              >
                <Text style={[styles.saveChipText, { color: theme.accentText }]}>Save</Text>
              </Pressable>
            ) : (
              <Pressable
                onPress={() => {
                  tapLight();
                  updateProfile({ pinnedEntryId: isPinned ? undefined : entry.id });
                }}
                style={[
                  styles.pinChip,
                  { backgroundColor: isPinned ? theme.accentSoft : theme.surfaceSoft },
                ]}
              >
                <Ionicons
                  name={isPinned ? 'pin' : 'pin-outline'}
                  size={14}
                  color={isPinned ? theme.accent : theme.textMuted}
                />
                <Text
                  style={[
                    styles.pinChipText,
                    { color: isPinned ? theme.accent : theme.textMuted },
                  ]}
                >
                  {isPinned ? 'Pinned' : 'Pin'}
                </Text>
              </Pressable>
            )}
          </View>

          <ScrollView
            contentContainerStyle={styles.scrollBody}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Cover & Meta */}
            {entry.kind !== 'quote' ? (
              <View style={styles.heroRow}>
                <CoverArt
                  kind={entry.kind}
                  title={entry.title}
                  year={entry.year}
                  cover={entry.cover}
                  height={150}
                  width={114}
                />
                <View style={styles.heroMeta}>
                  <Text style={[styles.heroTitle, { color: theme.text, fontFamily: SERIF_FONT }]}>
                    {entry.title}
                  </Text>
                  <Text style={[styles.heroSub, { color: theme.textMuted }]}>
                    {entry.subtitle}
                    {entry.year ? ` · ${entry.year}` : ''}
                  </Text>

                  {/* Score Control */}
                  <View
                    style={[
                      styles.scoreBox,
                      { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
                    ]}
                  >
                    <Text style={[styles.scoreCaption, { color: theme.textSubtle }]}>
                      YOUR SCORE
                    </Text>
                    <View style={styles.scoreRow}>
                      <Pressable
                        onPress={() => adjustScore(-0.5)}
                        style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
                      >
                        <Ionicons name="remove" size={16} color={theme.text} />
                      </Pressable>
                      <Text style={[styles.scoreValue, { color: theme.accent }]}>
                        {scoreDraft !== undefined
                          ? `${scoreDraft.toFixed(scoreDraft % 1 === 0 ? 0 : 1)} / 10`
                          : 'Unrated'}
                      </Text>
                      <Pressable
                        onPress={() => adjustScore(0.5)}
                        style={[styles.stepBtn, { backgroundColor: theme.surfaceSoft }]}
                      >
                        <Ionicons name="add" size={16} color={theme.text} />
                      </Pressable>
                    </View>
                  </View>
                </View>
              </View>
            ) : (
              <View
                style={[
                  styles.quoteHero,
                  { backgroundColor: theme.quoteBg, borderColor: theme.quoteBorder },
                ]}
              >
                <Text style={{ fontSize: 22 }}>{entry.cover.symbol}</Text>
                <Text style={[styles.quoteHeroTitle, { color: theme.accent }]}>{entry.title}</Text>
                <Text style={[styles.quoteHeroSub, { color: theme.textSubtle }]}>
                  {entry.subtitle}
                </Text>
              </View>
            )}

            {/* Status Switcher */}
            {entry.kind !== 'quote' && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>TIMELINE</Text>
                <View style={styles.chipWrap}>
                  {STATUS_LIST.map((st) => {
                    const active = entry.status === st;
                    return (
                      <Pressable
                        key={st}
                        onPress={() => {
                          tapLight();
                          updateEntry(entry.id, { status: st });
                        }}
                        style={[
                          styles.statusChip,
                          {
                            backgroundColor: active ? theme.accent : theme.surface,
                            borderColor: active ? theme.accent : theme.surfaceBorder,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusChipText,
                            { color: active ? theme.accentText : theme.textMuted },
                          ]}
                        >
                          {STATUS_META[st].emoji} {STATUS_META[st].label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>
            )}

            {/* Personal Diary Note / Review */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                {entry.kind === 'quote' ? 'THE WORDS' : 'MY PERSONAL REVIEW / NOTE'}
              </Text>
              <TextInput
                value={reviewDraft}
                onChangeText={(txt) => {
                  setReviewDraft(txt);
                  setDirty(true);
                }}
                multiline
                placeholder="Write a note for future you..."
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.textArea,
                  {
                    backgroundColor: theme.surface,
                    borderColor: theme.surfaceBorder,
                    color: theme.text,
                  },
                ]}
              />
            </View>

            {/* Memory Stamp ("where / when I first watched it") */}
            {entry.kind !== 'quote' && (
              <View style={styles.section}>
                <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                  MEMORY STAMP (WHERE / WHEN YOU FIRST EXPERIENCED IT)
                </Text>
                <TextInput
                  value={memoryDraft}
                  onChangeText={(txt) => {
                    setMemoryDraft(txt);
                    setDirty(true);
                  }}
                  placeholder="e.g. Sleepover at Maya's, rainy Friday night..."
                  placeholderTextColor={theme.textSubtle}
                  style={[
                    styles.inputLine,
                    {
                      backgroundColor: theme.surface,
                      borderColor: theme.surfaceBorder,
                      color: theme.text,
                    },
                  ]}
                />
              </View>
            )}

            {/* Boards Assignment */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>
                BOARDS & SHELVES
              </Text>
              <View style={styles.chipWrap}>
                {boards.map((board) => {
                  const selected = entry.boardIds.includes(board.id);
                  return (
                    <Pressable
                      key={board.id}
                      onPress={() => {
                        tapLight();
                        toggleEntryBoard(entry.id, board.id);
                      }}
                      style={[
                        styles.boardChip,
                        {
                          backgroundColor: selected ? theme.accentSoft : theme.surface,
                          borderColor: selected ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 13 }}>{board.emoji}</Text>
                      <Text
                        style={[
                          styles.boardChipText,
                          { color: selected ? theme.accent : theme.textMuted },
                        ]}
                      >
                        {board.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Vibe Tags */}
            <View style={styles.section}>
              <Text style={[styles.sectionLabel, { color: theme.textMuted }]}>VIBE TAGS</Text>
              <View style={styles.chipWrap}>
                {VIBE_TAG_SUGGESTIONS.map((tag) => {
                  const active = entry.vibeTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      style={[
                        styles.tagChip,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagChipText,
                          { color: active ? theme.accent : theme.textMuted },
                        ]}
                      >
                        #{tag}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Save / Delete Footer */}
            <View style={styles.footerActions}>
              {dirty && (
                <Pressable
                  onPress={handleSave}
                  style={[styles.primarySaveBtn, { backgroundColor: theme.accent }]}
                >
                  <Text style={[styles.primarySaveText, { color: theme.accentText }]}>
                    Save Diary Changes
                  </Text>
                </Pressable>
              )}

              <Pressable
                onPress={() => {
                  tapLight();
                  deleteEntry(entry.id);
                  onClose();
                }}
                style={[styles.deleteBtn, { borderColor: theme.surfaceBorder }]}
              >
                <Ionicons name="trash-outline" size={15} color="#E06C75" />
                <Text style={styles.deleteText}>Remove from my nook</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.62)',
    justifyContent: 'flex-end',
  },
  sheet: {
    maxHeight: '90%',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: 'hidden',
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  topBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topLabel: {
    fontSize: 11.5,
    fontWeight: '800',
    letterSpacing: 1,
  },
  saveChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  saveChipText: {
    fontSize: 12.5,
    fontWeight: '800',
  },
  pinChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  pinChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scrollBody: {
    padding: 18,
    paddingBottom: 38,
    gap: 18,
  },
  heroRow: {
    flexDirection: 'row',
    gap: 14,
    alignItems: 'flex-start',
  },
  heroMeta: {
    flex: 1,
    gap: 6,
  },
  heroTitle: {
    fontSize: 22,
    fontWeight: '700',
    lineHeight: 26,
  },
  heroSub: {
    fontSize: 13,
  },
  scoreBox: {
    marginTop: 6,
    padding: 10,
    borderRadius: 16,
    borderWidth: 1,
    gap: 6,
  },
  scoreCaption: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  stepBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 17,
    fontWeight: '800',
  },
  quoteHero: {
    padding: 16,
    borderRadius: 18,
    borderWidth: 1,
    alignItems: 'center',
    gap: 4,
  },
  quoteHeroTitle: {
    fontSize: 13,
    fontWeight: '800',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
  },
  quoteHeroSub: {
    fontSize: 12,
  },
  section: {
    gap: 8,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  statusChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  textArea: {
    minHeight: 92,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  inputLine: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  boardChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  boardChipText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  tagChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
  },
  tagChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  footerActions: {
    gap: 10,
    marginTop: 6,
  },
  primarySaveBtn: {
    height: 48,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primarySaveText: {
    fontSize: 14.5,
    fontWeight: '800',
  },
  deleteBtn: {
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  deleteText: {
    color: '#E06C75',
    fontSize: 13,
    fontWeight: '700',
  },
});
