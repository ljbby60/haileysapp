import React from 'react';
import { Image, Platform, StyleSheet, Text, View, ViewStyle } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { CoverStyle, MediaKind } from '../types';

interface CoverArtProps {
  kind: MediaKind;
  title: string;
  subtitle?: string;
  year?: string;
  cover: CoverStyle;
  height?: number;
  width?: number | `${number}%`;
  compact?: boolean;
  style?: ViewStyle;
}

const SERIF_FONT = Platform.select({
  ios: 'Georgia',
  android: 'serif',
  default: 'Georgia, serif',
});

export const CoverArt: React.FC<CoverArtProps> = ({
  kind,
  title,
  year,
  cover,
  height = 170,
  width = '100%',
  compact = false,
  style,
}) => {
  const gradientColors: [string, string, ...string[]] = cover.colors[2]
    ? [cover.colors[0], cover.colors[1], cover.colors[2]]
    : [cover.colors[0], cover.colors[1]];

  if (cover.imageUrl) {
    return (
      <View style={[styles.container, { height, width }, style]}>
        <Image source={{ uri: cover.imageUrl }} style={styles.fullImage} resizeMode="cover" />
        <LinearGradient
          colors={['transparent', 'rgba(0,0,0,0.62)']}
          style={StyleSheet.absoluteFill}
        />
        {!compact && (
          <View style={styles.imageOverlayFooter}>
            <Text style={styles.imageTitle} numberOfLines={2}>
              {title}
            </Text>
          </View>
        )}
      </View>
    );
  }

  return (
    <LinearGradient
      colors={gradientColors}
      start={{ x: 0.08, y: 0 }}
      end={{ x: 0.92, y: 1 }}
      style={[styles.container, { height, width }, style]}
    >
      {/* Subtle ambient glow orb */}
      <View
        style={[
          styles.glowOrb,
          {
            backgroundColor: cover.accent,
            width: compact ? 54 : 110,
            height: compact ? 54 : 110,
            borderRadius: compact ? 27 : 55,
          },
        ]}
      />

      {/* Media-specific tactile motif */}
      {kind === 'music' && (
        <View
          style={[
            styles.vinylRing,
            {
              borderColor: `${cover.accent}44`,
              width: compact ? 42 : 94,
              height: compact ? 42 : 94,
              borderRadius: compact ? 21 : 47,
            },
          ]}
        >
          <View
            style={[
              styles.vinylInner,
              {
                borderColor: `${cover.accent}66`,
                width: compact ? 16 : 30,
                height: compact ? 16 : 30,
                borderRadius: compact ? 8 : 15,
              },
            ]}
          />
        </View>
      )}

      {kind === 'book' && <View style={[styles.bookSpine, { backgroundColor: 'rgba(255,255,255,0.14)' }]} />}

      {kind === 'movie' && !compact && (
        <View style={styles.filmTrack}>
          {[0, 1, 2, 3, 4].map((dot) => (
            <View key={dot} style={[styles.filmDot, { backgroundColor: `${cover.accent}45` }]} />
          ))}
        </View>
      )}

      {/* Center symbol */}
      <View style={styles.centerContent}>
        <Text style={{ fontSize: compact ? 24 : 34 }}>{cover.symbol}</Text>
      </View>

      {/* Editorial corner label */}
      {!compact && (
        <View style={styles.footerRow}>
          <Text
            style={[
              styles.editorialTitle,
              { fontFamily: SERIF_FONT, color: '#FBF7FA' },
            ]}
            numberOfLines={2}
          >
            {title}
          </Text>
          {year ? (
            <Text style={[styles.yearLabel, { color: cover.accent }]}>{year}</Text>
          ) : null}
        </View>
      )}
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'space-between',
    padding: 12,
  },
  fullImage: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    width: '100%',
    height: '100%',
  },
  imageOverlayFooter: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
  },
  imageTitle: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
  },
  glowOrb: {
    position: 'absolute',
    top: -22,
    right: -18,
    opacity: 0.22,
  },
  vinylRing: {
    position: 'absolute',
    top: '20%',
    right: -16,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vinylInner: {
    borderWidth: 1.2,
  },
  bookSpine: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 12,
    width: 2,
  },
  filmTrack: {
    position: 'absolute',
    top: 10,
    left: 10,
    right: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  filmDot: {
    width: 10,
    height: 4,
    borderRadius: 2,
  },
  centerContent: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  footerRow: {
    gap: 2,
  },
  editorialTitle: {
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: -0.2,
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.4)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  yearLabel: {
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
