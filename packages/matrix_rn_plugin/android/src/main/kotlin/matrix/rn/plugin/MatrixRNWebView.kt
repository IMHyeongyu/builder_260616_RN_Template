package matrix.rn.plugin

import android.view.View.MeasureSpec
import android.webkit.WebView
import android.widget.FrameLayout
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.setViewTreeLifecycleOwner
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.ReactContext
import com.facebook.react.bridge.WritableMap
import com.facebook.react.uimanager.UIManagerHelper
import com.facebook.react.uimanager.events.Event
import matrix.mobile.MatrixMobileCallback
import matrix.mobile.base.retrofit.data.MatrixUpdateData
import matrix.mobile.config.LocalConfigImpl
import matrix.mobile.config.MatrixMobileData
import matrix.mobile.config.MatrixMobileError
import matrix.mobile.config.ServerData
import matrix.mobile.config.WebViewEngineOptions
import matrix.mobile.extension.loadMatrixUrl as nativeLoadMatrixUrl
import matrix.mobile.extension.loadStartPage as nativeLoadStartPage
import matrix.mobile.utils.WLog
import matrix.mobile.view.core.CallbackStatus
import matrix.mobile.view.core.PluginResult
import org.json.JSONArray
import org.json.JSONObject

/**
 * React Native Fabric 네이티브 뷰 컨테이너.
 *
 * Flutter의 MatrixWebView(PlatformView)를 React Native의 FrameLayout 기반으로 포팅.
 * MatrixMobile 코어를 통해 WebView를 생성하고, Fabric EventDispatcher로 JS에 이벤트를 전달한다.
 *
 * 이벤트 매핑:
 *   Flutter channel.invokeMethod("onMatrixCreated", ...)  ->  EventDispatcher.dispatchEvent("onMatrixCreated", ...)
 *   Flutter channel.invokeMethod("onBridgeMessage", ...)  ->  EventDispatcher.dispatchEvent("onBridgeMessage", ...)
 */
class MatrixRNWebView(
    private val reactContext: ReactContext
) : FrameLayout(reactContext) {

    companion object {
        private const val TAG = "MatrixRNWebView"
    }

    var webViewTag: String = ""
        set(value) {
            if (field != value && value.isNotEmpty()) {
                field = value
                registerListeners()
            }
        }

    var serverDataJson: String = ""
        set(value) {
            field = value
            parsedServerData = parseServerData(value)
        }

    private var parsedServerData: ServerData? = null
    private var activeMatrixWebView: WebView? = null
    private var listenersRegistered = false

    private val callback = object : MatrixMobileCallback {
        override fun onMatrixCreated(tag: String) {
            WLog.d(TAG, "onMatrixCreated() | tag: $tag")
            sendEvent("onMatrixCreated", Arguments.createMap().apply {
                putString("tag", tag)
            })
        }

        override fun onMatrixAppUpdateChecked(tag: String, updateData: MatrixUpdateData?) {
            WLog.d(TAG, "onMatrixAppUpdateChecked() | tag: $tag")
        }

        override fun onMatrixStarted(tag: String) {
            WLog.d(TAG, "onMatrixStarted() | tag: $tag")
            sendEvent("onMatrixStarted", Arguments.createMap().apply {
                putString("tag", tag)
            })
        }

        override fun onMatrixWebViewCreated(tag: String, matrixWebView: WebView) {
            WLog.d(TAG, "onMatrixWebViewCreated() | tag: $tag")
            // YAML `webView.options.isInspectable` 값을 그대로 반영 (iOS WKWebView.isInspectable 패리티).
            // setWebContentsDebuggingEnabled 는 프로세스 전역 static 이라 같은 프로세스 내 마지막 호출이 이긴다 —
            // 멀티 WebView 환경에서는 모든 WebView 의 isInspectable 옵션을 동일하게 두는 것을 권장한다.
            val isInspectable = MatrixMobileData.engineOptionsList
                .find { it.tag == tag }?.isInspectable ?: false
            try {
                WebView.setWebContentsDebuggingEnabled(isInspectable)
                WLog.d(TAG, "setWebContentsDebuggingEnabled($isInspectable) | tag: $tag")
            } catch (e: IllegalArgumentException) {
                WLog.d(TAG, "Failed to ${if (isInspectable) "enable" else "disable"} Remote Web Debugging | tag: $tag")
                e.printStackTrace()
            }
            activeMatrixWebView = matrixWebView

            val activity = reactContext.currentActivity
            if (activity is LifecycleOwner) {
                matrixWebView.setViewTreeLifecycleOwner(activity)
            }

            removeAllViews()
            val w = width
            val h = height
            addView(matrixWebView, LayoutParams(w, h))
            matrixWebView.measure(
                MeasureSpec.makeMeasureSpec(w, MeasureSpec.EXACTLY),
                MeasureSpec.makeMeasureSpec(h, MeasureSpec.EXACTLY)
            )
            matrixWebView.layout(0, 0, w, h)

            matrixWebView.onResume()
            matrixWebView.resumeTimers()

            sendEvent("onMatrixWebViewCreated", Arguments.createMap().apply {
                putString("tag", tag)
            })
        }

        override fun onBackPressed() {
            WLog.d(TAG, "onBackPressed()")
            sendEvent("onBackPressed", Arguments.createMap())
        }

        override fun onDismissLoadingLayout() {
            WLog.d(TAG, "onDismissLoadingLayout()")
            sendEvent("onDismissLoadingLayout", Arguments.createMap())
        }

        override fun onMatrixError(tag: String, error: MatrixMobileError) {
            WLog.d(TAG, "onMatrixError() | tag: $tag, error: $error")
            sendEvent("onMatrixError", Arguments.createMap().apply {
                putString("tag", tag)
                putString("errorCode", error.errorCode)
                putString("errorMessage", error.errorMessage)
                putString("errorReason", error.errorReason)
            })
        }
    }

    private val bridgeListener = object : MatrixRNBridgePlugin.Companion.BridgeListener {
        override fun onBridgeMessage(
            webView: WebView,
            tag: String,
            service: String,
            action: String,
            params: Map<String, Any>,
            callbackId: String
        ) {
            if (activeMatrixWebView == webView) {
                post {
                    sendEvent("onBridgeMessage", Arguments.createMap().apply {
                        putString("tag", webViewTag)
                        putString("service", service)
                        putString("action", action)
                        putString("params", JSONObject(params).toString())
                        putString("callbackId", callbackId)
                    })
                }
            }
        }
    }

    override fun onLayout(changed: Boolean, left: Int, top: Int, right: Int, bottom: Int) {
        super.onLayout(changed, left, top, right, bottom)
        val w = right - left
        val h = bottom - top
        for (i in 0 until childCount) {
            getChildAt(i).layout(0, 0, w, h)
        }
    }

    private var isLayoutRequested = false

    override fun requestLayout() {
        super.requestLayout()
        if (!isLayoutRequested) {
            isLayoutRequested = true
            post {
                isLayoutRequested = false
                measure(
                    MeasureSpec.makeMeasureSpec(width, MeasureSpec.EXACTLY),
                    MeasureSpec.makeMeasureSpec(height, MeasureSpec.EXACTLY)
                )
            }
        }
    }

    private fun registerListeners() {
        if (listenersRegistered) return
        if (webViewTag.isEmpty()) return

        MatrixRNMobileProvider.setListener(webViewTag, callback)
        MatrixRNBridgePlugin.addListener(bridgeListener)
        listenersRegistered = true
    }

    // -- Commands (ViewManager에서 호출) --

    fun createMatrix() {
        val activity = reactContext.currentActivity
            ?: run {
                WLog.e(TAG, "createMatrix() | Activity is null")
                return
            }

        WLog.d(TAG, "createMatrix() | webViewTag=$webViewTag")

        val serverData = parsedServerData
            ?: run {
                WLog.e(TAG, "createMatrix() | ServerData is null")
                return
            }

        WLog.d(TAG, "createMatrix() | appId=${serverData.appId}, url=${serverData.url}")

        val matrixMobile = MatrixRNMobileProvider.getInstance(
            activity as androidx.fragment.app.FragmentActivity
        )

        val engineOptions = LocalConfigImpl.loadWebViewEngineOptionsFromUnifiedConfig(webViewTag) ?: WebViewEngineOptions().apply {
            usePostMessage = true
        }

        matrixMobile.create(
            tag = webViewTag,
            serverData = serverData,
            engineOptions = engineOptions
        )
    }

    fun startMatrix() {
        if (webViewTag.isEmpty()) {
            WLog.e(TAG, "startMatrix() | tag is empty")
            return
        }
        val activity = reactContext.currentActivity ?: return
        val matrixMobile = MatrixRNMobileProvider.getInstance(
            activity as androidx.fragment.app.FragmentActivity
        )
        matrixMobile.start(webViewTag)
    }

    fun makeMatrixWebView() {
        if (webViewTag.isEmpty()) {
            WLog.e(TAG, "makeMatrixWebView() | tag is empty")
            return
        }
        val activity = reactContext.currentActivity ?: return
        val matrixMobile = MatrixRNMobileProvider.getInstance(
            activity as androidx.fragment.app.FragmentActivity
        )
        matrixMobile.makeWebView(webViewTag)
    }

    fun loadStartPage() {
        WLog.d(TAG, "loadStartPage()")
        val webView = activeMatrixWebView ?: run {
            WLog.e(TAG, "loadStartPage() | WebView is not created yet")
            return
        }
        webView.nativeLoadStartPage()
    }

    fun loadMatrixUrl(url: String) {
        WLog.d(TAG, "loadMatrixUrl() | url=$url")
        val webView = activeMatrixWebView ?: run {
            WLog.e(TAG, "loadMatrixUrl() | WebView is not created yet")
            return
        }
        webView.nativeLoadMatrixUrl(url)
    }

    fun callBack(callbackTag: String, callbackId: String, resultJson: String) {
        val callbackContext = MatrixRNBridgePlugin.callbackMap.remove(callbackId)
        if (callbackContext != null) {
            try {
                val resultJsonObj = JSONObject(resultJson)
                val preserveEnvelope = resultJsonObj.optBoolean("__matrixHostPreserveEnvelope", false)
                resultJsonObj.remove("__matrixHostPreserveEnvelope")
                val statusCode = resultJsonObj.optInt("statusCode", 0)
                val msg = resultJsonObj.optString("msg", "")

                if (preserveEnvelope) {
                    callbackContext.sendPluginResult(
                        PluginResult(PluginResult.Status.OK, resultJsonObj)
                    )
                } else if (statusCode == 1000) {
                    val data = resultJsonObj.opt("data")
                    when (data) {
                        is JSONObject -> callbackContext.success(data)
                        is JSONArray -> callbackContext.success(data)
                        is String -> callbackContext.success(data)
                        else -> callbackContext.success(data?.toString() ?: "")
                    }
                } else {
                    callbackContext.error(CallbackStatus.EXCEPTION, msg)
                }
            } catch (e: Exception) {
                callbackContext.error(CallbackStatus.JSON_PARSING_FAILED, e.message ?: "")
            }
        } else {
            WLog.d(TAG, "callBack not found for id: $callbackId")
        }
    }

    fun dispose() {
        if (webViewTag.isNotEmpty()) {
            MatrixRNMobileProvider.removeListener(webViewTag)
        }
        MatrixRNBridgePlugin.removeListener(bridgeListener)
        listenersRegistered = false
        activeMatrixWebView = null
        removeAllViews()
    }

    private fun parseServerData(json: String): ServerData? {
        if (json.isEmpty()) return null
        return try {
            val obj = JSONObject(json)
            ServerData(
                name = obj.optString("name", ""),
                appId = obj.optString("appId", ""),
                url = obj.optString("url", ""),
                context = obj.optString("context", ""),
                localWebServerPort = if (obj.has("localWebServerPort")) obj.optInt("localWebServerPort") else null,
                startPage = obj.optString("startPage", null),
                serviceFilter = obj.optString("serviceFilter", null),
                frameworkType = obj.optString("frameworkType", null)
            )
        } catch (e: Exception) {
            WLog.e(TAG, "parseServerData() | Error: ${e.message}", e)
            null
        }
    }

    private fun sendEvent(eventName: String, params: WritableMap) {
        try {
            val surfaceId = UIManagerHelper.getSurfaceId(this)
            val dispatcher = UIManagerHelper.getEventDispatcherForReactTag(
                reactContext, id
            )
            if (dispatcher != null) {
                dispatcher.dispatchEvent(
                    object : Event<Event<*>>(surfaceId, id) {
                        override fun getEventName(): String = eventName
                        override fun getEventData(): WritableMap = params
                    }
                )
            } else {
                WLog.w(TAG, "sendEvent($eventName) | EventDispatcher is null")
            }
        } catch (e: Exception) {
            WLog.e(TAG, "sendEvent($eventName) failed: ${e.message}", e)
        }
    }
}
