export { default as NativeMatrixPlugin } from './NativeMatrixPlugin';
export type { Spec as NativeMatrixPluginSpec } from './NativeMatrixPlugin';

export { default as NativeMatrixWebView } from './NativeMatrixWebView';
export type {
  NativeMatrixWebViewProps,
  NativeMatrixWebViewCommands,
  MatrixCreatedEvent,
  MatrixStartedEvent,
  MatrixWebViewCreatedEvent,
  MatrixErrorEvent,
  BridgeMessageEvent,
  BackPressedEvent,
  DismissLoadingLayoutEvent,
} from './NativeMatrixWebView';

export { MatrixWebView } from './MatrixWebView';
export type { MatrixWebViewRef, MatrixWebViewProps } from './MatrixWebView';

export { MatrixHostPlugin } from './MatrixHostPlugin';
export type {
  MatrixHostPluginRequest,
  MatrixHostPluginSuccessEnvelope,
  MatrixHostPluginErrorEnvelope,
  MatrixHostPluginDispatchResult,
  MatrixHostPluginHandler,
  MatrixHostPluginActionMap,
  MatrixHostPluginRegistration,
  MatrixHostPluginDispatchEvent,
} from './MatrixHostPlugin';

export type { ServerData } from './models/ServerData';
export {
  createDefaultServerData,
  serverDataFromJson,
  serverDataToJson,
} from './models/ServerData';

export type {
  WebViewOptions,
  AndroidWebViewOptions,
  IOSWebViewOptions,
} from './models/WebViewOptions';
export {
  createDefaultWebViewOptions,
  webViewOptionsFromJson,
  webViewOptionsToJson,
} from './models/WebViewOptions';

export type { WebViewConfig } from './models/WebViewConfig';
export {
  webViewConfigFromJson,
  webViewConfigToJson,
} from './models/WebViewConfig';

export type {
  MatrixError,
  BridgeMessage,
  NativeConfig,
} from './models/MatrixModels';
export {
  matrixErrorFromJson,
  bridgeMessageFromJson,
} from './models/MatrixModels';

export {
  parseMainConfig,
  getActiveProfile,
  extractWebViewsFromProfile,
  extractWebViewOptions,
  toJsonString,
} from './config/ConfigConverter';
export type { MainConfigResult } from './config/ConfigConverter';

export { MatrixDebugTools } from './debugtools';
export type {
  MatrixDebugToolsConfig,
  MatrixDebugToolsEvent,
  MatrixDebugToolsEventPayload,
  MatrixDebugToolsSubscription,
} from './debugtools';
