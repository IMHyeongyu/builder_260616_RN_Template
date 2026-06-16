import UIKit
import React
import React_RCTAppDelegate
import MatrixMobileCore

@main
class AppDelegate: RCTAppDelegate {

    override func application(
        _ application: UIApplication,
        didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]? = nil
    ) -> Bool {
        MatrixMobileData.shared.configEncryptionKey = GeneratedConfigKey.assembleKey()
        MatrixMobileData.shared.configEncryptionIV = GeneratedConfigKey.iv

        self.moduleName = "MatrixRNTemplate"
        self.initialProps = [:]

        return super.application(application, didFinishLaunchingWithOptions: launchOptions)
    }

    // Debug: bundled main.jsbundle이 있으면 E2E/CI용으로 우선 사용하고, 없으면 Metro를 사용한다.
    override func bundleURL() -> URL? {
#if DEBUG
        if let bundled = Bundle.main.url(forResource: "main", withExtension: "jsbundle"),
           let attributes = try? FileManager.default.attributesOfItem(atPath: bundled.path),
           let size = attributes[.size] as? NSNumber,
           size.intValue > 64 {
            return bundled
        }
        return RCTBundleURLProvider.sharedSettings().jsBundleURL(forBundleRoot: "index")
#else
        return Bundle.main.url(forResource: "main", withExtension: "jsbundle")
#endif
    }
}

// NOTE: DebugTools 활성화는 RN TurboModule `MatrixRNDebugTools` (JS 에서 명시 호출)
// 또는 JS `$h.debugtools.enable()` 경로로만 수행한다. 템플릿 부트스트랩에서
// 네이티브 `MatrixDebugTools` 자동 활성화는 RN 의 JS 관장 디버그 UI 와 충돌을
// 유발하므로 의도적으로 비활성. Native 템플릿과의 비대칭은 RN 레이어의 기존
// 관례에 맞춘 선택 (A 방향).
