package matrix.rn.plugin

import android.webkit.WebView
import matrix.mobile.base.plugin.MatrixMobilePlugin
import matrix.mobile.view.core.CallbackContext
import matrix.mobile.view.core.CallbackStatus
import matrix.mobile.view.core.CoreArgs
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject
import java.util.concurrent.ConcurrentHashMap
import java.util.concurrent.CopyOnWriteArrayList

/**
 * React Native 전용 Bridge Plugin.
 *
 * JS(WebSquare) -> Native -> React Native JS 방향의 브릿지 메시지를 중계한다.
 * Flutter의 MethodChannel 대신 BridgeListener 인터페이스로 이벤트를 전달한다.
 */
class MatrixRNBridgePlugin : MatrixMobilePlugin() {

    companion object {
        val callbackMap = ConcurrentHashMap<String, CallbackContext>()

        interface BridgeListener {
            fun onBridgeMessage(
                webView: WebView,
                tag: String,
                service: String,
                action: String,
                params: Map<String, Any>,
                callbackId: String
            )
        }

        private val listeners = CopyOnWriteArrayList<BridgeListener>()

        fun addListener(listener: BridgeListener) {
            listeners.add(listener)
        }

        fun removeListener(listener: BridgeListener) {
            listeners.remove(listener)
        }

        fun notifyListeners(
            webView: WebView,
            tag: String,
            service: String,
            action: String,
            params: Map<String, Any>,
            callbackId: String
        ) {
            for (listener in listeners) {
                listener.onBridgeMessage(webView, tag, service, action, params, callbackId)
            }
        }
    }

    @Throws(JSONException::class)
    override fun execute(
        action: String,
        rawArgs: String,
        callbackContext: CallbackContext
    ): Boolean {
        val trimArgs = rawArgs.trim()
        if (trimArgs.startsWith("{")) {
            try {
                val jsonObject = JSONObject(trimArgs)
                val jsonArray = JSONArray()
                jsonArray.put(jsonObject)
                val coreArgs = CoreArgs(jsonArray)
                return execute(action, coreArgs, callbackContext)
            } catch (_: JSONException) {
                // super에서 처리하도록 진행
            }
        }
        return super.execute(action, rawArgs, callbackContext)
    }

    override fun execute(
        action: String,
        args: CoreArgs,
        callbackContext: CallbackContext
    ): Boolean {
        if (action == "sendToFlutter") {
            try {
                val options = args.optJSONObject(0) ?: JSONObject()

                val bridgeService = options.optString("service", "")
                val bridgeAction = options.optString("action", "")
                val bridgeParamsJson = options.optJSONObject("params")
                val bridgeParams = bridgeParamsJson?.let { jsonToMap(it) } ?: emptyMap()

                val callbackId = callbackContext.getCallbackId() ?: ""

                if (callbackId.isNotEmpty()) {
                    callbackMap[callbackId] = callbackContext
                }

                val tag = ""

                notifyListeners(pluginWebView, tag, bridgeService, bridgeAction, bridgeParams, callbackId)

                return true
            } catch (e: Exception) {
                callbackContext.error(CallbackStatus.EXCEPTION, e.message ?: "Unknown error")
                return true
            }
        }
        return false
    }

    private fun jsonToMap(json: JSONObject): Map<String, Any> {
        val retMap: MutableMap<String, Any> = HashMap()
        if (json !== JSONObject.NULL) {
            retMap.putAll(toMap(json))
        }
        return retMap
    }

    @Throws(JSONException::class)
    private fun toMap(objectJson: JSONObject): Map<String, Any> {
        val map: MutableMap<String, Any> = HashMap()
        val keysItr = objectJson.keys()
        while (keysItr.hasNext()) {
            val key = keysItr.next()
            var value = objectJson[key]
            if (value is JSONArray) {
                value = toList(value)
            } else if (value is JSONObject) {
                value = toMap(value)
            }
            map[key] = value
        }
        return map
    }

    @Throws(JSONException::class)
    private fun toList(array: JSONArray): List<Any> {
        val list: MutableList<Any> = ArrayList()
        for (i in 0 until array.length()) {
            var value = array[i]
            if (value is JSONArray) {
                value = toList(value)
            } else if (value is JSONObject) {
                value = toMap(value)
            }
            list.add(value)
        }
        return list
    }
}
