export interface MatrixError {
  errorCode: string;
  errorMessage: string;
  errorReason?: string;
}

export interface BridgeMessage {
  tag: string;
  action: string;
  params: string;
  callbackId: string;
}

export interface NativeConfig {
  localResources?: Record<string, string>;
  wsEngineVersionInfo?: Record<string, string>;
  useFlutter?: boolean;
  useLocalLicenseVerification?: boolean;
}

export function matrixErrorFromJson(
  json: Record<string, unknown>,
): MatrixError {
  return {
    errorCode: (json.errorCode as string) ?? '',
    errorMessage: (json.errorMessage as string) ?? '',
    errorReason: json.errorReason as string | undefined,
  };
}

export function bridgeMessageFromJson(
  json: Record<string, unknown>,
): BridgeMessage {
  return {
    tag: json.tag as string,
    action: json.action as string,
    params: json.params as string,
    callbackId: json.callbackId as string,
  };
}

export function nativeConfigFromJson(
  json: Record<string, unknown>,
): NativeConfig {
  return {
    localResources: json.localResources as Record<string, string> | undefined,
    wsEngineVersionInfo: json.wsEngineVersionInfo as
      | Record<string, string>
      | undefined,
    useFlutter: json.useFlutter as boolean | undefined,
    useLocalLicenseVerification: json.useLocalLicenseVerification as boolean | undefined,
  };
}

export function nativeConfigToJson(
  config: NativeConfig,
): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  if (config.localResources != null)
    result.localResources = config.localResources;
  if (config.wsEngineVersionInfo != null)
    result.wsEngineVersionInfo = config.wsEngineVersionInfo;
  if (config.useFlutter != null) result.useFlutter = config.useFlutter;
  if (config.useLocalLicenseVerification != null)
    result.useLocalLicenseVerification = config.useLocalLicenseVerification;
  return result;
}
