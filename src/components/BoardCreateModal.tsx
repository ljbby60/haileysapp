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
import { useNook } from '../store/NookContext';
import { COVER_PALETTES } from '../data/vibePresets';
import { tapLight, tapSuccess } from '../utils/haptics';

interface BoardCreateModalProps {
  visible: boolean;
  onClose: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const BOARD_EMOJIS = ['🌲', '🎧', '🕯️', '🕹️', '✨', '🍒', '🎞️', '☕', '📖', '🌊', '🎀', '🦋'];

export const BoardCreateModal: React.FC<BoardCreateModalProps> = ({ visible, onClose }) => {
  const { theme, addBoard } = useNook();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [emoji, setEmoji] = useState('✨');
  const [paletteIdx, setPaletteIdx] = useState(1);

  useEffect(() => {
    if (visible) {
      setName('');
      setDescription('');
      setEmoji('✨');
      setPaletteIdx(1);
    }
  }, [visible]);

  const canCreate = name.trim().length > 0;

  const handleCreate = () => {
    if (!canCreate) return;
    tapSuccess();
    const pal = COVER_PALETTES[paletteIdx] ?? COVER_PALETTES[0];
    addBoard({
      name: name.trim(),
      emoji,
      description: description.trim() || 'a curated corner of my nook',
      gradient: pal.colors,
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
              New Board
            </Text>
            <Pressable
              onPress={handleCreate}
              disabled={!canCreate}
              style={[
                styles.createBtn,
                { backgroundColor: canCreate ? theme.accent : theme.surfaceSoft },
              ]}
            >
              <Text
                style={[
                  styles.createBtnText,
                  { color: canCreate ? theme.accentText : theme.textSubtle },
                ]}
              >
                Create
              </Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>BOARD NAME</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="e.g. Rainy Weekend Marathons, Fall Playlists..."
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.input,
                  { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>VIBE DESCRIPTION</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="What kind of movies, music, quotes, or games belong here?"
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.input,
                  { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>BOARD ICON</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.rowGap}>
                {BOARD_EMOJIS.map((em) => {
                  const active = emoji === em;
                  return (
                    <Pressable
                      key={em}
                      onPress={() => {
                        tapLight();
                        setEmoji(em);
                      }}
                      style={[
                        styles.emojiBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 20 }}>{em}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>COVER PALETTE</Text>
              <View style={styles.paletteRow}>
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
                        styles.swatch,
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
    maxHeight: '78%',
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
  createBtn: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  createBtnText: {
    fontSize: 13,
    fontWeight: '800',
  },
  body: {
    padding: 18,
    paddingBottom: 40,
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
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  rowGap: {
    gap: 8,
  },
  emojiBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  paletteRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  swatch: {
    width: 42,
    height: 42,
    borderRadius: 21,
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  swatchDot: {
    width: 15,
    height: 15,
    borderRadius: 8,
  },
});
