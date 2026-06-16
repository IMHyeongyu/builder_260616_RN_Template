package matrix.rn.plugin

import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.common.MapBuilder
import com.facebook.react.uimanager.SimpleViewManager
import com.facebook.react.uimanager.ThemedReactContext
import com.facebook.react.uimanager.annotations.ReactProp
import matrix.mobile.utils.WLog

class MatrixRNWebViewManager(
    private val reactContext: ReactApplicationContext
) : SimpleViewManager<MatrixRNWebView>() {

    companion object {
        const val NAME = "MatrixWebView"
        private const val TAG = "MatrixRNWebViewMgr"
    }

    override fun getName(): String = NAME

    override fun createViewInstance(context: ThemedReactContext): MatrixRNWebView {
        return MatrixRNWebView(context)
    }

    @ReactProp(name = "tag")
    fun setTag(view: MatrixRNWebView, tag: String?) {
        view.webViewTag = tag ?: ""
    }

    @ReactProp(name = "serverDataJson")
    fun setServerDataJson(view: MatrixRNWebView, json: String?) {
        view.serverDataJson = json ?: ""
    }

    override fun getCommandsMap(): Map<String, Int> {
        return mapOf(
            "create" to 1,
            "start" to 2,
            "makeWebView" to 3,
            "loadStartPage" to 4,
            "loadMatrixUrl" to 5,
            "callBack" to 6
        )
    }

    override fun receiveCommand(view: MatrixRNWebView, commandId: String, args: ReadableArray?) {
        WLog.d(TAG, "receiveCommand() | commandId=$commandId")
        when (commandId) {
            "create" -> view.createMatrix()
            "start" -> view.startMatrix()
            "makeWebView" -> view.makeMatrixWebView()
            "loadStartPage" -> view.loadStartPage()
            "loadMatrixUrl" -> {
                val url = args?.getString(0) ?: ""
                view.loadMatrixUrl(url)
            }
            "callBack" -> {
                val tag = args?.getString(0) ?: ""
                val callbackId = args?.getString(1) ?: ""
                val resultJson = args?.getString(2) ?: ""
                view.callBack(tag, callbackId, resultJson)
            }
        }
    }

    override fun getExportedCustomDirectEventTypeConstants(): Map<String, Any>? {
        return MapBuilder.builder<String, Any>()
            .put("onMatrixCreated", MapBuilder.of("registrationName", "onMatrixCreated"))
            .put("onMatrixStarted", MapBuilder.of("registrationName", "onMatrixStarted"))
            .put("onMatrixWebViewCreated", MapBuilder.of("registrationName", "onMatrixWebViewCreated"))
            .put("onMatrixError", MapBuilder.of("registrationName", "onMatrixError"))
            .put("onBridgeMessage", MapBuilder.of("registrationName", "onBridgeMessage"))
            .put("onBackPressed", MapBuilder.of("registrationName", "onBackPressed"))
            .put("onDismissLoadingLayout", MapBuilder.of("registrationName", "onDismissLoadingLayout"))
            .build()
    }

    override fun onDropViewInstance(view: MatrixRNWebView) {
        super.onDropViewInstance(view)
        view.dispose()
    }
}
