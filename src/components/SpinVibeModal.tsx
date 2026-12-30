import React, { useEffect, useMemo, useState } from 'react';
import { Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNook } from '../store/NookContext';
import { MEDIA_KINDS, STATUS_META } from '../data/vibePresets';
import { CoverArt } from './CoverArt';
import { tapMedium, tapSuccess } from '../utils/haptics';

interface SpinVibeModalProps {
  visible: boolean;
  onClose: () => void;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const SpinVibeModal: React.FC<SpinVibeModalProps> = ({ visible, onClose }) => {
  const { theme, entries, setEntryStatus } = useNook();

  const candidates = useMemo(
    () => entries.filter((e) => (e.status === 'want' || e.status === 'thinking') && e.kind !== 'quote'),
    [entries]
  );

  const [pickedIdx, setPickedIdx] = useState(0);

  useEffect(() => {
    if (visible && candidates.length > 0) {
      setPickedIdx(Math.floor(Math.random() * candidates.length));
    }
  }, [visible, candidates.length]);

  const picked = candidates[pickedIdx];

  const spinAgain = () => {
    if (candidates.length <= 1) return;
    tapMedium();
    let next = pickedIdx;
    while (next === pickedIdx) {
      next = Math.floor(Math.random() * candidates.length);
    }
    setPickedIdx(next);
  };

  return (
    <Modal visible={visible} animationType="fade" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View
          style={[
            styles.card,
            { backgroundColor: theme.bgElevated, borderColor: theme.surfaceBorder },
          ]}
        >
          <View style={styles.topRow}>
            <Text style={[styles.kicker, { color: theme.accent }]}>✦ TONIGHT’S VIBE PICK</Text>
            <Pressable onPress={onClose}>
              <Ionicons name="close" size={20} color={theme.textMuted} />
            </Pressable>
          </View>

          {!picked ? (
            <View style={styles.emptyWrap}>
              <Text style={{ fontSize: 32 }}>🌙</Text>
              <Text style={[styles.title, { color: theme.text, fontFamily: SERIF_FONT }]}>
                Add items to Want To or Thinking About first!
              </Text>
            </View>
          ) : (
            <>
              <View style={styles.coverCenter}>
                <CoverArt
                  kind={picked.kind}
                  title={picked.title}
                  year={picked.year}
                  cover={picked.cover}
                  height={176}
                  width={136}
                />
              </View>

              <Text style={[styles.title, { color: theme.text, fontFamily: SERIF_FONT }]}>
                {picked.title}
              </Text>
              <Text style={[styles.sub, { color: theme.textMuted }]}>
                {MEDIA_KINDS[picked.kind].label} · {picked.subtitle} ·{' '}
                {STATUS_META[picked.status].label}
              </Text>
              {picked.review ? (
                <Text style={[styles.note, { color: theme.textSubtle }]}>“{picked.review}”</Text>
              ) : null}

              <View style={styles.btnRow}>
                <Pressable
                  onPress={spinAgain}
                  style={[
                    styles.secondaryBtn,
                    { backgroundColor: theme.surface, borderColor: theme.surfaceBorder },
                  ]}
                >
                  <Ionicons name="shuffle" size={16} color={theme.text} />
                  <Text style={[styles.secondaryBtnText, { color: theme.text }]}>Spin again</Text>
                </Pressable>

                <Pressable
                  onPress={() => {
                    tapSuccess();
                    setEntryStatus(picked.id, 'now');
                    onClose();
                  }}
                  style={[styles.primaryBtn, { backgroundColor: theme.accent }]}
                >
                  <Ionicons name="play" size={15} color={theme.accentText} />
                  <Text style={[styles.primaryBtnText, { color: theme.accentText }]}>
                    Start Tonight
                  </Text>
                </Pressable>
              </View>
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.68)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 22,
  },
  card: {
    width: '100%',
    maxWidth: 370,
    borderRadius: 28,
    borderWidth: 1,
    padding: 20,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  kicker: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.9,
  },
  coverCenter: {
    alignItems: 'center',
    marginVertical: 6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
  },
  sub: {
    fontSize: 12.5,
    textAlign: 'center',
  },
  note: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  btnRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  secondaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  secondaryBtnText: {
    fontSize: 13.5,
    fontWeight: '700',
  },
  primaryBtn: {
    flex: 1,
    height: 46,
    borderRadius: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  primaryBtnText: {
    fontSize: 13.5,
    fontWeight: '800',
  },
  emptyWrap: {
    alignItems: 'center',
    paddingVertical: 20,
    gap: 10,
  },
});
