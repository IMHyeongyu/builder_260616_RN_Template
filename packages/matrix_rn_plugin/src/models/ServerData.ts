export interface ServerData {
  name?: string;
  appId: string;
  url: string;
  context?: string;
  localWebServerPort?: number;
  startPage?: string;
  serviceFilter?: string;
  frameworkType?: string;
}

export function createDefaultServerData(
  appId: string,
  url: string,
): ServerData {
  return { appId, url, localWebServerPort: 24680 };
}

export function serverDataFromJson(json: Record<string, unknown>): ServerData {
  return {
    name: json.name as string | undefined,
    appId: json.appId as string,
    url: json.url as string,
    context: json.context as string | undefined,
    localWebServerPort: (json.localWebServerPort as number) ?? 24680,
    startPage: json.startPage as string | undefined,
    serviceFilter: json.serviceFilter as string | undefined,
    frameworkType: json.frameworkType as string | undefined,
  };
}

export function serverDataToJson(data: ServerData): Record<string, unknown> {
  const result: Record<string, unknown> = {
    appId: data.appId,
    url: data.url,
    localWebServerPort: data.localWebServerPort ?? 24680,
  };
  if (data.name != null) result.name = data.name;
  if (data.context != null) result.context = data.context;
  if (data.startPage != null) result.startPage = data.startPage;
  if (data.serviceFilter != null) result.serviceFilter = data.serviceFilter;
  if (data.frameworkType != null) result.frameworkType = data.frameworkType;
  return result;
}
