import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, Image, ActivityIndicator, StyleSheet, StatusBar } from 'react-native';
import type { WebViewConfig } from 'matrix-rn-plugin';
import { MatrixDebugTools } from 'matrix-rn-plugin';
import { useMatrixConfig } from './hooks/useMatrixConfig';
import { ServerSelectScreen } from './screens/ServerSelectScreen';
import { WebViewScreen } from './screens/WebViewScreen';

export default function App(): React.JSX.Element {
  const {
    webViews,
    loading,
    error,
    useServerSelectScreen,
    hasUseDebugTools,
  } = useMatrixConfig();

  // DebugTools 활성화 조건: YAML `useDebugTools=true` AND dev 빌드(__DEV__).
  // Android `BuildConfig.DEBUG` / iOS `#if DEBUG` / Flutter `kDebugMode` 와 대칭 —
  // release 빌드 또는 config=false 시 FAB/네트워크 모니터 프로덕션 노출을 차단한다.
  useEffect(() => {
    if (!__DEV__ || !hasUseDebugTools) {
      return;
    }
    MatrixDebugTools.initialize();
  }, [hasUseDebugTools]);

  const [selectedConfig, setSelectedConfig] = useState<WebViewConfig | null>(
    null,
  );

  const handleServerSelect = useCallback((config: WebViewConfig) => {
    setSelectedConfig(config);
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <View style={styles.loadingCenter}>
          <Image
            source={require('../assets/icon/splash_branding.png')}
            style={styles.loadingBranding}
            resizeMode="contain"
          />
        </View>
        <View style={styles.loadingBottom}>
          <ActivityIndicator size="small" color="#9C67E6" />
          <Text style={styles.loadingText}>Preparing...</Text>
        </View>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Text style={styles.errorIcon}>!</Text>
        <Text style={styles.errorTitle}>Configuration Error</Text>
        <Text style={styles.errorMessage}>{error}</Text>
      </View>
    );
  }

  if (webViews.length === 0) {
    return (
      <View style={styles.centerContainer}>
        <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
        <Text style={styles.emptyTitle}>No Configuration</Text>
        <Text style={styles.emptyMessage}>
          WebView configuration not found. Please check
          MatrixMobileConfig.yaml.
        </Text>
      </View>
    );
  }

  if (!useServerSelectScreen && !selectedConfig && webViews.length >= 1) {
    const firstConfig = webViews[0]!;
    return <WebViewScreen config={firstConfig} />;
  }

  if (selectedConfig) {
    return <WebViewScreen config={selectedConfig} />;
  }

  return (
    <ServerSelectScreen webViews={webViews} onSelect={handleServerSelect} />
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 32,
  },
  loadingContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  loadingCenter: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingBranding: {
    width: 200,
    height: 66,
  },
  loadingBottom: {
    alignItems: 'center',
    marginBottom: 80,
  },
  loadingText: {
    marginTop: 8,
    fontSize: 14,
    color: '#BDBDBD',
  },
  errorIcon: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#E53935',
    marginBottom: 16,
    width: 64,
    height: 64,
    lineHeight: 64,
    textAlign: 'center',
    borderRadius: 32,
    borderWidth: 3,
    borderColor: '#E53935',
    overflow: 'hidden',
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  errorMessage: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1A1A1A',
    marginBottom: 8,
  },
  emptyMessage: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
});
