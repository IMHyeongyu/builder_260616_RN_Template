# Matrix RN Plugin

Matrix Mobile React Native 네이티브 브릿지 플러그인.

## 개요

Matrix Mobile 네이티브 코어(Android/iOS)와 React Native 앱을 연결하는 브릿지 플러그인입니다. React Native의 신규 아키텍처(New Architecture)를 기반으로 구현되었습니다.

- **TurboModule** (`NativeMatrixPlugin`): 앱 전역 생명주기 및 설정 관리
- **Fabric Native Component** (`MatrixWebView`): WebView 렌더링 및 이벤트 처리

## 아키텍처

```
React Native App
       │
       ├── NativeMatrixPlugin (TurboModule)
       │       setBuildConfig / setUnifiedConfig / addPlugin / ...
       │
       └── MatrixWebView (Fabric Native Component)
               Props: tag, serverDataJson, onMatrixCreated, ...
               Commands: create, start, makeWebView, loadStartPage, ...
               │
               ▼
       ┌──────────────────────────┐
       │  Android: MatrixRNModule │   iOS: MatrixRNModule.swift
       │  MatrixRNWebViewManager  │   MatrixRNWebViewManager.swift
       └──────────────────────────┘
               │
               ▼
       Matrix Native Core (AAR / XCFramework)
       MatrixMobile — WebView Engine, InAppUpdate, JS Bridge
```

## API

### NativeMatrixPlugin (TurboModule)

모듈 이름: `MatrixPlugin`

| 메서드 | 시그니처 | 설명 |
|--------|----------|------|
| `getPlatformVersion` | `() => Promise<string>` | 플랫폼 버전 조회 (예: `"Android 14"`) |
| `setBuildConfig` | `(configJson: string) => void` | 빌드 설정 JSON 주입 (`BuildConfigData`) |
| `setCommonJsPath` | `(path: string) => void` | 공통 JS 에셋 경로 설정 |
| `setUnifiedConfig` | `(webViewsJson: string) => void` | WebView 통합 설정 JSON 주입 |
| `getUnifiedConfig` | `() => Promise<string>` | 현재 적용된 통합 설정 조회 |
| `addPlugin` | `(tag: string, service: string, className: string) => void` | 네이티브 플러그인 동적 등록 (per-WebView, tag 별) |
| `addPluginToAll` | `(service: string, className: string) => void` | **process-level fan-out 등록** — 모든 WebView (현재 + 미래) 에 자동 등록 (본 PR) |
| `removePlugin` | `(tag: string, service: string) => void` | 네이티브 플러그인 동적 해제 |
| `getRegisteredPlugins` | `(tag: string) => Promise<string[]>` | 등록된 플러그인 목록 조회 |
| `addListener` | `(eventName: string) => void` | 이벤트 리스너 등록 (`"MatrixLog"` 지원) |
| `removeListeners` | `(count: number) => void` | 이벤트 리스너 해제 |

### MatrixWebView (Fabric Native Component)

컴포넌트 이름: `MatrixWebView`

#### Props

| Prop | 타입 | 필수 | 설명 |
|------|------|------|------|
| `tag` | `string` | 필수 | WebView 식별자 (YAML `webViews[].tag`와 일치) |
| `serverDataJson` | `string` | 선택 | 서버 접속 정보 JSON (`ServerData` 직렬화) |
| `onMatrixCreated` | `(event: MatrixCreatedEvent) => void` | 선택 | `create()` 완료 콜백 |
| `onMatrixStarted` | `(event: MatrixStartedEvent) => void` | 선택 | `start()` 완료 콜백 |
| `onMatrixWebViewCreated` | `(event: MatrixWebViewCreatedEvent) => void` | 선택 | WebView 생성 완료 콜백 |
| `onMatrixError` | `(event: MatrixErrorEvent) => void` | 선택 | 에러 발생 콜백 (`errorCode`, `errorMessage`, `errorReason`) |
| `onBridgeMessage` | `(event: BridgeMessageEvent) => void` | 선택 | JS 브릿지 메시지 수신 콜백 (`action`, `params`, `callbackId`) |
| `onBackPressed` | `() => void` | 선택 | Android 뒤로가기 버튼 이벤트 |
| `onDismissLoadingLayout` | `() => void` | 선택 | 로딩 화면 해제 요청 콜백 |

#### Commands (ref를 통해 호출)

| Command | 시그니처 | 설명 |
|---------|----------|------|
| `create` | `() => void` | Matrix 인스턴스 생성 (첫 단계) |
| `start` | `() => void` | 초기화 시작 및 InAppUpdate 실행 |
| `makeWebView` | `() => void` | WebView 인스턴스 생성 |
| `loadStartPage` | `() => void` | 시작 페이지 로드 |
| `loadMatrixUrl` | `(url: string) => void` | 지정 URL로 이동 |
| `callBack` | `(tag: string, callbackId: string, resultJson: string) => void` | JS 브릿지 응답 전송 |

### 주요 모델

#### ServerData

| 필드 | 타입 | 설명 |
|------|------|------|
| `appId` | `string` | 앱 식별자 |
| `url` | `string` | 서버 기본 URL |
| `context` | `string?` | 서버 컨텍스트 경로 |
| `localWebServerPort` | `number?` | iOS 로컬 WebServer 포트 (기본값: `24680`) |
| `startPage` | `string?` | 시작 페이지 경로 |
| `serviceFilter` | `string?` | 서비스 필터 패턴 |
| `frameworkType` | `string?` | 프레임워크 타입 |

#### WebViewOptions

| 필드 | 타입 | 설명 |
|------|------|------|
| `useAllRemote` | `boolean?` | 모든 리소스를 원격에서 로드 |
| `useOfflineMode` | `boolean?` | 오프라인 전용 모드 |
| `matrixMobileServlet` | `string?` | 서블릿 경로 (기본값: `"matrix-mobile"`) |
| `isWebsquare` | `boolean?` | WebSquare 프레임워크 사용 여부 |
| `android` | `AndroidWebViewOptions?` | Android 전용 옵션 |
| `ios` | `IOSWebViewOptions?` | iOS 전용 옵션 |

## 설치

### 사전 요구사항

- React Native 0.79 이상
- iOS 15.0 이상
- Android minSdk 24, targetSdk 36
- Kotlin 2.0+, Java 17

### npm

```bash
npm install matrix-rn-plugin
```

### iOS

```bash
cd ios && pod install
```

podspec에서 `ios/Libs/` 디렉토리의 XCFramework를 자동으로 링크합니다. `ios/Libs/` 는 `base/` · `plugins/<id>/` · `shared/` 로 나뉘며, 항상 링크되는 인프라(Core / DebugTools / GCDWebServers / ZipArchive)는 `ios/Libs/base/` 에, 선택 plugin XCFramework는 `ios/Libs/plugins/<id>/` 에, 그 plugin이 의존하는 외부 Framework는 `ios/Libs/shared/` 한 곳에 1부씩 모입니다 (중복 0). (Plugins ZIP 안에서는 `plugins/<id>/` 폴더가 자기완결이라 의존 Framework가 plugin 폴더에 동봉되며, 템플릿/앱 복사 시 의존 Framework만 `shared/` 로 모입니다.)

### Android

Gradle 자동 링킹이 적용됩니다. 별도 설정 없이 사용 가능합니다.

개발 환경에서는 `:matrix_native_core`와 `:matrix_native_plugins` 프로젝트를 직접 참조합니다. 배포 환경에서는 `android/libs/` 하위 AAR을 `compileOnly`로 재귀 참조합니다. `android/libs/` 는 `base/` · `plugins/<id>/` · `shared/` 로 나뉘며, 항상 링크되는 인프라(Core / DebugTools)는 `android/libs/base/` 에, 선택 plugin 자기 AAR은 `android/libs/plugins/<id>/` 에, 그 plugin이 의존하는 외부 AAR은 `android/libs/shared/` 한 곳에 1부씩 모입니다 (중복 0). (Plugins ZIP 안에서는 `plugins/<id>/` 폴더가 자기완결이라 의존 AAR이 plugin 폴더에 동봉되며, 템플릿/앱 복사 시 의존 AAR만 `shared/` 로 모입니다.)

## 사용 예시

### 초기화 (앱 시작 시)

```tsx
import NativeMatrixPlugin from 'matrix-rn-plugin';
import {
  parseMainConfig,
  extractWebViewsFromProfile,
  toJsonString,
} from 'matrix-rn-plugin';

// 1. YAML 설정 파싱 후 통합 설정 주입
const webViews = extractWebViewsFromProfile(profileYamlContent);
NativeMatrixPlugin.setUnifiedConfig(toJsonString(webViews));

// 2. 빌드 설정 주입
NativeMatrixPlugin.setBuildConfig(JSON.stringify(buildConfig));
```

### WebView 렌더링

```tsx
import React, { useRef, useCallback } from 'react';
import { View } from 'react-native';
import { MatrixWebView, serverDataToJson } from 'matrix-rn-plugin';
import type { MatrixWebViewRef } from 'matrix-rn-plugin';

export function WebViewScreen() {
  const webViewRef = useRef<MatrixWebViewRef>(null);
  const isReady = useRef(false);

  const serverDataJson = JSON.stringify(serverDataToJson({
    appId: 'com.example.app',
    url: 'http://192.168.0.1:8080',
  }));

  // 레이아웃 완료 후 create() 호출
  const handleLayout = useCallback(() => {
    if (!isReady.current) {
      isReady.current = true;
      webViewRef.current?.create();
    }
  }, []);

  return (
    <View style={{ flex: 1 }}>
      <MatrixWebView
        ref={webViewRef}
        tag="main"
        serverDataJson={serverDataJson}
        style={{ flex: 1 }}
        onLayout={handleLayout}
        onMatrixCreated={() => webViewRef.current?.start()}
        onMatrixStarted={() => webViewRef.current?.makeWebView()}
        onMatrixWebViewCreated={() => webViewRef.current?.loadStartPage()}
        onMatrixError={(e) => console.error(e.errorMessage)}
        onBridgeMessage={(e) => {
          // JS 브릿지 요청 처리 후 응답 전송
          webViewRef.current?.callBack(e.tag, e.callbackId, JSON.stringify({ statusCode: 1000 }));
        }}
      />
    </View>
  );
}
```

WebView 생명주기 순서: `create()` → `onMatrixCreated` → `start()` → `onMatrixStarted` → `makeWebView()` → `onMatrixWebViewCreated` → `loadStartPage()`

### 커스텀 플러그인 등록 — `addPluginToAll` (본 PR)

모든 WebView (현재 + 미래) 에 같은 플러그인을 자동 등록하는 process-level fan-out API. Native Core `MatrixMobile.addPluginToAll(service, className)` 와 1:1 대칭.

```tsx
import { useEffect } from 'react';
import { Platform } from 'react-native';
import NativeMatrixPlugin from 'matrix-rn-plugin';

export default function App() {
  useEffect(() => {
    // 모든 WebView 에 자동 등록 — 한 번 add 만 해두면 끝.
    // per-WebView 인스턴스 격리는 보존 — 각 WebView 의 PluginRegistry / PluginManager
    // 가 자체 lazy-init 으로 별개 인스턴스 생성.
    NativeMatrixPlugin.addPluginToAll(
      'MyCustomPlugin',
      Platform.OS === 'ios'
        ? 'MatrixRNTemplate.MyCustomPlugin'
        : 'matrix.rn.template.plugins.MyCustomPlugin',
    );
  }, []);

  return <WebViewScreen />;
}
```

#### RN bridge timing 함정 — module top-level 호출 금지

**RN Android 에서 module top-level 호출은 silent fail 가능**. JS 모듈 평가 시점 (import 시점) 은 TurboModule 초기화 전이라 native 측에 도달하지 못해 silent fail 합니다.

```typescript
// 금지 — module top-level 호출은 RN AOS 에서 silent fail
import NativeMatrixPlugin from 'matrix-rn-plugin';
NativeMatrixPlugin.addPluginToAll('MyPlugin', '...');   // 실행 안 될 수 있음

// 권장 — useEffect mount 후 호출 (TurboModule 활성화 보장 시점)
useEffect(() => {
  NativeMatrixPlugin.addPluginToAll('MyPlugin', '...');
}, []);
```

**더 이른 시점 필요 시**: `MainActivity.kt` (Android) 또는 `AppDelegate.swift` (iOS) 에서 native API 를 직접 호출하세요 — `MatrixMobile.addPluginToAll(...)` 은 companion `@JvmStatic` / `@objc public static` 이라 RN bridge 활성화 전에도 안전합니다.

```kotlin
// MainActivity.kt — RN bridge 보다 먼저 등록 가능
import matrix.mobile.MatrixMobile

class MainActivity : ReactActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        MatrixMobile.addPluginToAll(
            "MyCustomPlugin",
            "matrix.rn.template.plugins.MyCustomPlugin"
        )
    }
}
```

자세한 cross-platform 정리: [docs/custom-plugin-guide.md](../../docs/custom-plugin-guide.md) — `addPlugin` vs `addPluginToAll` 선택 가이드 + 자원 점유형 / stateless / WebView 별 행동 차이 시나리오 분기.

## 디렉토리 구조

```
client/matrix_rn_plugin/
├── src/
│   ├── index.ts                      # 공개 API 진입점
│   ├── NativeMatrixPlugin.ts         # TurboModule Codegen 스펙
│   ├── NativeMatrixWebView.ts        # Fabric 컴포넌트 Codegen 스펙
│   ├── MatrixWebView.tsx             # forwardRef 래퍼 컴포넌트
│   ├── config/
│   │   └── ConfigConverter.ts        # YAML → JSON 변환 유틸리티
│   └── models/
│       ├── ServerData.ts             # 서버 접속 정보 모델
│       ├── WebViewOptions.ts         # WebView 옵션 모델
│       ├── WebViewConfig.ts          # WebView 전체 설정 모델
│       └── MatrixModels.ts           # 공통 모델 (MatrixError, BridgeMessage 등)
├── android/
│   └── src/main/kotlin/matrix/rn/plugin/
│       ├── MatrixRNModule.kt         # TurboModule 구현
│       ├── MatrixRNWebView.kt        # Fabric View 구현
│       ├── MatrixRNWebViewManager.kt # ViewManager 구현
│       ├── MatrixRNPackage.kt        # RN 패키지 등록
│       ├── MatrixRNBridgePlugin.kt   # JS 브릿지 플러그인
│       ├── MatrixRNCallbackHub.kt    # 콜백 허브
│       └── MatrixRNMobileProvider.kt # MatrixMobile 인스턴스 관리
├── ios/
│   └── MatrixRNPlugin/
│       ├── MatrixRNModule.swift      # TurboModule 구현
│       ├── MatrixRNWebView.swift     # Fabric View 구현
│       └── MatrixRNWebViewManager.swift  # ViewManager 구현
├── matrix-rn-plugin.podspec          # iOS CocoaPods 설정
└── package.json
```

## 라이선스

UNLICENSED — inswave systems 전용 소프트웨어. 무단 배포 금지.
