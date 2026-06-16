import UIKit
import WebKit
import MatrixMobileCore
import os.log

private let matrixLog = OSLog(subsystem: "com.matrixrntemplate", category: "MatrixRNWebView")

final class MatrixRNWebView: UIView, MatrixMobileProtocol {

    // MARK: - React Native Properties

    @objc var webViewTag: String = ""

    @objc var serverDataJson: String? {
        didSet {
            parseServerDataJson()
        }
    }

    // MARK: - React Native Event Blocks

    @objc var onMatrixCreated: RCTDirectEventBlock?
    @objc var onMatrixStarted: RCTDirectEventBlock?
    @objc var onMatrixWebViewCreated: RCTDirectEventBlock?
    @objc var onMatrixError: RCTDirectEventBlock?
    @objc var onBridgeMessage: RCTDirectEventBlock?
    @objc var onBackPressed: RCTDirectEventBlock?
    @objc var onDismissLoadingLayout: RCTDirectEventBlock?

    // MARK: - Private Properties

    private var matrixMobile: MatrixMobile?
    private var matrixWebView: MatrixMobileWebView = MatrixMobileWebView()
    private var matrixServerData: [String: Any]?
    private var callBackDict: [String: Any] = [:]

    // MARK: - Lifecycle

    override init(frame: CGRect) {
        super.init(frame: frame)
        os_log(.debug, log: matrixLog, "MatrixRNWebView init(frame:) called")
        setupNotifications()
    }

    required init?(coder: NSCoder) {
        super.init(coder: coder)
        setupNotifications()
    }

    private func setupNotifications() {
        NotificationCenter.default.addObserver(
            self,
            selector: #selector(onBridgeMessageReceived(_:)),
            name: NSNotification.Name("MatrixFlutterBridgeMessage"),
            object: nil
        )
    }

    deinit {
        NotificationCenter.default.removeObserver(self)
    }

    // MARK: - Server Data Parsing

    private func parseServerDataJson() {
        guard let jsonString = serverDataJson,
              let data = jsonString.data(using: .utf8) else {
            os_log(.debug, log: matrixLog, "parseServerDataJson - serverDataJson is nil or empty")
            matrixServerData = nil
            return
        }

        do {
            matrixServerData = try JSONSerialization.jsonObject(with: data, options: [])
                as? [String: Any]
            os_log(.debug, log: matrixLog, "parseServerDataJson - parsed OK, keys: %{public}@",
                   matrixServerData?.keys.joined(separator: ", ") ?? "nil")
        } catch {
            os_log(.error, log: matrixLog, "parseServerDataJson error: %{public}@", error.localizedDescription)
            matrixServerData = nil
        }
    }

    // MARK: - Fabric Commands (RCTMatrixWebViewViewProtocol)

    @objc func create() {
        os_log(.debug, log: matrixLog, "create() called - serverDataJson is %{public}@, matrixServerData is %{public}@",
               serverDataJson == nil ? "nil" : "set",
               matrixServerData == nil ? "nil" : "set")
        createMatrix()
    }

    @objc func start() {
        os_log(.debug, log: matrixLog, "start() called")
        startMatrix()
    }

    // MARK: - Native Commands (called from RN via ViewManager)

    func createMatrix() {
        os_log(.debug, log: matrixLog, "createMatrix() - webViewTag: %{public}@, matrixServerData: %{public}@",
               webViewTag,
               matrixServerData == nil ? "nil" : "set(\(matrixServerData!.keys.joined(separator: ",")))")
        matrixMobile = MatrixMobile(delegate: self)

        let name = webViewTag.isEmpty ? "main" : webViewTag

        guard let serverDataDict = matrixServerData,
              let appId = serverDataDict["appId"] as? String,
              let url = serverDataDict["url"] as? String else {
            os_log(.error, log: matrixLog, "createMatrix - GUARD FAILED: matrixServerData is %{public}@",
                   matrixServerData?.description ?? "nil")
            // Keep .error here — this is a genuine error condition
            return
        }

        let context = serverDataDict["context"] as? String ?? ""
        let localWebServerPort = serverDataDict["localWebServerPort"] as? Int ?? 24680
        let startPage = serverDataDict["startPage"] as? String
        let serviceFilter = serverDataDict["serviceFilter"] as? String
        let frameworkType = serverDataDict["frameworkType"] as? String

        let serverData = ServerData(
            name: name,
            appId: appId,
            url: url,
            context: context,
            localWebServerPort: localWebServerPort,
            isSelected: true,
            startPage: startPage,
            serviceFilter: serviceFilter,
            frameworkType: frameworkType
        )

        var webViewConfig = LocalConfig.loadWebViewConfigFromUnifiedConfig(tag: name)
        webViewConfig.server = serverData

        matrixMobile?.create(tag: name, serverData: serverData, webViewConfig: webViewConfig)
    }

    func startMatrix() {
        matrixMobile?.start(tag: webViewTag)
    }

    func makeMatrixWebView() {
        matrixMobile?.makeWebView(tag: webViewTag)
    }

    func loadStartPage() {
        NSLog("[MatrixRNWebView] loadStartPage() called")
        DispatchQueue.main.async { [weak self] in
            guard let self else { return }

            if #available(iOS 16.4, *) {
                let isInspectable = MatrixMobileData.shared
                    .getOptions(tag: self.matrixWebView.tagName)?.options.isInspectable ?? false
                self.matrixWebView.isInspectable = isInspectable
                NSLog("[MatrixRNWebView] loadStartPage - isInspectable: %@", isInspectable ? "true" : "false")
            }

            NSLog("[MatrixRNWebView] loadStartPage - calling matrixWebView.loadStartPage")
            // path 를 빈 문자열("")로 넘기면 네이티브 getUrl 의 `path ?? startPage` 가
            // ""(nil 아님)를 채택해 serverConfig.startPage 를 덮어쓴다. nil 을 넘겨
            // 네이티브가 serverConfig.matrixMobile.startPage(서버 시작페이지)로 fallback 하게 한다.
            self.matrixWebView.loadStartPage(path: nil, header: [:], queryParameter: [:])
        }
    }

    func loadMatrixUrl(url: String) {
        guard !url.isEmpty else {
            MLog.debug(msg: "loadMatrixUrl - URL is empty")
            return
        }

        DispatchQueue.main.async { [weak self] in
            self?.matrixWebView.loadStartPage(path: url, header: [:], queryParameter: [:])
        }
    }

    func callBack(tag: String, callbackId: String, resultJson: String) {
        guard let resultData = resultJson.data(using: .utf8) else { return }

        do {
            guard var resultDict = try JSONSerialization.jsonObject(with: resultData, options: [])
                    as? [String: Any] else { return }

            guard let callBack = callBackDict.removeValue(forKey: callbackId)
                    as? CallBackManager else {
                MLog.debug(msg: "callBack - not found for id: \(callbackId)")
                return
            }

            let preserveEnvelope = resultDict.removeValue(forKey: "__matrixHostPreserveEnvelope") as? Bool ?? false
            let statusCode = resultDict["statusCode"] as? Int ?? 0
            let msg = resultDict["msg"] as? String ?? ""
            let data = resultDict["data"]

            if preserveEnvelope {
                let pluginResult = MatrixMobilePluginResult.resultWithStatus(resultDict)
                callBack.commandDelegate?.send(pluginResult, callbackId: callBack.command.callbackId)
            } else if statusCode == 1000 {
                callBack.success(data: data)
            } else {
                callBack.error(
                    status: .EXCEPTION,
                    error: MatrixError(
                        errorCode: String(statusCode),
                        errorMessage: msg
                    )
                )
            }
        } catch {
            MLog.debug(msg: "callBack parse error: \(error.localizedDescription)")
        }
    }

    func dispose() {
        NotificationCenter.default.removeObserver(self)
        callBackDict.removeAll()
        matrixMobile = nil
    }

    // MARK: - Bridge Message Observer

    @objc
    private func onBridgeMessageReceived(_ notification: Notification) {
        guard let userInfo = notification.userInfo,
              let callBack = userInfo["callBack"] as? CallBackManager,
              let callbackId = callBack.command.callbackId else {
            MLog.debug(msg: "onBridgeMessageReceived - invalid parameter")
            return
        }

        let notificationTag = userInfo["tag"] as? String ?? ""

        callBackDict[callbackId] = callBack

        if notificationTag == matrixWebView.tagName || notificationTag.isEmpty {
            DispatchQueue.main.async { [weak self] in
                guard let self else { return }
                let service = userInfo["service"] as? String
                    ?? callBack.argumentDic?["service"] as? String
                    ?? ""
                let action = callBack.argumentDic?["action"] as? String ?? ""
                let params = callBack.argumentDic?["params"] as? [String: Any] ?? [:]

                let paramsJson: String
                do {
                    let jsonData = try JSONSerialization.data(withJSONObject: params, options: [])
                    paramsJson = String(data: jsonData, encoding: .utf8) ?? "{}"
                } catch {
                    paramsJson = "{}"
                }

                self.onBridgeMessage?([
                    "tag": notificationTag,
                    "service": service,
                    "action": action,
                    "params": paramsJson,
                    "callbackId": callbackId
                ])
            }
        }
    }

    // MARK: - MatrixMobileProtocol

    func onMatrixCreated(tag: String) {
        NSLog("[MatrixRNWebView] onMatrixCreated - tag: %@", tag)
        DispatchQueue.main.async { [weak self] in
            self?.onMatrixCreated?(["tag": tag])
        }
    }

    func onMatrixStarted(tag: String) {
        NSLog("[MatrixRNWebView] onMatrixStarted - tag: %@", tag)
        DispatchQueue.main.async { [weak self] in
            self?.onMatrixStarted?(["tag": tag])
        }
    }

    func onMatrixWebViewCreated(tag: String, matrixWebView: MatrixMobileWebView?) {
        NSLog("[MatrixRNWebView] onMatrixWebViewCreated - tag: %@, webView: %@",
              tag, matrixWebView == nil ? "nil" : "exists")
        DispatchQueue.main.async { [weak self] in
            guard let self else { return }

            if let webView = matrixWebView {
                self.matrixWebView = webView

                self.addSubview(self.matrixWebView)
                self.matrixWebView.frame = self.bounds
                self.matrixWebView.translatesAutoresizingMaskIntoConstraints = false

                NSLayoutConstraint.activate([
                    self.matrixWebView.topAnchor.constraint(equalTo: self.topAnchor),
                    self.matrixWebView.leadingAnchor.constraint(equalTo: self.leadingAnchor),
                    self.matrixWebView.trailingAnchor.constraint(equalTo: self.trailingAnchor),
                    self.matrixWebView.bottomAnchor.constraint(equalTo: self.bottomAnchor)
                ])

                self.onMatrixWebViewCreated?(["tag": tag])
            } else {
                self.onMatrixError?([
                    "tag": tag,
                    "errorCode": "WEBVIEW_CREATE_FAILED",
                    "errorMessage": "Failed to create webview",
                    "errorReason": "matrixWebView is nil"
                ])
            }
        }
    }

    func onMatrixError(tag: String, error: MatrixError) {
        NSLog("[MatrixRNWebView] onMatrixError - tag: %@, code: %@, msg: %@",
              tag, "\(error.errorCode)", "\(error.errorMessage)")
        DispatchQueue.main.async { [weak self] in
            self?.onMatrixError?([
                "tag": tag,
                "errorCode": "\(error.errorCode)",
                "errorMessage": "\(error.errorMessage)",
                "errorReason": "\(String(describing: error.errorReason))"
            ])
        }
    }

    func onDismissLoadingView() {
        NSLog("[MatrixRNWebView] onDismissLoadingView called")
        DispatchQueue.main.async { [weak self] in
            self?.onDismissLoadingLayout?([:])
        }
    }

    // MARK: - Layout

    override func layoutSubviews() {
        super.layoutSubviews()
        matrixWebView.frame = bounds
    }
}
