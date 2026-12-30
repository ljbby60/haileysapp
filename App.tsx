import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  useWindowDimensions,
  View,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NookProvider, useNook } from './src/store/NookContext';
import { Entry, EntryStatus, MediaKind, TabKey } from './src/types';
import { NookScreen } from './src/screens/NookScreen';
import { BoardsScreen } from './src/screens/BoardsScreen';
import { QueueScreen } from './src/screens/QueueScreen';
import { FriendsScreen } from './src/screens/FriendsScreen';
import { FloatingTabBar } from './src/components/FloatingTabBar';
import { EntryDetailModal } from './src/components/EntryDetailModal';
import { ComposeModal } from './src/components/ComposeModal';
import { ThemeCustomizeModal } from './src/components/ThemeCustomizeModal';
import { BoardCreateModal } from './src/components/BoardCreateModal';
import { SpinVibeModal } from './src/components/SpinVibeModal';

const AppShell: React.FC = () => {
  const { ready, theme } = useNook();
  const { width } = useWindowDimensions();
  const isDesktopWeb = Platform.OS === 'web' && width >= 540;

  const [activeTab, setActiveTab] = useState<TabKey>('nook');
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [createBoardOpen, setCreateBoardOpen] = useState(false);
  const [spinOpen, setSpinOpen] = useState(false);

  const [composeState, setComposeState] = useState<{
    open: boolean;
    kind?: MediaKind;
    status?: EntryStatus;
    boardId?: string;
  }>({ open: false });

  const handleOpenEntry = (entry: Entry) => {
    setSelectedEntryId(entry.id);
  };

  if (!ready) {
    return (
      <View style={[styles.loading, { backgroundColor: theme.bg }]}>
        <ActivityIndicator color={theme.accent} size="large" />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.outerFrame,
        {
          backgroundColor: isDesktopWeb ? theme.bgElevated : theme.bg,
          paddingVertical: isDesktopWeb ? 18 : 0,
        },
      ]}
    >
      <StatusBar style={theme.isDark ? 'light' : 'dark'} />
      <View
        style={[
          styles.phoneCanvas,
          {
            backgroundColor: theme.bg,
            maxWidth: isDesktopWeb ? 440 : undefined,
            borderRadius: isDesktopWeb ? 32 : 0,
            borderWidth: isDesktopWeb ? 1 : 0,
            borderColor: isDesktopWeb ? theme.surfaceBorder : 'transparent',
          },
        ]}
      >
        {activeTab === 'nook' && (
          <NookScreen
            onOpenEntry={handleOpenEntry}
            onOpenCustomize={() => setCustomizeOpen(true)}
            onOpenCompose={(defaultKind) =>
              setComposeState({ open: true, kind: defaultKind ?? 'movie', status: 'past' })
            }
          />
        )}

        {activeTab === 'boards' && (
          <BoardsScreen
            onOpenEntry={handleOpenEntry}
            onOpenCreateBoard={() => setCreateBoardOpen(true)}
            onOpenComposeForBoard={(boardId) =>
              setComposeState({ open: true, kind: 'movie', status: 'past', boardId })
            }
          />
        )}

        {activeTab === 'queue' && (
          <QueueScreen
            onOpenEntry={handleOpenEntry}
            onOpenSpin={() => setSpinOpen(true)}
            onOpenComposeWithStatus={(status) =>
              setComposeState({ open: true, kind: 'movie', status })
            }
          />
        )}

        {activeTab === 'friends' && <FriendsScreen />}

        <FloatingTabBar
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          onOpenCompose={() =>
            setComposeState({
              open: true,
              kind: 'movie',
              status: activeTab === 'queue' ? 'want' : 'past',
            })
          }
        />

        <EntryDetailModal
          entryId={selectedEntryId}
          onClose={() => setSelectedEntryId(null)}
        />

        <ComposeModal
          visible={composeState.open}
          defaultKind={composeState.kind}
          defaultStatus={composeState.status}
          defaultBoardId={composeState.boardId}
          onClose={() => setComposeState({ open: false })}
        />

        <ThemeCustomizeModal
          visible={customizeOpen}
          onClose={() => setCustomizeOpen(false)}
        />

        <BoardCreateModal
          visible={createBoardOpen}
          onClose={() => setCreateBoardOpen(false)}
        />

        <SpinVibeModal visible={spinOpen} onClose={() => setSpinOpen(false)} />
      </View>
    </View>
  );
};

export default function App() {
  return (
    <SafeAreaProvider>
      <NookProvider>
        <AppShell />
      </NookProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loading: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  outerFrame: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  phoneCanvas: {
    flex: 1,
    width: '100%',
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 18 },
    shadowOpacity: 0.35,
    shadowRadius: 32,
    elevation: 16,
  },
});
