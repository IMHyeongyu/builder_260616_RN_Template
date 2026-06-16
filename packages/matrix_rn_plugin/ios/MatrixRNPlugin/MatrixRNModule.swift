import Foundation
import UIKit
import MatrixMobileCore

@objcMembers
public final class MatrixRNBridgePlugin: MatrixMobilePlugin {

    public override func pluginInitialize() {
        MLog.debug(msg: "init matrixRNBridgePlugin")
    }

    public func sendToFlutter(_ callBack: CallBackManager) {
        let tag = self.webView?.tagName ?? ""
        let service = callBack.argumentDic?["service"] as? String ?? ""
        let userInfo: [String: Any] = [
            "tag": tag,
            "service": service,
            "callBack": callBack
        ]

        NotificationCenter.default.post(
            name: NSNotification.Name("MatrixFlutterBridgeMessage"),
            object: nil,
            userInfo: userInfo
        )
    }
}

@objc(MatrixPlugin)
final class MatrixRNModule: RCTEventEmitter {

    private var hasListeners = false
    private static let bridgePluginRegistrationLock = NSLock()
    private static var didRegisterBridgePlugins = false

    /// Provider 약참조 캐시 (PR #102 R4-N2).
    /// 매 addPlugin / removePlugin / getRegisteredPlugins 호출마다
    /// `MatrixMobileProvider.getInstanceOrNull()` 의 sync queue 진입 비용을 회피.
    /// Flutter iOS bridge 와 동일 패턴.
    private weak var cachedMatrixMobile: MatrixMobile?

    /// Provider 슬롯에서 MatrixMobile 인스턴스를 조회하되, 약참조 캐시를 우선 사용한다.
    private func currentMatrixMobile() -> MatrixMobile? {
        if let cached = cachedMatrixMobile { return cached }
        if let mm = MatrixMobileProvider.getInstanceOrNull() {
            cachedMatrixMobile = mm
            return mm
        }
        return nil
    }

    override init() {
        super.init()
        Self.registerBridgePluginsOnce()
    }

    // MARK: - RCTEventEmitter

    override static func requiresMainQueueSetup() -> Bool {
        return true
    }

    override func supportedEvents() -> [String] {
        return ["MatrixLog"]
    }

    private static func registerBridgePluginsOnce() {
        bridgePluginRegistrationLock.lock()
        if didRegisterBridgePlugins {
            bridgePluginRegistrationLock.unlock()
            return
        }
        didRegisterBridgePlugins = true
        bridgePluginRegistrationLock.unlock()

        let className = String(reflecting: MatrixRNBridgePlugin.self)
        for service in ["MatrixFlutterBridgePlugin", "MatrixFlutterBridge"] {
            MatrixMobile.addPluginToAll(service: service, className: className)
        }
    }

    override func startObserving() {
        hasListeners = true
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(onReceiveNativeLog(_:)),
            name: NSNotification.Name("nativelog"),
            object: nil
        )
    }

    override func stopObserving() {
        hasListeners = false
        NotificationCenter.default.removeObserver(
            self,
            name: NSNotification.Name("nativelog"),
            object: nil
        )
    }

    // MARK: - TurboModule Methods

    @objc
    func getPlatformVersion(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        resolve("iOS \(UIDevice.current.systemVersion)")
    }

    @objc
    func setBuildConfig(_ configJson: String) {
        guard let data = configJson.data(using: .utf8) else { return }

        do {
            guard let configData = try JSONSerialization.jsonObject(with: data, options: [])
                    as? [String: Any] else { return }

            if let localResource = configData["localResources"] as? [String: Any] {
                MatrixRNModule.localResourcesByAppId = localResource.reduce(
                    into: [String: String]()
                ) { result, item in
                    if let value = item.value as? String, !value.isEmpty {
                        result[item.key] = value
                    }
                }
            } else {
                MatrixRNModule.localResourcesByAppId = [:]
            }

            MatrixMobileData.shared.matrixOptions.useFlutter =
                configData["useFlutter"] as? Bool ?? false
            MatrixMobileData.shared.matrixOptions.useLocalLicenseVerification =
                configData["useLocalLicenseVerification"] as? Bool ?? false
            MatrixMobileData.shared.matrixOptions.isLoggable = true

            // RN: set commonJsPath to app bundle if not already set
            if MatrixMobileData.shared.matrixOptions.commonJsPath.isEmpty {
                MatrixMobileData.shared.matrixOptions.commonJsPath = Bundle.main.bundlePath
                NSLog("[MatrixRNModule] setBuildConfig - commonJsPath set to: %@", Bundle.main.bundlePath)
            }

            NSLog("[MatrixRNModule] setBuildConfig - useFlutter: %@, isLoggable: true",
                  MatrixMobileData.shared.matrixOptions.useFlutter ? "true" : "false")
        } catch {
            NSLog("[MatrixRNModule] setBuildConfig error: %@", error.localizedDescription)
        }
    }

    @objc
    func setCommonJsPath(_ path: String) {
        MatrixMobileData.shared.matrixOptions.commonJsPath = path
    }

    @objc
    func setUnifiedConfig(_ webViewsJson: String) {
        // native decrypt 가 보유한 pluginPolicy(native-only SoT)를 보존한다.
        // JS/TS 모델은 pluginPolicy 를 직렬화하지 않으므로 incoming 에는 누락돼 있고,
        // 그대로 덮어쓰면 native 가 풀어둔 plugin 등록 정보가 지워진다.
        MatrixMobileData.shared.unifiedConfigJson = Self.restorePluginPolicy(
            incomingJson: webViewsJson,
            existingConfigJson: MatrixMobileData.shared.unifiedConfigJson)
    }

    @objc
    func getUnifiedConfig(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        resolve(MatrixMobileData.shared.unifiedConfigJson)
    }

    @objc
    func loadEncryptedConfig(
        _ resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        // 암복호화는 MatrixMobileCore 내부에 캡슐화된 public facade 를 사용한다.
        // (ConfigDecryptor 는 internal 이라 플러그인에서 직접 접근 불가)
        // 실패 시 reject 로 JS Promise 에 에러를 그대로 전파한다 (silent nil 반환 금지).
        do {
            let jsonString = try MatrixMobile.loadEncryptedConfigFromBundle()
            resolve(jsonString)
        } catch {
            reject("LOAD_CONFIG_ERROR", error.localizedDescription, error)
        }
    }

    // Android `MatrixRNModule.kt` 와 대칭 — iOS Core
    // `MatrixMobile.addPlugin(tag:service:className:)` + per-WebView
    // `PluginRegistry` 경로를 `MatrixMobileProvider.getInstanceOrNull()` 을
    // 통해 호출한다. Provider 는 단일 슬롯 글로벌 접근자로만 동작하며,
    // multi-WebView 라우팅은 `MatrixMobile.addPlugin` 내부의 tag 매칭이 담당.

    @objc
    func addPlugin(_ tag: String, service: String, className: String) {
        // addPlugin 은 fire-and-forget 등록 명령. 부정 케이스는 PluginRegistry/
        // MatrixMobile.addPlugin 내부의 MLog.faultAlways + 첫 callPlugin 시
        // callback error 로 surface 됨.
        // Flutter/RN/Native 모두 void 통일 (옵션 D, ADR-20260427) —
        // RN TurboModule TS Spec `addPlugin: void` 와의 비대칭 제거.
        // release 빌드에서도 isLoggable 게이트 우회로 콘솔 surface.
        guard let mm = currentMatrixMobile() else {
            MLog.faultAlways(
                tag: tag,
                msg: "[addPlugin] MatrixMobile not initialized — service='\(service)' ignored")
            return
        }
        mm.addPlugin(tag: tag, service: service, className: className)
    }

    @objc
    func addPluginToAll(_ service: String, className: String) {
        // Process-level fan-out 등록 — Provider 슬롯 미초기화 여부 무관.
        // iOS Core `MatrixMobile.addPluginToAll(service:className:)` 가 static
        // 큐 (concurrent + .barrier) 에 보관 후 setInstance 시 webViewList 전체
        // fan-out, 신규 makeWebView 시 해당 WebView 단건 fan-out 한다.
        // void 반환 — 부정 입력 (blank service|className) 은 Native Core 측
        // `MLog.faultAlways` 로 surface (release isLoggable 게이트 우회).
        // Android `MatrixMobile.addPluginToAll(service, className)` 와 1:1 대칭.
        MatrixMobile.addPluginToAll(service: service, className: className)
    }

    @objc
    func removePlugin(_ tag: String, service: String) {
        // Provider 단일 슬롯 조회 — RN removePlugin 은 void TurboModule
        // 시그니처라 JS reject 불가. 미초기화 시 MLog.faultAlways 콘솔 surface
        // (release isLoggable 게이트 우회).
        guard let mm = currentMatrixMobile() else {
            MLog.faultAlways(
                tag: tag,
                msg: "[removePlugin] MatrixMobile not initialized — service='\(service)' ignored")
            return
        }
        // removePlugin Bool 결과 ("등록되어 있어 제거 성공" vs "처음부터 없음")
        // 는 RN void TurboModule 시그니처라 JS reject/return 불가 — Flutter
        // (Bool 반환 유지) 와 의도적 비대칭. follow-up: TurboModule spec 변경
        // 시 함께 처리. (addPlugin 은 옵션 D 로 양 플랫폼 모두 void 통일됨.)
        _ = mm.removePlugin(tag: tag, service: service)
    }

    @objc
    func getRegisteredPlugins(
        _ tag: String,
        resolve: @escaping RCTPromiseResolveBlock,
        reject: @escaping RCTPromiseRejectBlock
    ) {
        // Provider 단일 슬롯 조회 — 미초기화 시 reject ("0개 등록" 과
        // "미초기화" 구분 — false-empty 혼동 방지).
        guard let mm = currentMatrixMobile() else {
            reject(
                "NO_INSTANCE",
                "MatrixMobile not initialized — call after MatrixMobile.create(tag:...) ran.",
                nil)
            return
        }
        resolve(mm.getRegisteredPlugins(tag: tag))
    }

    // MARK: - Listener Management (Codegen)

    @objc
    override func addListener(_ eventName: String) {
        // Required by RCTEventEmitter codegen spec
    }

    @objc
    override func removeListeners(_ count: Double) {
        // Required by RCTEventEmitter codegen spec
    }

    // MARK: - Native Log Observer

    @objc
    private func onReceiveNativeLog(_ notification: Notification) {
        guard hasListeners, let log = notification.object as? String else { return }
        sendEvent(withName: "MatrixLog", body: log)
    }

    // MARK: - Plugin Policy Preservation

    /// native decrypt 가 보유한 pluginPolicy(native-only SoT)를 incoming config JSON 에 tag 매칭으로 복원한다.
    ///
    /// RN setUnifiedConfig 는 `{"webViews":[...]}` JSON 문자열을 받아 unifiedConfigJson 을 통째로
    /// 덮어쓴다. JS/TS 모델은 native 전용 설정인 pluginPolicy 를 직렬화하지 않으므로, 보존하지 않으면
    /// native 가 풀어둔 plugin 등록 정보가 사라진다. Flutter `restorePluginPolicy` / Android
    /// `restoreRNPluginPolicy` 와 동일 알고리즘 — tag 매칭 + incoming override 존중 + 값 무해석 보존.
    static func restorePluginPolicy(
        incomingJson: String, existingConfigJson: String?
    ) -> String {
        guard let existing = existingConfigJson else { return incomingJson }
        guard let incomingData = incomingJson.data(using: .utf8),
            var incomingRoot = (try? JSONSerialization.jsonObject(with: incomingData)) as? [String: Any]
        else {
            // incoming 파싱 실패는 이상 징후 — Android restoreRNPluginPolicy 와 대칭으로 surface.
            MLog.faultAlways(
                tag: "MatrixRNModule",
                msg: "restorePluginPolicy: incoming config 파싱 실패 — pluginPolicy 미복원")
            return incomingJson
        }
        // webViews 부재는 정상(빈 config) — silent (Android optJSONArray null 분기와 대칭).
        guard var incomingWebViews = incomingRoot["webViews"] as? [[String: Any]] else {
            return incomingJson
        }
        guard let existingData = existing.data(using: .utf8),
            let existingRoot = (try? JSONSerialization.jsonObject(with: existingData)) as? [String: Any],
            let existingWebViews = existingRoot["webViews"] as? [[String: Any]]
        else {
            MLog.faultAlways(
                tag: "MatrixRNModule",
                msg: "restorePluginPolicy: 기존 config 파싱 실패 — pluginPolicy 미복원")
            return incomingJson
        }

        var policyByTag: [String: Any] = [:]
        for wv in existingWebViews {
            guard let tag = wv["tag"] as? String, !tag.isEmpty,
                let options = wv["options"] as? [String: Any],
                let pp = options["pluginPolicy"]
            else { continue }
            policyByTag[tag] = pp
        }
        if policyByTag.isEmpty { return incomingJson }

        incomingWebViews = incomingWebViews.map { wv in
            var entry = wv
            guard var options = entry["options"] as? [String: Any] else { return entry }
            if options["pluginPolicy"] != nil { return entry }
            guard let tag = entry["tag"] as? String, let pp = policyByTag[tag] else { return entry }
            options["pluginPolicy"] = pp
            entry["options"] = options
            return entry
        }
        incomingRoot["webViews"] = incomingWebViews

        guard let merged = try? JSONSerialization.data(withJSONObject: incomingRoot),
            let mergedString = String(data: merged, encoding: .utf8)
        else {
            return incomingJson
        }
        return mergedString
    }

    // MARK: - Static Properties

    static var localResourcesByAppId: [String: String] = [:]
}
