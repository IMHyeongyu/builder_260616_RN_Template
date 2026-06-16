import { useRef, useState, useCallback, useMemo } from 'react';
import { Alert, BackHandler } from 'react-native';
import type {
  MatrixWebViewRef,
  MatrixCreatedEvent,
  MatrixStartedEvent,
  MatrixWebViewCreatedEvent,
  MatrixErrorEvent,
  BridgeMessageEvent,
  WebViewConfig,
} from 'matrix-rn-plugin';
import { serverDataToJson } from 'matrix-rn-plugin';

interface UseMatrixWebViewOptions {
  config: WebViewConfig;
}

interface UseMatrixWebViewResult {
  webViewRef: React.RefObject<MatrixWebViewRef | null>;
  loading: boolean;
  tag: string;
  serverDataJson: string;
  onMatrixCreated: (event: MatrixCreatedEvent) => void;
  onMatrixStarted: (event: MatrixStartedEvent) => void;
  onMatrixWebViewCreated: (event: MatrixWebViewCreatedEvent) => void;
  onMatrixError: (event: MatrixErrorEvent) => void;
  onBridgeMessage: (event: BridgeMessageEvent) => void;
  onBackPressed: () => void;
  onDismissLoadingLayout: () => void;
}

export function useMatrixWebView({
  config,
}: UseMatrixWebViewOptions): UseMatrixWebViewResult {
  const webViewRef = useRef<MatrixWebViewRef>(null);
  const [loading, setLoading] = useState(true);

  const tag = config.tag;
  const serverDataJson = useMemo(
    () => JSON.stringify(serverDataToJson(config.server)),
    [config.server],
  );

  const onMatrixCreated = useCallback(
    (event: MatrixCreatedEvent) => {
      webViewRef.current?.start();
    },
    [],
  );

  const onMatrixStarted = useCallback(
    (event: MatrixStartedEvent) => {
      webViewRef.current?.makeWebView();
    },
    [],
  );

  const onMatrixWebViewCreated = useCallback(
    (event: MatrixWebViewCreatedEvent) => {
      // addPlugin 은 webView 가 webViewList 에 등록된 onMatrixWebViewCreated
      // 시점에 호출해야 안전하다. App.tsx mount 시점이나 onMatrixStarted 콜백
      // 시점에는 Native Core `MatrixMobile.addPlugin(tag,...)` 가
      // `webViewList.singleOrNull { it.tag == tag }` 매칭에 실패해 silent
      // no-op 으로 처리된다. iOS Core 는 자체 pending queue 가 있어 이전
      // 시점도 허용하지만, 양 플랫폼 일관성을 위해 본 콜백에서 호출한다.

      setLoading(false);

      // 시작 페이지 결정은 네이티브 loadStartPage 에 위임한다. 네이티브가
      // 온라인=서버 config startPage, 오프라인=YAML fallback 우선순위를 이미
      // 처리하므로, YAML startPage 를 JS 에서 직접 loadMatrixUrl 로 로드하면
      // 서버 config startPage 가 무시된다(예: YAML "/" 가 비어있지 않아 서버
      // "/xml/test.xml" 가 가려짐).
      webViewRef.current?.loadStartPage();
    },
    [],
  );

  const onMatrixError = useCallback((event: MatrixErrorEvent) => {
    console.error(
      `[MatrixVM] onMatrixError: ${event.tag}`,
      `code=${event.errorCode}`,
      `message=${event.errorMessage}`,
    );
    Alert.alert(
      'Error',
      `${event.errorMessage} (${event.errorCode})`,
      [{ text: 'OK', onPress: () => BackHandler.exitApp() }],
      { cancelable: false },
    );
  }, []);

  const onBridgeMessage = useCallback((event: BridgeMessageEvent) => {
    const result = JSON.stringify({ success: true });
    webViewRef.current?.callBack(event.tag, event.callbackId, result);
  }, []);

  const onBackPressed = useCallback(() => {}, []);

  const onDismissLoadingLayout = useCallback(() => {
    setLoading(false);
  }, []);

  return {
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
  };
}
