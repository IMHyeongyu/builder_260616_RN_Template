package matrix.rn.plugin.debugtools

import android.util.Log
import androidx.fragment.app.FragmentActivity
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.annotations.ReactModule
import matrix.rn.plugin.BuildConfig
import org.json.JSONObject

@ReactModule(name = MatrixRNDebugToolsModule.NAME)
class MatrixRNDebugToolsModule(
    private val reactContext: ReactApplicationContext,
) : ReactContextBaseJavaModule(reactContext) {

    private var initialized = false

    override fun getName(): String = NAME

    @ReactMethod
    fun initialize(configJson: String) {
        if (!BuildConfig.DEBUG) return
        if (initialized) return

        val activity = currentActivity as? FragmentActivity ?: return
        val config = parseConfig(configJson)
        val showIndicator = config.showIndicator

        activity.runOnUiThread {
            val debugTools = matrixDebugToolsInstance() ?: return@runOnUiThread
            runCatching {
                invokeMatrixDebugToolsInitialize(debugTools, activity)
                if (showIndicator) {
                    invokeMatrixDebugTools(debugTools, "show")
                }
            }.onSuccess {
                initialized = true
            }.onFailure { error ->
                Log.e(TAG, "DebugTools initialize failed: ${error.message}", error)
            }
        }
    }

    @ReactMethod
    fun show() {
        if (!BuildConfig.DEBUG) return
        val activity = currentActivity as? FragmentActivity ?: return
        activity.runOnUiThread {
            runCatching {
                matrixDebugToolsInstance()?.let { invokeMatrixDebugTools(it, "show") }
            }.onFailure { error ->
                Log.e(TAG, "DebugTools show failed: ${error.message}", error)
            }
        }
    }

    @ReactMethod
    fun hide() {
        if (!BuildConfig.DEBUG) return
        val activity = currentActivity as? FragmentActivity ?: return
        activity.runOnUiThread {
            runCatching {
                matrixDebugToolsInstance()?.let { invokeMatrixDebugTools(it, "hide") }
            }.onFailure { error ->
                Log.e(TAG, "DebugTools hide failed: ${error.message}", error)
            }
        }
    }

    @ReactMethod
    fun addListener(@Suppress("UNUSED_PARAMETER") eventName: String) {
        // Required by RCTEventEmitter codegen spec
    }

    @ReactMethod
    fun removeListeners(@Suppress("UNUSED_PARAMETER") count: Int) {
        // Required by RCTEventEmitter codegen spec
    }

    private data class JSConfig(
        val showIndicator: Boolean = true,
    )

    private fun parseConfig(json: String): JSConfig {
        return runCatching {
            val obj = JSONObject(json)
            JSConfig(
                showIndicator = obj.optBoolean("showIndicator", true),
            )
        }.getOrElse {
            JSConfig()
        }
    }

    private fun matrixDebugToolsInstance(): Any? {
        return runCatching {
            Class.forName(DEBUG_TOOLS_CLASS).getField("INSTANCE").get(null)
        }.getOrNull()
    }

    private fun invokeMatrixDebugToolsInitialize(debugTools: Any, activity: FragmentActivity) {
        val debugToolsClass = debugTools.javaClass
        val configClass = Class.forName(DEBUG_TOOLS_CONFIG_CLASS)
        debugToolsClass.getDeclaredMethod(
            "initialize\$default",
            debugToolsClass,
            android.app.Activity::class.java,
            configClass,
            Integer.TYPE,
            Any::class.java,
        ).invoke(null, debugTools, activity, null, 2, null)
    }

    private fun invokeMatrixDebugTools(debugTools: Any, method: String) {
        debugTools.javaClass.getMethod(method).invoke(debugTools)
    }

    companion object {
        const val NAME = "MatrixDebugTools"
        private const val TAG = "MatrixRNDebugTools"
        private const val DEBUG_TOOLS_CLASS = "matrix.mobile.plugin.debugtools.MatrixDebugTools"
        private const val DEBUG_TOOLS_CONFIG_CLASS = "matrix.mobile.plugin.debugtools.core.DebugToolsConfig"
    }
}
