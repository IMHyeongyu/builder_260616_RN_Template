import type { ServerData } from './ServerData';
import type { WebViewOptions } from './WebViewOptions';
import { serverDataFromJson, serverDataToJson } from './ServerData';
import { webViewOptionsFromJson, webViewOptionsToJson } from './WebViewOptions';

export interface WebViewConfig {
  tag: string;
  name?: string;
  server: ServerData;
  options: WebViewOptions;
}

export function webViewConfigFromJson(
  json: Record<string, unknown>,
): WebViewConfig {
  return {
    tag: json.tag as string,
    name: json.name as string | undefined,
    server: serverDataFromJson(json.server as Record<string, unknown>),
    options: webViewOptionsFromJson(json.options as Record<string, unknown>),
  };
}

export function webViewConfigToJson(
  config: WebViewConfig,
): Record<string, unknown> {
  const result: Record<string, unknown> = {
    tag: config.tag,
    server: serverDataToJson(config.server),
    options: webViewOptionsToJson(config.options),
  };
  if (config.name != null) result.name = config.name;
  return result;
}
