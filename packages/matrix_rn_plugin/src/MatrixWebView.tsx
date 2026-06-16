import React, { forwardRef, useImperativeHandle, useRef } from 'react';
import type { LayoutChangeEvent, ViewStyle } from 'react-native';
import NativeMatrixWebView, {
  Commands,
  type MatrixCreatedEvent,
  type MatrixStartedEvent,
  type MatrixWebViewCreatedEvent,
  type MatrixErrorEvent,
  type BridgeMessageEvent,
} from './NativeMatrixWebView';
import {
  MatrixHostPlugin,
  type MatrixHostPluginDispatchResult,
} from './MatrixHostPlugin';

export interface MatrixWebViewRef {
  create(): void;
  start(): void;
  makeWebView(): void;
  loadStartPage(): void;
  loadMatrixUrl(url: string): void;
  callBack(tag: string, callbackId: string, resultJson: string): void;
}

export interface MatrixWebViewProps {
  tag: string;
  serverDataJson?: string;
  style?: ViewStyle;
  onLayout?: (event: LayoutChangeEvent) => void;
  onMatrixCreated?: (event: MatrixCreatedEvent) => void;
  onMatrixStarted?: (event: MatrixStartedEvent) => void;
  onMatrixWebViewCreated?: (event: MatrixWebViewCreatedEvent) => void;
  onMatrixError?: (event: MatrixErrorEvent) => void;
  onBridgeMessage?: (event: BridgeMessageEvent) => void;
  onBackPressed?: () => void;
  onDismissLoadingLayout?: () => void;
}

type NativeComponentRef = React.ElementRef<typeof NativeMatrixWebView>;

const HOST_CALLBACK_PRESERVE_ENVELOPE = '__matrixHostPreserveEnvelope';

function stringifyDispatchResult(
  result: MatrixHostPluginDispatchResult,
): string {
  try {
    return JSON.stringify({
      ...result,
      [HOST_CALLBACK_PRESERVE_ENVELOPE]: true,
    });
  } catch (_error) {
    return JSON.stringify({
      statusCode: 2000,
      msg: 'HOST_PLUGIN_RESULT_SERIALIZE_FAILED',
      data: null,
      [HOST_CALLBACK_PRESERVE_ENVELOPE]: true,
    });
  }
}

export const MatrixWebView = forwardRef<MatrixWebViewRef, MatrixWebViewProps>(
  function MatrixWebViewInner(props, ref) {
    const nativeRef = useRef<NativeComponentRef>(null);

    useImperativeHandle(ref, () => ({
      create() {
        if (nativeRef.current) {
          Commands.create(nativeRef.current);
        }
      },
      start() {
        if (nativeRef.current) {
          Commands.start(nativeRef.current);
        }
      },
      makeWebView() {
        if (nativeRef.current) {
          Commands.makeWebView(nativeRef.current);
        }
      },
      loadStartPage() {
        if (nativeRef.current) {
          Commands.loadStartPage(nativeRef.current);
        }
      },
      loadMatrixUrl(url: string) {
        if (nativeRef.current) {
          Commands.loadMatrixUrl(nativeRef.current, url);
        }
      },
      callBack(tag: string, callbackId: string, resultJson: string) {
        if (nativeRef.current) {
          Commands.callBack(
            nativeRef.current,
            tag,
            callbackId,
            resultJson,
          );
        }
      },
    }));

    const sendHostPluginCallback = (
      event: BridgeMessageEvent,
      result: MatrixHostPluginDispatchResult,
    ) => {
      if (nativeRef.current) {
        Commands.callBack(
          nativeRef.current,
          event.tag,
          event.callbackId,
          stringifyDispatchResult(result),
        );
      }
    };

    const handleBridgeMessage = (e: {nativeEvent: BridgeMessageEvent}) => {
      const event = e.nativeEvent;
      const service = event.service ?? '';
      const hasService = service.trim().length > 0;

      if (!hasService) {
        if (props.onBridgeMessage) {
          props.onBridgeMessage(event);
        }
        return;
      }

      if (hasService && nativeRef.current) {
        void MatrixHostPlugin.dispatch({...event, service})
          .then(result => sendHostPluginCallback(event, result))
          .catch(_error =>
            sendHostPluginCallback(event, {
              statusCode: 2000,
              msg: 'HOST_PLUGIN_ERROR',
              data: null,
            }),
          );
      }
    };

    return (
      <NativeMatrixWebView
        ref={nativeRef}
        tag={props.tag}
        serverDataJson={props.serverDataJson}
        style={props.style}
        onLayout={props.onLayout}
        onMatrixCreated={
          props.onMatrixCreated
            ? (e: {nativeEvent: MatrixCreatedEvent}) =>
                props.onMatrixCreated!(e.nativeEvent)
            : undefined
        }
        onMatrixStarted={
          props.onMatrixStarted
            ? (e: {nativeEvent: MatrixStartedEvent}) =>
                props.onMatrixStarted!(e.nativeEvent)
            : undefined
        }
        onMatrixWebViewCreated={
          props.onMatrixWebViewCreated
            ? (e: {nativeEvent: MatrixWebViewCreatedEvent}) =>
                props.onMatrixWebViewCreated!(e.nativeEvent)
            : undefined
        }
        onMatrixError={
          props.onMatrixError
            ? (e: {nativeEvent: MatrixErrorEvent}) =>
                props.onMatrixError!(e.nativeEvent)
            : undefined
        }
        onBridgeMessage={handleBridgeMessage}
        onBackPressed={
          props.onBackPressed
            ? () => props.onBackPressed!()
            : undefined
        }
        onDismissLoadingLayout={
          props.onDismissLoadingLayout
            ? () => props.onDismissLoadingLayout!()
            : undefined
        }
      />
    );
  },
);
