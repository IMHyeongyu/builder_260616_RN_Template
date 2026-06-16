import { useState, useEffect } from 'react';
import {
  NativeMatrixPlugin,
  webViewConfigFromJson,
} from 'matrix-rn-plugin';
import type { WebViewConfig } from 'matrix-rn-plugin';

interface MatrixConfigState {
  webViews: WebViewConfig[];
  applicationId: string | null;
  useServerSelectScreen: boolean;
  hasUseDebugTools: boolean;
  loading: boolean;
  error: string | null;
}

export function useMatrixConfig(): MatrixConfigState {
  const [state, setState] = useState<MatrixConfigState>({
    webViews: [],
    applicationId: null,
    useServerSelectScreen: true,
    hasUseDebugTools: false,
    loading: true,
    error: null,
  });

  useEffect(() => {
    let cancelled = false;

    async function loadConfig(): Promise<void> {
      try {
        const configJson = await NativeMatrixPlugin.loadEncryptedConfig();
        if (!configJson) {
          throw new Error('Failed to load encrypted config from native');
        }

        const config = JSON.parse(configJson) as Record<string, unknown>;
        const applicationId = typeof config.applicationId === 'string' ? config.applicationId : null;
        const useServerSelectScreen = typeof config.useServerSelectScreen === 'boolean'
          ? config.useServerSelectScreen : true;

        const webViewList = Array.isArray(config.webViews) ? config.webViews as Array<Record<string, unknown>> : [];
        const webViews: WebViewConfig[] = webViewList.map((w) => webViewConfigFromJson(w));
        // 하나 이상의 WebView 설정이 useDebugTools=true 이면 템플릿이 DebugTools 를 활성화한다.
        // (Flutter `MatrixViewModel.hasUseDebugTools` / Android `engineOptionsList.any { it.useDebugTools }` / iOS `contains(where:)` 대칭)
        const hasUseDebugTools = webViews.some((w) => w.options.useDebugTools === true);

        const buildConfig: Record<string, unknown> = {};
        if (config.useFlutter === true || config.useFlutter === false) {
          buildConfig.useFlutter = config.useFlutter;
        }
        if (config.useLocalLicenseVerification === true) {
          buildConfig.useLocalLicenseVerification = true;
        }
        if (Object.keys(buildConfig).length > 0) {
          NativeMatrixPlugin.setBuildConfig(JSON.stringify(buildConfig));
        }

        if (!cancelled) {
          setState({
            webViews,
            applicationId,
            useServerSelectScreen,
            hasUseDebugTools,
            loading: false,
            error: null,
          });
        }
      } catch (e) {
        const message = e instanceof Error ? e.message : String(e);
        console.error('[MatrixConfig] Load error:', message);
        if (!cancelled) {
          setState((prev) => ({
            ...prev,
            loading: false,
            error: message,
          }));
        }
      }
    }

    loadConfig();
    return () => { cancelled = true; };
  }, []);

  return state;
}
