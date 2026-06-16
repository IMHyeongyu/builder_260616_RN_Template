import type React from 'react';
import type { HostComponent, ViewProps } from 'react-native';
import type {
  DirectEventHandler,
  Int32,
} from 'react-native/Libraries/Types/CodegenTypes';
import codegenNativeComponent from 'react-native/Libraries/Utilities/codegenNativeComponent';
import codegenNativeCommands from 'react-native/Libraries/Utilities/codegenNativeCommands';

export interface MatrixCreatedEvent {
  tag: string;
}

export interface MatrixStartedEvent {
  tag: string;
}

export interface MatrixWebViewCreatedEvent {
  tag: string;
}

export interface MatrixErrorEvent {
  tag: string;
  errorCode: string;
  errorMessage: string;
  errorReason: string;
}

export interface BridgeMessageEvent {
  tag: string;
  service: string;
  action: string;
  params: string;
  callbackId: string;
}

export interface BackPressedEvent {
  target: Int32;
}

export interface DismissLoadingLayoutEvent {
  target: Int32;
}

export interface NativeMatrixWebViewProps extends ViewProps {
  tag: string;
  serverDataJson?: string;
  onMatrixCreated?: DirectEventHandler<MatrixCreatedEvent>;
  onMatrixStarted?: DirectEventHandler<MatrixStartedEvent>;
  onMatrixWebViewCreated?: DirectEventHandler<MatrixWebViewCreatedEvent>;
  onMatrixError?: DirectEventHandler<MatrixErrorEvent>;
  onBridgeMessage?: DirectEventHandler<BridgeMessageEvent>;
  onBackPressed?: DirectEventHandler<BackPressedEvent>;
  onDismissLoadingLayout?: DirectEventHandler<DismissLoadingLayoutEvent>;
}

type ComponentType = HostComponent<NativeMatrixWebViewProps>;

export interface NativeMatrixWebViewCommands {
  create: (viewRef: React.ElementRef<ComponentType>) => void;
  start: (viewRef: React.ElementRef<ComponentType>) => void;
  makeWebView: (viewRef: React.ElementRef<ComponentType>) => void;
  loadStartPage: (viewRef: React.ElementRef<ComponentType>) => void;
  loadMatrixUrl: (
    viewRef: React.ElementRef<ComponentType>,
    url: string,
  ) => void;
  callBack: (
    viewRef: React.ElementRef<ComponentType>,
    tag: string,
    callbackId: string,
    resultJson: string,
  ) => void;
}

export const Commands =
  codegenNativeCommands<NativeMatrixWebViewCommands>({
    supportedCommands: [
      'create',
      'start',
      'makeWebView',
      'loadStartPage',
      'loadMatrixUrl',
      'callBack',
    ],
  });

export default codegenNativeComponent<NativeMatrixWebViewProps>('MatrixWebView');
