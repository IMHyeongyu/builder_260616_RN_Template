package matrix.rn.plugin

import android.os.Build
import com.facebook.react.bridge.Arguments
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.module.annotations.ReactModule
import com.facebook.react.modules.core.DeviceEventManagerModule
import matrix.mobile.config.BuildConfigData
import matrix.mobile.config.MatrixMobileConfig
import matrix.mobile.config.MatrixMobileData
import matrix.mobile.utils.CommonUtils
import matrix.mobile.utils.WLog
import matrix.mobile.utils.fromJson
import matrix.mobile.utils.getStringFromByte
import org.json.JSONObject

/**
 * React Native TurboModule 구현.
 *
 * Flutter의 MatrixFlutterPlugin.kt에서 MethodChannel 기반 호출을
 * React Native의 @ReactMethod 기반으로 포팅한 모듈.
 *
 * NativeMatrixPlugin.ts (Codegen Spec)와 1:1 대응한다.
 */
@ReactModule(name = MatrixRNModule.NAME)
class MatrixRNModule(
    private val reactContext: ReactApplicationContext
) : ReactContextBaseJavaModule(reactContext) {

    companion object {
        const val NAME = "MatrixPlugin"
        private const val TAG = "MatrixRNModule"
        private val RN_BRIDGE_PLUGIN_CLASS =
            MatrixRNBridgePlugin::class.java.name
        private val RN_BRIDGE_PLUGIN_SERVICES = arrayOf(
            "MatrixFlutterBridgePlugin",
            "MatrixFlutterBridge",
        )
        private val bridgePluginRegistrationLock = Any()
        private var bridgePluginsRegistered = false
    }

    private var listenerCount = 0

    init {
        registerBridgePlugins()
    }

    override fun getName(): String = NAME

    @ReactMethod
    fun getPlatformVersion(promise: Promise) {
        promise.resolve("Android ${Build.VERSION.RELEASE}")
    }

    @ReactMethod
    fun setBuildConfig(configJson: String) {
        try {
            val newData = configJson.fromJson<BuildConfigData>()

            // string resource에서 빌드 시 생성된 데이터 로드 (generateBuildConfigResource)
            val existing = try {
                val resourceId = CommonUtils.getResourceID(
                    reactApplicationContext, "MatrixMobileConfig_BuildConfig", "string"
                )
                if (resourceId != 0) {
                    val buildConfigJson = reactApplicationContext.getString(resourceId).getStringFromByte()
                    buildConfigJson.fromJson<BuildConfigData>()
                } else null
            } catch (e: Exception) {
                WLog.w(TAG, "Failed to read MatrixMobileConfig_BuildConfig: ${e.message}")
                null
            }

            // 병합 (string resource 값 + JS 값, JS 우선)
            if (existing != null && (existing.localResourcesChecksum?.isNotEmpty() == true || existing.wsEngineVersionInfoList?.isNotEmpty() == true)) {
                val mergedLocalResources = linkedMapOf<String, String>().apply {
                    existing.localResourcesChecksum?.let { putAll(it) }
                    newData.localResourcesChecksum?.let { putAll(it) }
                }
                val mergedEngineVersions = linkedMapOf<String, String>().apply {
                    existing.wsEngineVersionInfoList?.let { putAll(it) }
                    newData.wsEngineVersionInfoList?.let { putAll(it) }
                }
                MatrixMobileData.buildConfigMap = BuildConfigData(
                    localResourcesChecksum = mergedLocalResources,
                    wsEngineVersionInfoList = mergedEngineVersions,
                    useFlutter = newData.useFlutter ?: existing.useFlutter,
                    useLocalLicenseVerification = newData.useLocalLicenseVerification
                            ?: existing.useLocalLicenseVerification
                )
            } else {
                MatrixMobileData.buildConfigMap = newData
            }

            // useFlutter = false for RN
            MatrixMobileConfig.useFlutter = MatrixMobileData.buildConfigMap?.useFlutter ?: false

            WLog.i(TAG, "setBuildConfig complete. localResources=${MatrixMobileData.buildConfigMap?.localResourcesChecksum?.size ?: 0}, engineVersions=${MatrixMobileData.buildConfigMap?.wsEngineVersionInfoList?.size ?: 0}")
        } catch (e: Exception) {
            WLog.e(TAG, "setBuildConfig error: ${e.message}", e)
        }
    }

    @ReactMethod
    fun setCommonJsPath(path: String) {
        MatrixMobileData.jsAssetPath = path
    }

    @ReactMethod
    fun setUnifiedConfig(webViewsJson: String) {
        try {
            // native decrypt 가 보유한 pluginPolicy(native-only SoT)를 보존한다.
            // JS/TS 모델은 pluginPolicy 를 직렬화하지 않으므로 incoming 에는 누락돼 있고,
            // 그대로 덮어쓰면 native 가 풀어둔 plugin 등록 정보가 지워진다.
            MatrixMobileData.unifiedConfigJson =
                restoreRNPluginPolicy(webViewsJson, MatrixMobileData.unifiedConfigJson)
        } catch (e: Exception) {
            WLog.e(TAG, "setUnifiedConfig error: ${e.message}", e)
        }
    }

    @ReactMethod
    fun getUnifiedConfig(promise: Promise) {
        try {
            val configJsonString = MatrixMobileData.unifiedConfigJson
            if (configJsonString != null) {
                promise.resolve(configJsonString)
            } else {
                promise.resolve(null)
            }
        } catch (e: Exception) {
            promise.reject("GET_UNIFIED_CONFIG_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun loadEncryptedConfig(promise: Promise) {
        try {
            if (MatrixMobileData.unifiedConfigJson == null) {
                MatrixRNMobileProvider.getInstanceOrNull()?.nativeLoadUnifiedConfig()
            }
            promise.resolve(MatrixMobileData.unifiedConfigJson)
        } catch (e: Exception) {
            promise.reject("LOAD_CONFIG_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun addPlugin(tag: String, service: String, className: String) {
        // RN void TurboModule 시그니처 (NativeMatrixPlugin.ts addPlugin: void) 와 대칭.
        // iOS RN MatrixRNModule.swift addPlugin(_:service:className:) 도 동일 void.
        // Promise/reject 채널 없음 — 부정 케이스는 WLog 로그로 surface 후
        // 첫 callPlugin 호출 시 PluginRegistry 가 미등록 service 면 callback error 전달.
        try {
            val mm = MatrixRNMobileProvider.getInstanceOrNull()
            if (mm == null) {
                // faultAlways — `loggable` / `useFlutter` 게이트 우회.
                // RN 환경에서도 release 빌드 silent-fail 회피.
                WLog.faultAlways(TAG, "addPlugin: MatrixMobile not initialized — service='$service' ignored (call after MatrixRNMobileProvider.getInstance(activity))")
                return
            }
            mm.addPlugin(tag, service, className)
        } catch (e: Exception) {
            WLog.e(TAG, "addPlugin error: ${e.message}", e)
        }
    }

    @ReactMethod
    fun addPluginToAll(service: String, className: String) {
        // Process-level fan-out 등록 — 모든 현재/미래 WebView 에 자동 등록.
        // Provider 슬롯 미초기화 여부 무관 — `MatrixMobile.addPluginToAll` 은
        // companion object 정적 큐에 보관 후 인스턴스 생성 시점/신규 WebView
        // 시점에 fan-out 한다 (큐는 setInstance 와 makeWebView 양쪽에서 drain).
        // void 반환 — 부정 입력 (blank service|className) 은 Native Core 측
        // `WLog.faultAlways` 로 surface (release 빌드 isLoggable 게이트 우회).
        try {
            matrix.mobile.MatrixMobile.addPluginToAll(service, className)
        } catch (e: Exception) {
            WLog.e(TAG, "addPluginToAll error: ${e.message}", e)
        }
    }

    @ReactMethod
    fun removePlugin(tag: String, service: String) {
        try {
            MatrixRNMobileProvider.getInstanceOrNull()?.removePlugin(tag, service)
        } catch (e: Exception) {
            WLog.e(TAG, "removePlugin error: ${e.message}", e)
        }
    }

    @ReactMethod
    fun getRegisteredPlugins(tag: String, promise: Promise) {
        try {
            val plugins = MatrixRNMobileProvider.getInstanceOrNull()
                ?.getRegisteredPlugins(tag) ?: emptyList()
            val result = Arguments.createArray()
            plugins.forEach { result.pushString(it) }
            promise.resolve(result)
        } catch (e: Exception) {
            promise.reject("GET_PLUGINS_ERROR", e.message, e)
        }
    }

    @ReactMethod
    fun addListener(eventName: String) {
        listenerCount++
        if (eventName == "MatrixLog" && listenerCount == 1) {
            WLog.setLogListener(object : WLog.LogListener {
                override fun onLog(message: String) {
                    try {
                        val params = Arguments.createMap().apply {
                            putString("message", message)
                        }
                        reactContext
                            .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                            .emit("MatrixLog", params)
                    } catch (_: Exception) {
                        // JS 컨텍스트 미준비 시 무시
                    }
                }
            })
        }
    }

    @ReactMethod
    fun removeListeners(count: Double) {
        listenerCount = maxOf(0, listenerCount - count.toInt())
        if (listenerCount == 0) {
            WLog.setLogListener(null)
        }
    }

    private fun registerBridgePlugins() {
        var shouldRegister = false
        synchronized(bridgePluginRegistrationLock) {
            if (!bridgePluginsRegistered) {
                bridgePluginsRegistered = true
                shouldRegister = true
            }
        }
        if (!shouldRegister) return

        for (service in RN_BRIDGE_PLUGIN_SERVICES) {
            try {
                matrix.mobile.MatrixMobile.addPluginToAll(
                    service,
                    RN_BRIDGE_PLUGIN_CLASS
                )
            } catch (e: Exception) {
                WLog.w(
                    TAG,
                    "Failed to register RN bridge plugin '${WLog.sanitizeForLog(service)}': ${e.message}"
                )
            }
        }
    }

    override fun invalidate() {
        super.invalidate()
        WLog.setLogListener(null)
        listenerCount = 0
        // Core Provider 슬롯 즉시 정리.
        // Flutter onDetachedFromActivity() 의 MatrixMobileProvider.destroy() 호출과 1:1 대칭.
        // 이를 누락하면 Core 슬롯이 stale Activity-bound 인스턴스를 보유하여
        // 다음 RN 모듈 재생성 시 잘못된 인스턴스를 반환할 위험이 있다.
        MatrixRNMobileProvider.destroy()
    }
}

/**
 * native decrypt 가 보유한 pluginPolicy(native-only SoT)를 incoming config JSON 에 tag 매칭으로 복원한다.
 *
 * RN setUnifiedConfig 는 `{"webViews":[...]}` JSON 문자열을 받아 unifiedConfigJson 을 통째로
 * 덮어쓴다. JS/TS 모델은 native 전용 설정인 pluginPolicy 를 직렬화하지 않으므로, 보존하지 않으면
 * native 가 풀어둔 plugin 등록 정보가 사라진다. Flutter `restorePluginPolicy` 와 동일 알고리즘
 * (tag 매칭 + incoming override 존중 + 값 무해석 보존), 입력이 JSON 문자열인 점만 다르다.
 * 파싱 실패 시 incoming 을 그대로 반환(graceful) + faultAlways 로 surface.
 */
internal fun restoreRNPluginPolicy(incomingJson: String, existingConfigJson: String?): String {
    val existing = existingConfigJson ?: return incomingJson
    val incomingRoot = try {
        JSONObject(incomingJson)
    } catch (e: Exception) {
        WLog.faultAlways(
            WLog.PLUGIN_TAG,
            "restoreRNPluginPolicy: incoming config 파싱 실패 — pluginPolicy 미복원 (${e.message})"
        )
        return incomingJson
    }
    val incomingWebViews = incomingRoot.optJSONArray("webViews") ?: return incomingJson

    val existingWebViews = try {
        JSONObject(existing).optJSONArray("webViews")
    } catch (e: Exception) {
        WLog.faultAlways(
            WLog.PLUGIN_TAG,
            "restoreRNPluginPolicy: 기존 config 파싱 실패 — pluginPolicy 미복원 (${e.message})"
        )
        null
    } ?: return incomingJson

    val policyByTag = HashMap<String, Any>()
    for (i in 0 until existingWebViews.length()) {
        val wv = existingWebViews.optJSONObject(i) ?: continue
        val tag = wv.optString("tag", "")
        if (tag.isEmpty()) continue
        val options = wv.optJSONObject("options") ?: continue
        if (!options.has("pluginPolicy")) continue
        val pp = options.opt("pluginPolicy") ?: continue
        policyByTag[tag] = pp
    }
    if (policyByTag.isEmpty()) return incomingJson

    for (i in 0 until incomingWebViews.length()) {
        val wv = incomingWebViews.optJSONObject(i) ?: continue
        val options = wv.optJSONObject("options") ?: continue
        if (options.has("pluginPolicy")) continue
        val tag = wv.optString("tag", "")
        policyByTag[tag]?.let { options.put("pluginPolicy", it) }
    }
    return incomingRoot.toString()
}
