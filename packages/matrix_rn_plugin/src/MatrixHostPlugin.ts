export interface MatrixHostPluginRequest {
  tag: string;
  service: string;
  action: string;
  params: Record<string, unknown>;
  callbackId: string;
}

export interface MatrixHostPluginSuccessEnvelope {
  statusCode: 1000;
  msg: 'success';
  data: unknown;
}

export interface MatrixHostPluginErrorEnvelope {
  statusCode: number;
  msg: string;
  data: null;
}

export type MatrixHostPluginDispatchResult =
  | MatrixHostPluginSuccessEnvelope
  | MatrixHostPluginErrorEnvelope;

export type MatrixHostPluginHandler = (
  request: MatrixHostPluginRequest,
) => unknown | Promise<unknown>;

export type MatrixHostPluginActionMap = Readonly<
  Record<string, MatrixHostPluginHandler>
>;

export type MatrixHostPluginRegistration =
  | MatrixHostPluginHandler
  | MatrixHostPluginActionMap;

export interface MatrixHostPluginDispatchEvent {
  tag: string;
  service?: string;
  action: string;
  params: string;
  callbackId: string;
}

const SUCCESS_STATUS_CODE = 1000;
const ERROR_STATUS_CODE = 3000;
const NOT_FOUND_STATUS_CODE = 3004;

const registry = new Map<string, MatrixHostPluginRegistration>();

function normalizeService(service: string | undefined): string {
  return (service ?? '').trim();
}

function parseParams(params: string): Record<string, unknown> {
  const trimmed = params.trim();
  if (trimmed.length === 0) {
    return {};
  }

  try {
    const parsed = JSON.parse(trimmed) as unknown;
    if (parsed != null && typeof parsed === 'object' && !Array.isArray(parsed)) {
      return parsed as Record<string, unknown>;
    }
    return {};
  } catch (_error) {
    return {};
  }
}

function createSuccessEnvelope(
  data: unknown,
): MatrixHostPluginSuccessEnvelope {
  return {
    statusCode: SUCCESS_STATUS_CODE,
    msg: 'success',
    data,
  };
}

function createErrorEnvelope(
  statusCode: number,
  msg: string,
): MatrixHostPluginErrorEnvelope {
  return {
    statusCode,
    msg,
    data: null,
  };
}

function isEnvelope(value: unknown): value is MatrixHostPluginDispatchResult {
  if (value == null || typeof value !== 'object') {
    return false;
  }
  const candidate = value as Partial<MatrixHostPluginDispatchResult>;
  return (
    typeof candidate.statusCode === 'number' &&
    typeof candidate.msg === 'string' &&
    Object.prototype.hasOwnProperty.call(candidate, 'data')
  );
}

function createEnvelope(value: unknown): MatrixHostPluginDispatchResult {
  if (isEnvelope(value)) {
    return value;
  }
  return createSuccessEnvelope(value);
}

function isActionMap(
  registration: MatrixHostPluginRegistration,
): registration is MatrixHostPluginActionMap {
  return typeof registration !== 'function';
}

export const MatrixHostPlugin = {
  add(service: string, handler: MatrixHostPluginRegistration): void {
    const normalizedService = normalizeService(service);
    if (normalizedService.length === 0) {
      throw new Error('service must not be empty');
    }
    registry.set(normalizedService, handler);
  },

  remove(service: string): boolean {
    return registry.delete(normalizeService(service));
  },

  clear(): void {
    registry.clear();
  },

  isRegistered(service: string | undefined): boolean {
    return registry.has(normalizeService(service));
  },

  registeredServices(): string[] {
    return Array.from(registry.keys());
  },

  async dispatch(
    event: MatrixHostPluginDispatchEvent,
  ): Promise<MatrixHostPluginDispatchResult> {
    const service = normalizeService(event.service);
    const registration = registry.get(service);
    if (registration == null) {
      return createErrorEnvelope(
        NOT_FOUND_STATUS_CODE,
        `Host plugin '${service}' is not registered`,
      );
    }

    const request: MatrixHostPluginRequest = {
      tag: event.tag,
      service,
      action: event.action,
      params: parseParams(event.params),
      callbackId: event.callbackId,
    };

    try {
      if (isActionMap(registration)) {
        const hasAction = Object.prototype.hasOwnProperty.call(
          registration,
          event.action,
        );
        const actionHandler = hasAction ? registration[event.action] : undefined;
        if (typeof actionHandler !== 'function') {
          return createErrorEnvelope(
            NOT_FOUND_STATUS_CODE,
            `Host plugin action '${event.action}' is not registered`,
          );
        }
        return createEnvelope(await actionHandler(request));
      }

      return createEnvelope(await registration(request));
    } catch {
      return createErrorEnvelope(ERROR_STATUS_CODE, 'HOST_PLUGIN_ERROR');
    }
  },
};
