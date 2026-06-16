package matrix.rn.plugin

import android.webkit.WebView
import matrix.mobile.MatrixMobileCallback
import matrix.mobile.base.retrofit.data.MatrixUpdateData
import matrix.mobile.config.MatrixMobileError
import matrix.mobile.config.WebViewEngineOptions
import java.util.concurrent.ConcurrentHashMap

/**
 * Matrix Mobile Callback Hub for React Native.
 *
 * MatrixMobileCallback 구현체들을 tag 기반으로 관리하며,
 * 네이티브 코어의 콜백을 각 WebView 인스턴스에 라우팅한다.
 */
class MatrixRNCallbackHub : MatrixMobileCallback {

    private val listeners = ConcurrentHashMap<String, MatrixMobileCallback>()

    fun setListener(tag: String, listener: MatrixMobileCallback) {
        listeners[tag] = listener
    }

    fun removeListener(tag: String) {
        listeners.remove(tag)
    }

    override fun onMatrixCreated(tag: String) {
        listeners[tag]?.onMatrixCreated(tag)
    }

    override fun onMatrixAppUpdateChecked(tag: String, updateData: MatrixUpdateData?) {
        listeners[tag]?.onMatrixAppUpdateChecked(tag, updateData)
    }

    override fun onMatrixStarted(tag: String) {
        listeners[tag]?.onMatrixStarted(tag)
    }

    override fun onMatrixWebViewCreated(tag: String, matrixWebView: WebView) {
        listeners[tag]?.onMatrixWebViewCreated(tag, matrixWebView)
    }

    override fun onBackPressed() {
        listeners.values.forEach { it.onBackPressed() }
    }

    override fun onDismissLoadingLayout() {
        listeners.values.forEach { it.onDismissLoadingLayout() }
    }

    override fun onMatrixGroupSelect(engineOptionsList: List<WebViewEngineOptions>) {
        listeners.values.forEach { it.onMatrixGroupSelect(engineOptionsList) }
    }

    override fun onMatrixError(tag: String, error: MatrixMobileError) {
        listeners[tag]?.onMatrixError(tag, error)
    }
}
