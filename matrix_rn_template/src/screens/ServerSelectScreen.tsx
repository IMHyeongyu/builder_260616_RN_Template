import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import type { WebViewConfig } from 'matrix-rn-plugin';

interface ServerSelectScreenProps {
  webViews: WebViewConfig[];
  onSelect: (config: WebViewConfig) => void;
}

export function ServerSelectScreen({
  webViews,
  onSelect,
}: ServerSelectScreenProps): React.JSX.Element {
  const [selectedIndex, setSelectedIndex] = useState<number>(0);

  const selectedConfig = webViews[selectedIndex];

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F9" />
      <View style={styles.container}>
      <Text style={styles.title}>Server Select</Text>

      {selectedConfig && (
        <View style={styles.currentCard}>
          <View style={styles.currentCardHeader}>
            <Text style={styles.currentCardLabel}>Current Server</Text>
            <TouchableOpacity
              style={styles.playButton}
              onPress={() => onSelect(selectedConfig)}
              activeOpacity={0.7}>
              <Text style={styles.playButtonText}>{'>'}</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.currentServerName}>
            {selectedConfig.name ?? selectedConfig.tag}
          </Text>
          <Text style={styles.currentServerDetail}>
            URL: {selectedConfig.server.url}
          </Text>
          <Text style={styles.currentServerDetail}>
            AppID: {selectedConfig.server.appId}
          </Text>
        </View>
      )}

      <View style={styles.listHeader}>
        <Text style={styles.listHeaderText}>Server List</Text>
        <Text style={styles.listCountText}>
          {webViews.length} Servers Available
        </Text>
      </View>

      <FlatList
        data={webViews}
        keyExtractor={(item, index) => `${item.tag}_${index}`}
        renderItem={({ item, index }) => {
          const isSelected = index === selectedIndex;
          return (
            <TouchableOpacity
              style={[styles.serverItem, isSelected && styles.serverItemActive]}
              onPress={() => setSelectedIndex(index)}
              activeOpacity={0.7}>
              <View style={styles.serverItemIcon}>
                <Text style={styles.serverItemIconText}>
                  {(item.name ?? item.tag).charAt(0).toUpperCase()}
                </Text>
              </View>
              <View style={styles.serverItemContent}>
                <Text style={styles.serverItemName}>
                  {item.name ?? item.tag}
                </Text>
                <Text style={styles.serverItemUrl} numberOfLines={1}>
                  {item.server.url}
                </Text>
              </View>
              {isSelected && <Text style={styles.checkMark}>{'V'}</Text>}
            </TouchableOpacity>
          );
        }}
        contentContainerStyle={styles.listContent}
      />
      </View>
    </SafeAreaView>
  );
}

const PRIMARY_COLOR = '#4A90D9';
const PRIMARY_LIGHT = '#E8F0FE';

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F9',
  },
  container: {
    flex: 1,
    paddingHorizontal: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    color: '#1A1A1A',
    marginTop: 20,
    marginBottom: 24,
  },
  currentCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  currentCardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  currentCardLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: PRIMARY_COLOR,
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: 'bold',
  },
  currentServerName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 4,
  },
  currentServerDetail: {
    fontSize: 13,
    color: '#999999',
    marginTop: 2,
  },
  listHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  listHeaderText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1A1A1A',
  },
  listCountText: {
    fontSize: 12,
    color: '#999999',
  },
  listContent: {
    paddingBottom: 20,
  },
  serverItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  serverItemActive: {
    backgroundColor: PRIMARY_LIGHT,
    borderColor: PRIMARY_COLOR,
  },
  serverItemIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: PRIMARY_LIGHT,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  serverItemIconText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
  },
  serverItemContent: {
    flex: 1,
  },
  serverItemName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1A1A1A',
  },
  serverItemUrl: {
    fontSize: 12,
    color: '#999999',
    marginTop: 2,
  },
  checkMark: {
    fontSize: 16,
    fontWeight: 'bold',
    color: PRIMARY_COLOR,
    marginLeft: 8,
  },
});
