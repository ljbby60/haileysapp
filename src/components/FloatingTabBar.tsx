import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { TabKey } from '../types';
import { useNook } from '../store/NookContext';
import { tapLight, tapMedium } from '../utils/haptics';

interface FloatingTabBarProps {
  activeTab: TabKey;
  onSelectTab: (tab: TabKey) => void;
  onOpenCompose: () => void;
}

const LEFT_TABS: { key: TabKey; label: string; icon: string; activeIcon: string }[] = [
  { key: 'nook', label: 'My Nook', icon: 'sparkles-outline', activeIcon: 'sparkles' },
  { key: 'boards', label: 'Boards', icon: 'grid-outline', activeIcon: 'grid' },
];

const RIGHT_TABS: { key: TabKey; label: string; icon: string; activeIcon: string }[] = [
  { key: 'queue', label: 'Queue', icon: 'bookmark-outline', activeIcon: 'bookmark' },
  { key: 'friends', label: 'Friends', icon: 'people-outline', activeIcon: 'people' },
];

export const FloatingTabBar: React.FC<FloatingTabBarProps> = ({
  activeTab,
  onSelectTab,
  onOpenCompose,
}) => {
  const { theme } = useNook();
  const insets = useSafeAreaInsets();

  const renderTab = (item: (typeof LEFT_TABS)[number]) => {
    const isActive = activeTab === item.key;
    return (
      <Pressable
        key={item.key}
        onPress={() => {
          tapLight();
          onSelectTab(item.key);
        }}
        style={styles.tabBtn}
        accessibilityRole="tab"
        accessibilityState={{ selected: isActive }}
      >
        <Ionicons
          name={(isActive ? item.activeIcon : item.icon) as any}
          size={21}
          color={isActive ? theme.accent : theme.textSubtle}
        />
        <Text
          style={[
            styles.tabLabel,
            {
              color: isActive ? theme.accent : theme.textSubtle,
              fontWeight: isActive ? '700' : '500',
            },
          ]}
        >
          {item.label}
        </Text>
      </Pressable>
    );
  };

  return (
    <View
      pointerEvents="box-none"
      style={[
        styles.wrapper,
        {
          paddingBottom: Math.max(insets.bottom, 12),
        },
      ]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.tabBg,
            borderColor: theme.surfaceBorder,
          },
        ]}
      >
        {LEFT_TABS.map(renderTab)}

        <Pressable
          onPress={() => {
            tapMedium();
            onOpenCompose();
          }}
          style={({ pressed }) => [
            styles.composeBtn,
            {
              backgroundColor: theme.accent,
              transform: [{ scale: pressed ? 0.94 : 1 }],
            },
          ]}
          accessibilityLabel="Log media or post words"
        >
          <Ionicons name="add" size={26} color={theme.accentText} />
        </Pressable>

        {RIGHT_TABS.map(renderTab)}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  bar: {
    width: '100%',
    maxWidth: 440,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    borderRadius: 28,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.28,
    shadowRadius: 18,
    elevation: 12,
  },
  tabBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 10.5,
    letterSpacing: 0.2,
  },
  composeBtn: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.22,
    shadowRadius: 8,
    elevation: 6,
  },
});
