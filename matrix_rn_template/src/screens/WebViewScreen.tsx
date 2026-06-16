import React, { useCallback, useRef, useState } from 'react';
import {
  View,
  ActivityIndicator,
  StyleSheet,
  Text,
} from 'react-native';
import {
  MatrixWebView,
} from 'matrix-rn-plugin';
import type { WebViewConfig } from 'matrix-rn-plugin';
import { useMatrixWebView } from '../viewmodels/MatrixViewModel';

interface WebViewScreenProps {
  config: WebViewConfig;
}

export function WebViewScreen({ config }: WebViewScreenProps): React.JSX.Element {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const {
    webViewRef,
    loading,
    tag,
    serverDataJson,
    onMatrixCreated,
    onMatrixStarted,
    onMatrixWebViewCreated,
    onMatrixError,
    onBridgeMessage,
    onBackPressed,
    onDismissLoadingLayout,
  } = useMatrixWebView({ config });

  const isReady = useRef(false);

  const handleLayout = useCallback(() => {
    if (!isReady.current) {
      isReady.current = true;
      webViewRef.current?.create();
    }
  }, [webViewRef]);

  return (
    <View style={styles.container}>
      <MatrixWebView
        ref={webViewRef}
        tag={tag}
        serverDataJson={serverDataJson}
        style={styles.webView}
        onLayout={handleLayout}
        onMatrixCreated={onMatrixCreated}
        onMatrixStarted={onMatrixStarted}
        onMatrixWebViewCreated={onMatrixWebViewCreated}
        onMatrixError={(event) => {
          setErrorMessage(`${event.errorMessage} (${event.errorCode})`);
          onMatrixError(event);
        }}
        onBridgeMessage={onBridgeMessage}
        onBackPressed={onBackPressed}
        onDismissLoadingLayout={onDismissLoadingLayout}
      />

      {loading && !errorMessage && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4A90D9" />
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  webView: {
    flex: 1,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#666666',
  },
});
