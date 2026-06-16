import type { TurboModule } from 'react-native';
import { TurboModuleRegistry } from 'react-native';

export interface Spec extends TurboModule {
  getPlatformVersion(): Promise<string>;
  setBuildConfig(configJson: string): void;
  setCommonJsPath(path: string): void;
  setUnifiedConfig(webViewsJson: string): void;
  getUnifiedConfig(): Promise<string>;
  loadEncryptedConfig(): Promise<string | null>;
  addPlugin(tag: string, service: string, className: string): void;
  addPluginToAll(service: string, className: string): void;
  removePlugin(tag: string, service: string): void;
  getRegisteredPlugins(tag: string): Promise<string[]>;
  addListener(eventName: string): void;
  removeListeners(count: number): void;
}

export default TurboModuleRegistry.getEnforcing<Spec>('MatrixPlugin');
