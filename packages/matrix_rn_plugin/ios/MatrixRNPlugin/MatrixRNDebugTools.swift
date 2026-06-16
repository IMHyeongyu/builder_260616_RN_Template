import Foundation

#if DEBUG
import MatrixMobileDebugTools
#endif

@objc(MatrixDebugTools)
final class MatrixRNDebugTools: RCTEventEmitter {

    private var isInitialized = false
    private var hasListeners = false

    // MARK: - RCTEventEmitter

    override static func requiresMainQueueSetup() -> Bool { true }

    override func supportedEvents() -> [String] { ["onShow", "onHide"] }

    override func startObserving() {
        hasListeners = true
    }

    override func stopObserving() {
        hasListeners = false
    }

    // MARK: - TurboModule Methods

    @objc
    func initialize(_ configJson: String) {
        #if DEBUG
        guard !isInitialized else { return }
        isInitialized = true

        let config = Self.parseConfig(configJson)
        let showIndicator = config?.showIndicator ?? true

        DispatchQueue.main.async {
            MatrixMobileDebugTools.MatrixDebugTools.initialize()
            if showIndicator {
                MatrixMobileDebugTools.MatrixDebugTools.shared.show()
            }
        }
        #endif
    }

    @objc
    func show() {
        #if DEBUG
        DispatchQueue.main.async {
            MatrixMobileDebugTools.MatrixDebugTools.shared.show()
        }
        #endif
    }

    @objc
    func hide() {
        #if DEBUG
        DispatchQueue.main.async {
            MatrixMobileDebugTools.MatrixDebugTools.shared.hide()
        }
        #endif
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

    // MARK: - Private

    private struct JSConfig: Decodable {
        let showIndicator: Bool?
    }

    private static func parseConfig(_ json: String) -> JSConfig? {
        guard let data = json.data(using: .utf8) else { return nil }
        return try? JSONDecoder().decode(JSConfig.self, from: data)
    }
}
