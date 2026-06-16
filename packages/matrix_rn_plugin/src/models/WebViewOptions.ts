export interface AndroidWebViewOptions {
  useOnBackPressed?: boolean;
  useFileDownloadLikeBrowser?: boolean;
  usePostMessage?: boolean;
  storagePath?: string;
  webViewId?: string;
  webViewFontList?: string[];
  exceptionServiceFilterList?: string[];
  additionalAllowedOrigins?: string[];
  useUserResources?: boolean;
}

export interface IOSWebViewOptions {
  syncLocalhostCookie?: boolean;
  useUserResources?: boolean;
}

export interface WebViewOptions {
  useAllRemote?: boolean;
  useOfflineMode?: boolean;
  matrixMobileServlet?: string;
  isInspectable?: boolean;
  useDebugTools?: boolean;
  integratedRefreshUpdateType?: string;
  isWebsquare?: boolean;
  websquareSpVersion?: string;
  android?: AndroidWebViewOptions;
  ios?: IOSWebViewOptions;
}

export function createDefaultWebViewOptions(): WebViewOptions {
  return {
    useAllRemote: false,
    useOfflineMode: false,
    matrixMobileServlet: 'matrix-mobile',
    isInspectable: false,
    useDebugTools: false,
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

export function androidOptionsFromJson(
  json: Record<string, unknown>,
): AndroidWebViewOptions {
  return {
    useOnBackPressed: (json.useOnBackPressed as boolean) ?? true,
    useFileDownloadLikeBrowser:
      (json.useFileDownloadLikeBrowser as boolean) ?? true,
    usePostMessage: (json.usePostMessage as boolean) ?? true,
    storagePath: json.storagePath as string | undefined,
    webViewId: json.webViewId as string | undefined,
    webViewFontList: json.webViewFontList as string[] | undefined,
    exceptionServiceFilterList:
      json.exceptionServiceFilterList as string[] | undefined,
    additionalAllowedOrigins:
      json.additionalAllowedOrigins as string[] | undefined,
    useUserResources: json.useUserResources as boolean | undefined,
  };
}

export function iosOptionsFromJson(
  json: Record<string, unknown>,
): IOSWebViewOptions {
  return {
    syncLocalhostCookie: (json.syncLocalhostCookie as boolean) ?? false,
    useUserResources: json.useUserResources as boolean | undefined,
  };
}

export function webViewOptionsFromJson(
  json: Record<string, unknown>,
): WebViewOptions {
  return {
    useAllRemote: (json.useAllRemote as boolean) ?? false,
    useOfflineMode: (json.useOfflineMode as boolean) ?? false,
    matrixMobileServlet:
      (json.matrixMobileServlet as string) ?? 'matrix-mobile',
    isInspectable: (json.isInspectable as boolean) ?? false,
    useDebugTools: (json.useDebugTools as boolean) ?? false,
    integratedRefreshUpdateType: json.integratedRefreshUpdateType as
      | string
      | undefined,
    isWebsquare: json.isWebsquare as boolean | undefined,
    websquareSpVersion: json.websquareSpVersion as string | undefined,
    android: json.android
      ? androidOptionsFromJson(json.android as Record<string, unknown>)
      : undefined,
    ios: json.ios
      ? iosOptionsFromJson(json.ios as Record<string, unknown>)
      : undefined,
  };
}

export function androidOptionsToJson(
  opts: AndroidWebViewOptions,
): Record<string, unknown> {
  const result: Record<string, unknown> = {
    useOnBackPressed: opts.useOnBackPressed ?? true,
    useFileDownloadLikeBrowser: opts.useFileDownloadLikeBrowser ?? true,
    usePostMessage: opts.usePostMessage ?? true,
  };
  if (opts.storagePath != null) result.storagePath = opts.storagePath;
  if (opts.webViewId != null) result.webViewId = opts.webViewId;
  if (opts.webViewFontList != null)
    result.webViewFontList = opts.webViewFontList;
  if (opts.exceptionServiceFilterList != null)
    result.exceptionServiceFilterList = opts.exceptionServiceFilterList;
  if (opts.additionalAllowedOrigins != null)
    result.additionalAllowedOrigins = opts.additionalAllowedOrigins;
  if (opts.useUserResources != null)
    result.useUserResources = opts.useUserResources;
  return result;
}

export function iosOptionsToJson(
  opts: IOSWebViewOptions,
): Record<string, unknown> {
  const result: Record<string, unknown> = {
    syncLocalhostCookie: opts.syncLocalhostCookie ?? false,
  };
  if (opts.useUserResources != null)
    result.useUserResources = opts.useUserResources;
  return result;
}

export function webViewOptionsToJson(
  opts: WebViewOptions,
): Record<string, unknown> {
  const result: Record<string, unknown> = {
    useAllRemote: opts.useAllRemote ?? false,
    useOfflineMode: opts.useOfflineMode ?? false,
    matrixMobileServlet: opts.matrixMobileServlet ?? 'matrix-mobile',
    isInspectable: opts.isInspectable ?? false,
    useDebugTools: opts.useDebugTools ?? false,
  };
  if (opts.integratedRefreshUpdateType != null)
    result.integratedRefreshUpdateType = opts.integratedRefreshUpdateType;
  if (opts.isWebsquare != null) result.isWebsquare = opts.isWebsquare;
  if (opts.websquareSpVersion != null)
    result.websquareSpVersion = opts.websquareSpVersion;
  if (opts.android != null) result.android = androidOptionsToJson(opts.android);
  if (opts.ios != null) result.ios = iosOptionsToJson(opts.ios);
  return result;
}
