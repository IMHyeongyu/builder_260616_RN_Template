import yaml from 'js-yaml';
import type { WebViewConfig } from '../models/WebViewConfig';
import type { ServerData } from '../models/ServerData';
import type {
  WebViewOptions,
  AndroidWebViewOptions,
  IOSWebViewOptions,
} from '../models/WebViewOptions';
import { webViewConfigToJson } from '../models/WebViewConfig';

type YamlMap = Record<string, unknown>;

export interface MainConfigResult {
  activeProfile: string | null;
}

export function parseMainConfig(yamlContent: string): MainConfigResult {
  const doc = yaml.load(yamlContent) as YamlMap | null;
  if (!doc) return { activeProfile: null };

  const matrixMobile = doc.matrixMobile as YamlMap | undefined;
  if (!matrixMobile) return { activeProfile: null };

  const activeProfile = (matrixMobile.active as string) ?? null;

  return { activeProfile };
}

export function getActiveProfile(yamlContent: string): string | null {
  return parseMainConfig(yamlContent).activeProfile;
}

export function extractWebViewsFromProfile(
  profileYamlContent: string,
): WebViewConfig[] {
  const doc = yaml.load(profileYamlContent) as YamlMap | null;
  if (!doc) return [];
  return extractWebViewsFromMap(doc);
}

function extractWebViewsFromMap(profile: YamlMap): WebViewConfig[] {
  const webViewList = profile.webViews as YamlMap[] | undefined;
  if (!webViewList || !Array.isArray(webViewList)) return [];

  return webViewList.map((item) => {
    const serverMap = item.server as YamlMap;
    const server: ServerData = {
      name: serverMap.name as string | undefined,
      appId: serverMap.appId as string,
      url: serverMap.url as string,
      context: serverMap.context as string | undefined,
      localWebServerPort: (serverMap.localWebServerPort as number) ?? 24680,
      startPage: serverMap.startPage as string | undefined,
      serviceFilter: serverMap.serviceFilter as string | undefined,
      frameworkType: serverMap.frameworkType as string | undefined,
    };

    const optionsMap = item.options as YamlMap | undefined;
    const options = extractWebViewOptions(optionsMap);

    return {
      tag: item.tag as string,
      name: item.name as string | undefined,
      server,
      options,
    };
  });
}

export function extractWebViewOptions(
  optionsMap: YamlMap | undefined,
): WebViewOptions {
  if (!optionsMap) {
    return {
      useAllRemote: false,
      useOfflineMode: false,
      matrixMobileServlet: 'matrix-mobile',
      integratedRefreshUpdateType: 'COMPLEX',
      android: {
        useOnBackPressed: true,
        useFileDownloadLikeBrowser: true,
        usePostMessage: true,
      },
      ios: {
        syncLocalhostCookie: false,
      },
    };
  }

  // pluginPolicy 는 native-only SoT 다. ConfigConverter(YAML 경로)는 이를 의도적으로
  // 전달하지 않으며, native 가 자기 config 소스(암호화 config decrypt)에서 직접 등록한다.
  // YAML 에 pluginPolicy 가 있는데 native config 소스 없이 ConfigConverter 만 쓰면 plugin 이
  // 등록되지 않으므로, silent drop 대신 경고로 surface 한다. (Flutter ConfigConverter 와 동일)
  if ('pluginPolicy' in optionsMap) {
    console.warn(
      '[MatrixConfigConverter] pluginPolicy 는 ConfigConverter 경로로 전달되지 않습니다(native-only SoT). ' +
        'plugin 을 쓰려면 native config 소스(암호화 config) 또는 addPlugin API 를 사용하세요.',
    );
  }

  const androidMap = optionsMap.android as YamlMap | undefined;
  const iosMap = optionsMap.ios as YamlMap | undefined;

  function getStringField(fieldName: string): string | undefined {
    const common = optionsMap![fieldName] as string | undefined;
    const androidVal = androidMap?.[fieldName] as string | undefined;
    const iosVal = iosMap?.[fieldName] as string | undefined;
    return common ?? androidVal ?? iosVal;
  }

  function getBoolField(fieldName: string): boolean | undefined {
    const common = optionsMap![fieldName] as boolean | undefined;
    const androidVal = androidMap?.[fieldName] as boolean | undefined;
    const iosVal = iosMap?.[fieldName] as boolean | undefined;
    return common ?? androidVal ?? iosVal;
  }

  let androidOptions: AndroidWebViewOptions | undefined;
  if (androidMap) {
    androidOptions = {
      useOnBackPressed: (androidMap.useOnBackPressed as boolean) ?? true,
      useFileDownloadLikeBrowser:
        (androidMap.useFileDownloadLikeBrowser as boolean) ?? true,
      usePostMessage: (androidMap.usePostMessage as boolean) ?? true,
      storagePath: androidMap.storagePath as string | undefined,
      webViewId: androidMap.webViewId as string | undefined,
      webViewFontList: asStringArray(androidMap.webViewFontList),
      exceptionServiceFilterList: asStringArray(
        androidMap.exceptionServiceFilterList,
      ),
      additionalAllowedOrigins: asStringArray(
        androidMap.additionalAllowedOrigins,
      ),
      useUserResources: androidMap.useUserResources as boolean | undefined,
    };
  }

  let iosOptions: IOSWebViewOptions | undefined;
  if (iosMap) {
    iosOptions = {
      syncLocalhostCookie: (iosMap.syncLocalhostCookie as boolean) ?? false,
      useUserResources: iosMap.useUserResources as boolean | undefined,
    };
  }

  return {
    useAllRemote: (optionsMap.useAllRemote as boolean) ?? false,
    useOfflineMode: (optionsMap.useOfflineMode as boolean) ?? false,
    matrixMobileServlet:
      (optionsMap.matrixMobileServlet as string) ?? 'matrix-mobile',
    isInspectable: getBoolField('isInspectable') ?? false,
    useDebugTools: getBoolField('useDebugTools') ?? false,
    integratedRefreshUpdateType: getStringField(
      'integratedRefreshUpdateType',
    ),
    isWebsquare: getBoolField('isWebsquare'),
    websquareSpVersion: getStringField('websquareSpVersion'),
    android: androidOptions,
    ios: iosOptions,
  };
}

export function toJsonString(webViews: WebViewConfig[]): string {
  const payload = {
    webViews: webViews.map(webViewConfigToJson),
  };
  return JSON.stringify(payload);
}

function asStringArray(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  return value.map((v) => String(v));
}
