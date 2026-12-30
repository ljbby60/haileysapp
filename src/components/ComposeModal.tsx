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
import { EntryStatus, MediaKind } from '../types';
import { useNook } from '../store/NookContext';
import {
  COVER_PALETTES,
  MEDIA_KINDS,
  STATUS_META,
  VIBE_TAG_SUGGESTIONS,
} from '../data/vibePresets';
import { tapLight, tapSuccess } from '../utils/haptics';

interface ComposeModalProps {
  visible: boolean;
  defaultKind?: MediaKind;
  defaultStatus?: EntryStatus;
  defaultBoardId?: string;
  onClose: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const KIND_LIST: MediaKind[] = ['movie', 'show', 'music', 'book', 'game', 'quote'];
const STATUS_LIST: EntryStatus[] = ['now', 'want', 'thinking', 'past'];
const SYMBOL_CHOICES = ['🌲', '💿', '🕯️', '☕', '🎀', '🌙', '📖', '🕹️', '🌊', '✨', '🍒', '🎞️'];

export const ComposeModal: React.FC<ComposeModalProps> = ({
  visible,
  defaultKind = 'movie',
  defaultStatus = 'past',
  defaultBoardId,
  onClose,
}) => {
  const { theme, boards, addEntry } = useNook();

  const [kind, setKind] = useState<MediaKind>(defaultKind);
  const [status, setStatus] = useState<EntryStatus>(defaultStatus);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [year, setYear] = useState('');
  const [score, setScore] = useState<number | undefined>(9);
  const [review, setReview] = useState('');
  const [memoryStamp, setMemoryStamp] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedBoards, setSelectedBoards] = useState<string[]>([]);
  const [paletteIdx, setPaletteIdx] = useState(0);
  const [symbol, setSymbol] = useState('✨');

  useEffect(() => {
    if (visible) {
      setKind(defaultKind);
      setStatus(defaultStatus);
      setTitle('');
      setSubtitle('');
      setYear('');
      setScore(defaultKind === 'quote' || defaultStatus === 'want' || defaultStatus === 'thinking' ? undefined : 9);
      setReview('');
      setMemoryStamp('');
      setSelectedTags([]);
      setSelectedBoards(defaultBoardId ? [defaultBoardId] : []);
      setPaletteIdx(0);
      setSymbol(defaultKind === 'quote' ? '🕯️' : '✨');
    }
  }, [visible, defaultKind, defaultStatus, defaultBoardId]);

  const isQuote = kind === 'quote';
  const kindMeta = MEDIA_KINDS[kind];
  const canSubmit = isQuote ? review.trim().length > 0 : title.trim().length > 0;

  const toggleTag = (tag: string) => {
    tapLight();
    setSelectedTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const toggleBoard = (boardId: string) => {
    tapLight();
    setSelectedBoards((prev) =>
      prev.includes(boardId) ? prev.filter((id) => id !== boardId) : [...prev, boardId]
    );
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    tapSuccess();
    const palette = COVER_PALETTES[paletteIdx] ?? COVER_PALETTES[0];
    addEntry({
      kind,
      title: isQuote ? title.trim() || 'stray thought' : title.trim(),
      subtitle: subtitle.trim() || (isQuote ? 'note to self' : kindMeta.label),
      year: year.trim() || undefined,
      status: isQuote ? 'now' : status,
      score: isQuote ? undefined : score,
      review: review.trim(),
      memoryStamp: isQuote ? undefined : memoryStamp.trim() || undefined,
      vibeTags: selectedTags,
      boardIds:
        selectedBoards.length > 0
          ? selectedBoards
          : isQuote
          ? ['board-quotes']
          : status === 'want' || status === 'thinking'
          ? ['board-future']
          : ['board-comfort'],
      cover: {
        colors: palette.colors,
        accent: palette.accent,
        symbol,
      },
    });
    onClose();
  };

  return (
    <Modal visible={visible} animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={[styles.sheet, { backgroundColor: theme.bgElevated }]}>
          <View style={[styles.topBar, { borderBottomColor: theme.surfaceBorder }]}>
            <Pressable onPress={onClose} style={styles.closeBtn}>
              <Ionicons name="close" size={22} color={theme.text} />
            </Pressable>
            <Text style={[styles.headerTitle, { color: theme.text, fontFamily: SERIF_FONT }]}>
              {isQuote ? 'Drop Words' : 'Add to Your Nook'}
            </Text>
            <Pressable
              onPress={handleSubmit}
              disabled={!canSubmit}
              style={[
                styles.postChip,
                {
                  backgroundColor: canSubmit ? theme.accent : theme.surfaceSoft,
                },
              ]}
            >
              <Text
                style={[
                  styles.postChipText,
                  { color: canSubmit ? theme.accentText : theme.textSubtle },
                ]}
              >
                Save
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Kind Selector */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>WHAT IS IT?</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                {KIND_LIST.map((k) => {
                  const active = kind === k;
                  return (
                    <Pressable
                      key={k}
                      onPress={() => {
                        tapLight();
                        setKind(k);
                        if (k === 'quote') setScore(undefined);
                      }}
                      style={[
                        styles.kindPill,
                        {
                          backgroundColor: active ? theme.accent : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        name={MEDIA_KINDS[k].icon as any}
                        size={14}
                        color={active ? theme.accentText : theme.textMuted}
                      />
                      <Text
                        style={[
                          styles.kindPillText,
                          { color: active ? theme.accentText : theme.textMuted },
                        ]}
                      >
                        {MEDIA_KINDS[k].label}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {isQuote ? (
              <>
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>
                    QUOTE, LYRIC, OR THOUGHT
                  </Text>
                  <TextInput
                    value={review}
                    onChangeText={setReview}
                    multiline
                    placeholder="Write whatever's living rent-free in your head..."
                    placeholderTextColor={theme.textSubtle}
                    style={[
                      styles.quoteInput,
                      {
                        backgroundColor: theme.quoteBg,
                        borderColor: theme.quoteBorder,
                        color: theme.text,
                        fontFamily: SERIF_FONT,
                      },
                    ]}
                  />
                </View>

                <View style={styles.twoColRow}>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={[styles.label, { color: theme.textMuted }]}>TITLE (OPTIONAL)</Text>
                    <TextInput
                      value={title}
                      onChangeText={setTitle}
                      placeholder="e.g. 2am note"
                      placeholderTextColor={theme.textSubtle}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.surfaceBorder,
                          color: theme.text,
                        },
                      ]}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={[styles.label, { color: theme.textMuted }]}>FROM / CONTEXT</Text>
                    <TextInput
                      value={subtitle}
                      onChangeText={setSubtitle}
                      placeholder="e.g. overheard, lyric"
                      placeholderTextColor={theme.textSubtle}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.surfaceBorder,
                          color: theme.text,
                        },
                      ]}
                    />
                  </View>
                </View>
              </>
            ) : (
              <>
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>TITLE</Text>
                  <TextInput
                    value={title}
                    onChangeText={setTitle}
                    placeholder={`Name of the ${kindMeta.label.toLowerCase()}...`}
                    placeholderTextColor={theme.textSubtle}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.surfaceBorder,
                        color: theme.text,
                      },
                    ]}
                  />
                </View>

                <View style={styles.twoColRow}>
                  <View style={{ flex: 2, gap: 6 }}>
                    <Text style={[styles.label, { color: theme.textMuted }]}>CREATOR / ARTIST</Text>
                    <TextInput
                      value={subtitle}
                      onChangeText={setSubtitle}
                      placeholder={kindMeta.subtitlePlaceholder}
                      placeholderTextColor={theme.textSubtle}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.surfaceBorder,
                          color: theme.text,
                        },
                      ]}
                    />
                  </View>
                  <View style={{ flex: 1, gap: 6 }}>
                    <Text style={[styles.label, { color: theme.textMuted }]}>YEAR</Text>
                    <TextInput
                      value={year}
                      onChangeText={setYear}
                      placeholder="2008"
                      keyboardType="number-pad"
                      maxLength={4}
                      placeholderTextColor={theme.textSubtle}
                      style={[
                        styles.input,
                        {
                          backgroundColor: theme.surface,
                          borderColor: theme.surfaceBorder,
                          color: theme.text,
                        },
                      ]}
                    />
                  </View>
                </View>

                {/* Status */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>WHERE DOES IT GO?</Text>
                  <View style={styles.wrapRow}>
                    {STATUS_LIST.map((st) => {
                      const active = status === st;
                      return (
                        <Pressable
                          key={st}
                          onPress={() => {
                            tapLight();
                            setStatus(st);
                            if (st === 'want' || st === 'thinking') setScore(undefined);
                            else if (score === undefined) setScore(9);
                          }}
                          style={[
                            styles.smallChip,
                            {
                              backgroundColor: active ? theme.accent : theme.surface,
                              borderColor: active ? theme.accent : theme.surfaceBorder,
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.smallChipText,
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

                {/* Optional Score */}
                <View style={styles.section}>
                  <View style={styles.labelRow}>
                    <Text style={[styles.label, { color: theme.textMuted }]}>SCORE (OUT OF 10)</Text>
                    <Pressable
                      onPress={() => {
                        tapLight();
                        setScore(score === undefined ? 9 : undefined);
                      }}
                    >
                      <Text style={[styles.clearScoreText, { color: theme.accent }]}>
                        {score === undefined ? '+ Add rating' : 'Clear rating'}
                      </Text>
                    </Pressable>
                  </View>
                  {score !== undefined && (
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                      {[5, 6, 7, 7.5, 8, 8.5, 9, 9.5, 10].map((val) => {
                        const active = score === val;
                        return (
                          <Pressable
                            key={val}
                            onPress={() => {
                              tapLight();
                              setScore(val);
                            }}
                            style={[
                              styles.scorePill,
                              {
                                backgroundColor: active ? theme.accent : theme.surface,
                                borderColor: active ? theme.accent : theme.surfaceBorder,
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.scorePillText,
                                { color: active ? theme.accentText : theme.text },
                              ]}
                            >
                              {val}
                            </Text>
                          </Pressable>
                        );
                      })}
                    </ScrollView>
                  )}
                </View>

                {/* Personal Note / Review */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>
                    NOTE FOR YOURSELF
                  </Text>
                  <TextInput
                    value={review}
                    onChangeText={setReview}
                    multiline
                    placeholder='e.g. "I love this movie. Also, Team Edward."'
                    placeholderTextColor={theme.textSubtle}
                    style={[
                      styles.noteInput,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.surfaceBorder,
                        color: theme.text,
                      },
                    ]}
                  />
                </View>

                {/* Memory Stamp */}
                <View style={styles.section}>
                  <Text style={[styles.label, { color: theme.textMuted }]}>
                    MEMORY STAMP (OPTIONAL)
                  </Text>
                  <TextInput
                    value={memoryStamp}
                    onChangeText={setMemoryStamp}
                    placeholder="Where / when / with who you first watched or heard it"
                    placeholderTextColor={theme.textSubtle}
                    style={[
                      styles.input,
                      {
                        backgroundColor: theme.surface,
                        borderColor: theme.surfaceBorder,
                        color: theme.text,
                      },
                    ]}
                  />
                </View>
              </>
            )}

            {/* Cover Aesthetic Picker */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>CARD VIBE & ICON</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                {COVER_PALETTES.map((pal, idx) => {
                  const active = paletteIdx === idx;
                  return (
                    <Pressable
                      key={pal.name}
                      onPress={() => {
                        tapLight();
                        setPaletteIdx(idx);
                      }}
                      style={[
                        styles.swatchCircle,
                        {
                          backgroundColor: pal.colors[0],
                          borderColor: active ? theme.accent : 'transparent',
                        },
                      ]}
                    >
                      <View style={[styles.swatchDot, { backgroundColor: pal.accent }]} />
                    </Pressable>
                  );
                })}
              </ScrollView>

              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                {SYMBOL_CHOICES.map((sym) => {
                  const active = symbol === sym;
                  return (
                    <Pressable
                      key={sym}
                      onPress={() => {
                        tapLight();
                        setSymbol(sym);
                      }}
                      style={[
                        styles.symbolBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 18 }}>{sym}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Boards */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>ADD TO BOARDS</Text>
              <View style={styles.wrapRow}>
                {boards.map((b) => {
                  const active = selectedBoards.includes(b.id);
                  return (
                    <Pressable
                      key={b.id}
                      onPress={() => toggleBoard(b.id)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.smallChipText,
                          { color: active ? theme.accent : theme.textMuted },
                        ]}
                      >
                        {b.emoji} {b.name}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Vibe Tags */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>VIBE TAGS</Text>
              <View style={styles.wrapRow}>
                {VIBE_TAG_SUGGESTIONS.slice(0, 8).map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <Pressable
                      key={tag}
                      onPress={() => toggleTag(tag)}
                      style={[
                        styles.smallChip,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text
                        style={[
                          styles.smallChipText,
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
    maxHeight: '92%',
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
  closeBtn: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  postChip: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
  },
  postChipText: {
    fontSize: 13,
    fontWeight: '800',
  },
  body: {
    padding: 18,
    paddingBottom: 42,
    gap: 16,
  },
  section: {
    gap: 8,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.7,
  },
  labelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  clearScoreText: {
    fontSize: 12,
    fontWeight: '700',
  },
  rowGap: {
    gap: 8,
  },
  wrapRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  kindPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 999,
    borderWidth: 1,
  },
  kindPillText: {
    fontSize: 12.5,
    fontWeight: '700',
  },
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  noteInput: {
    minHeight: 82,
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  quoteInput: {
    minHeight: 116,
    borderRadius: 18,
    borderWidth: 1,
    padding: 15,
    fontSize: 16,
    lineHeight: 23,
    fontStyle: 'italic',
    textAlignVertical: 'top',
  },
  twoColRow: {
    flexDirection: 'row',
    gap: 10,
  },
  smallChip: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  smallChipText: {
    fontSize: 12,
    fontWeight: '700',
  },
  scorePill: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
  },
  scorePillText: {
    fontSize: 13,
    fontWeight: '800',
  },
  swatchCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 14,
    height: 14,
    borderRadius: 7,
  },
  symbolBtn: {
    width: 40,
    height: 40,
    borderRadius: 13,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
