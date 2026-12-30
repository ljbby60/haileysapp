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
import { THEME_LIST } from '../theme/themes';
import { tapLight, tapSuccess } from '../utils/haptics';

interface ThemeCustomizeModalProps {
  visible: boolean;
  onClose: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

const AVATAR_EMOJIS = ['🌙', '🌲', '🍒', '🦋', '🎧', '🕯️', '☁️', '🎀', '🌿', '✨'];

export const ThemeCustomizeModal: React.FC<ThemeCustomizeModalProps> = ({ visible, onClose }) => {
  const { theme, profile, setThemeId, setLayoutMode, updateProfile, resetDemoData } = useNook();

  const [name, setName] = useState(profile.name);
  const [era, setEra] = useState(profile.era);
  const [bio, setBio] = useState(profile.bio);

  useEffect(() => {
    if (visible) {
      setName(profile.name);
      setEra(profile.era);
      setBio(profile.bio);
    }
  }, [visible, profile.name, profile.era, profile.bio]);

  const handleSave = () => {
    tapSuccess();
    updateProfile({
      name: name.trim() || 'Hailey',
      era: era.trim() || 'in my cozy era ✨',
      bio: bio.trim(),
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
              Customize Your Nook
            </Text>
            <Pressable
              onPress={handleSave}
              style={[styles.doneChip, { backgroundColor: theme.accent }]}
            >
              <Text style={[styles.doneChipText, { color: theme.accentText }]}>Done</Text>
            </Pressable>
          </View>

          <ScrollView contentContainerStyle={styles.body} showsVerticalScrollIndicator={false}>
            {/* Theme Picker */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>AESTHETIC THEME</Text>
              <View style={styles.themeGrid}>
                {THEME_LIST.map((t) => {
                  const active = profile.themeId === t.id;
                  return (
                    <Pressable
                      key={t.id}
                      onPress={() => {
                        tapLight();
                        setThemeId(t.id);
                      }}
                      style={[
                        styles.themeCard,
                        {
                          backgroundColor: theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <View style={styles.swatchRow}>
                        {t.previewSwatches.map((color, i) => (
                          <View
                            key={`${t.id}-${i}`}
                            style={[styles.swatch, { backgroundColor: color }]}
                          />
                        ))}
                      </View>
                      <Text style={[styles.themeName, { color: theme.text }]}>{t.name}</Text>
                      <Text style={[styles.themeTag, { color: theme.textMuted }]} numberOfLines={1}>
                        {t.tagline}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Layout Mode */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>NOOK LAYOUT</Text>
              <View style={styles.layoutRow}>
                {(
                  [
                    { id: 'pinterest', label: 'Pinterest Grid', icon: 'grid-outline' },
                    { id: 'shelf', label: 'Shelf Columns', icon: 'list-outline' },
                  ] as const
                ).map((opt) => {
                  const active = profile.layoutMode === opt.id;
                  return (
                    <Pressable
                      key={opt.id}
                      onPress={() => {
                        tapLight();
                        setLayoutMode(opt.id);
                      }}
                      style={[
                        styles.layoutBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Ionicons
                        name={opt.icon}
                        size={16}
                        color={active ? theme.accent : theme.textMuted}
                      />
                      <Text
                        style={[
                          styles.layoutBtnText,
                          { color: active ? theme.accent : theme.textMuted },
                        ]}
                      >
                        {opt.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Avatar Icon */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>NOOK CHARM</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.emojiRow}>
                {AVATAR_EMOJIS.map((em) => {
                  const active = profile.avatarEmoji === em;
                  return (
                    <Pressable
                      key={em}
                      onPress={() => {
                        tapLight();
                        updateProfile({ avatarEmoji: em });
                      }}
                      style={[
                        styles.emojiBtn,
                        {
                          backgroundColor: active ? theme.accentSoft : theme.surface,
                          borderColor: active ? theme.accent : theme.surfaceBorder,
                        },
                      ]}
                    >
                      <Text style={{ fontSize: 22 }}>{em}</Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
            </View>

            {/* Name, Current Era, Bio */}
            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>DISPLAY NAME</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Your name"
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.input,
                  { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>CURRENT ERA / MOOD</Text>
              <TextInput
                value={era}
                onChangeText={setEra}
                placeholder="e.g. in my rainy forks era 🌲"
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.input,
                  { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, color: theme.text },
                ]}
              />
            </View>

            <View style={styles.section}>
              <Text style={[styles.label, { color: theme.textMuted }]}>DIARY BIO</Text>
              <TextInput
                value={bio}
                onChangeText={setBio}
                multiline
                placeholder="Describe your vibe..."
                placeholderTextColor={theme.textSubtle}
                style={[
                  styles.bioInput,
                  { backgroundColor: theme.surface, borderColor: theme.surfaceBorder, color: theme.text },
                ]}
              />
            </View>

            <Pressable
              onPress={() => {
                tapLight();
                resetDemoData();
                onClose();
              }}
              style={[styles.resetBtn, { borderColor: theme.surfaceBorder }]}
            >
              <Ionicons name="refresh-outline" size={15} color={theme.textMuted} />
              <Text style={[styles.resetText, { color: theme.textMuted }]}>
                Reset starter diary items
              </Text>
            </Pressable>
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
  doneChip: {
    paddingHorizontal: 15,
    paddingVertical: 7,
    borderRadius: 999,
  },
  doneChipText: {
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
  themeGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  themeCard: {
    width: '48%',
    flexGrow: 1,
    minWidth: 148,
    padding: 12,
    borderRadius: 18,
    borderWidth: 1.5,
    gap: 5,
  },
  swatchRow: {
    flexDirection: 'row',
    gap: 6,
    marginBottom: 4,
  },
  swatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.25)',
  },
  themeName: {
    fontSize: 14,
    fontWeight: '700',
  },
  themeTag: {
    fontSize: 11,
  },
  layoutRow: {
    flexDirection: 'row',
    gap: 10,
  },
  layoutBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  layoutBtnText: {
    fontSize: 13,
    fontWeight: '700',
  },
  emojiRow: {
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
  input: {
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    fontSize: 14,
  },
  bioInput: {
    minHeight: 74,
    borderRadius: 14,
    borderWidth: 1,
    padding: 13,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: 'top',
  },
  resetBtn: {
    marginTop: 4,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  resetText: {
    fontSize: 12.5,
    fontWeight: '600',
  },
});
