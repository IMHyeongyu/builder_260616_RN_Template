export interface MatrixDebugToolsConfig {
  /** false면 모든 호출이 NoOp. 기본값: true */
  enabled?: boolean;
  /** 초기화 직후 인디케이터 자동 표시. 기본값: true */
  showIndicator?: boolean;
}

export type MatrixDebugToolsEvent = 'onShow' | 'onHide';

export interface MatrixDebugToolsEventPayload {
  onShow: { source: 'user' | 'api' };
  onHide: { source: 'user' | 'api' };
}

export interface MatrixDebugToolsSubscription {
  remove(): void;
}
