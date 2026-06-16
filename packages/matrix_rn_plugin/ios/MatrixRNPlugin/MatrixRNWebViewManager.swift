import UIKit
import React

@objc(MatrixWebViewManager)
final class MatrixRNWebViewManager: RCTViewManager {

    override static func requiresMainQueueSetup() -> Bool {
        return true
    }

    override func view() -> UIView! {
        NSLog("[MatrixRNWebViewManager] view() called - creating MatrixRNWebView")
        return MatrixRNWebView()
    }

    private func resolveView(_ reactTag: NSNumber, completion: @escaping (MatrixRNWebView) -> Void) {
        DispatchQueue.main.async { [weak self] in
            guard let self else { return }
            if let view = self.bridge?.uiManager?.view(forReactTag: reactTag) as? MatrixRNWebView {
                completion(view)
            } else {
                self.bridge?.uiManager?.addUIBlock { (_: RCTUIManager?, viewRegistry: [NSNumber: UIView]?) in
                    guard let view = viewRegistry?[reactTag] as? MatrixRNWebView else { return }
                    completion(view)
                }
            }
        }
    }

    @objc func create(_ reactTag: NSNumber) {
        NSLog("[MatrixRNWebViewManager] create called with reactTag: %@", reactTag.description)
        resolveView(reactTag) { view in
            NSLog("[MatrixRNWebViewManager] resolveView succeeded, calling view.create()")
            view.create()
        }
    }

    @objc func start(_ reactTag: NSNumber) {
        NSLog("[MatrixRNWebViewManager] start called with reactTag: %@", reactTag.description)
        resolveView(reactTag) { view in view.start() }
    }

    @objc func makeWebView(_ reactTag: NSNumber) {
        NSLog("[MatrixRNWebViewManager] makeWebView called with reactTag: %@", reactTag.description)
        resolveView(reactTag) { view in view.makeMatrixWebView() }
    }

    @objc func loadStartPage(_ reactTag: NSNumber) {
        NSLog("[MatrixRNWebViewManager] loadStartPage called with reactTag: %@", reactTag.description)
        resolveView(reactTag) { view in view.loadStartPage() }
    }

    @objc func loadMatrixUrl(_ reactTag: NSNumber, url: String) {
        NSLog("[MatrixRNWebViewManager] loadMatrixUrl called with reactTag: %@, url: %@", reactTag.description, url)
        resolveView(reactTag) { view in view.loadMatrixUrl(url: url) }
    }

    @objc func callBack(_ reactTag: NSNumber, tag: String, callbackId: String, resultJson: String) {
        resolveView(reactTag) { view in view.callBack(tag: tag, callbackId: callbackId, resultJson: resultJson) }
    }
}
