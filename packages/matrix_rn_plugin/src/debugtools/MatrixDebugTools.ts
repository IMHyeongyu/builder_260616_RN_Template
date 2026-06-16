import { NativeEventEmitter } from 'react-native';
import NativeMatrixDebugTools from './NativeMatrixDebugTools';
import type {
  MatrixDebugToolsConfig,
  MatrixDebugToolsEvent,
  MatrixDebugToolsEventPayload,
  MatrixDebugToolsSubscription,
} from './types';

const isProductionNoOp = !__DEV__;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const eventEmitter = NativeMatrixDebugTools
  ? new NativeEventEmitter(NativeMatrixDebugTools as any)
  : null;

class MatrixDebugToolsImpl {
  private initialized = false;
  private visible = false;

  initialize(config: MatrixDebugToolsConfig = {}): void {
    if (isProductionNoOp) return;
    if (this.initialized) return;

    const enabled = config.enabled ?? true;
    const showIndicator = config.showIndicator ?? true;
    if (!enabled) return;

    NativeMatrixDebugTools?.initialize(JSON.stringify({ showIndicator }));
    this.initialized = true;
    if (showIndicator) {
      this.visible = true;
    }
  }

  show(): void {
    if (isProductionNoOp || !this.initialized) return;
    NativeMatrixDebugTools?.show();
    this.visible = true;
  }

  hide(): void {
    if (isProductionNoOp || !this.initialized) return;
    NativeMatrixDebugTools?.hide();
    this.visible = false;
  }

  toggle(): void {
    if (isProductionNoOp || !this.initialized) return;
    if (this.visible) this.hide();
    else this.show();
  }

  isEnabled(): boolean {
    return !isProductionNoOp && this.initialized && this.visible;
  }

  addListener<K extends MatrixDebugToolsEvent>(
    event: K,
    handler: (payload: MatrixDebugToolsEventPayload[K]) => void,
  ): MatrixDebugToolsSubscription {
    if (isProductionNoOp || !eventEmitter) {
      return { remove: () => {} };
    }
    const sub = eventEmitter.addListener(
      event,
      (payload: MatrixDebugToolsEventPayload[K]) => {
        if (event === 'onShow') this.visible = true;
        else if (event === 'onHide') this.visible = false;
        handler(payload);
      },
    );
    return { remove: () => sub.remove() };
  }
}

export const MatrixDebugTools = new MatrixDebugToolsImpl();
