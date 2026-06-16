package com.matrixrntemplate

import android.content.pm.ApplicationInfo
import android.os.Bundle
import android.util.Log
import android.view.View
import androidx.activity.enableEdgeToEdge
import com.facebook.react.ReactActivity
import com.facebook.react.ReactActivityDelegate
import com.facebook.react.defaults.DefaultNewArchitectureEntryPoint.fabricEnabled
import com.facebook.react.defaults.DefaultReactActivityDelegate
import matrix.mobile.config.MatrixMobileData
import matrix.mobile.generated.GeneratedConfigKey
import matrix.rn.plugin.MatrixRNMobileProvider

/**
 * RN 템플릿 MainActivity.
 *
 * DebugTools 부트스트랩은 Native Android 템플릿 (matrix_android_template/TemplateActivity) 과
 * 대칭으로, YAML `options.useDebugTools: true` + debuggable 빌드 조건을 만족할 때
 * `MatrixDebugTools` 플로팅 버튼을 자동 활성화한다. Release 빌드에서는
 * `ApplicationInfo.FLAG_DEBUGGABLE` 가 false 이므로 가드에 의해 자동으로 차단된다.
 * (이전 "A 방향 비활성" 설계는 폐기 — YAML 단일 소스 원칙으로 복원.)
 *
 * JS `$h.debugtools.enable()` 경로는 릴리즈 escape hatch 로 여전히 동작한다.
 *
 * 구현 주의사항:
 * - `enableEdgeToEdge()` 가 `super.onCreate()` 앞에 유지되는 이유: 이 Activity 는
 *   `ReactActivity` 를 상속하며 `super.onCreate()` 내부에서 React Native 런타임이
 *   시작되기 전 시스템 UI flag 를 확정해야 초기 프레임부터 edge-to-edge 로 그려진다.
 *   Native `TemplateActivity` 는 `AppCompatActivity` 기반으로 setContentView 가 수동
 *   이므로 `super.onCreate()` 뒤에 호출해도 안전하지만, RN 은 런타임 lifecycle 특성상
 *   순서를 바꿀 수 없음 (기존 설계 유지).
 * - `engineOptionsList?.any { } == true` null-safe 패턴 사용 근거: Provider API
 *   (`getWebViewEngineOptionsFromUnifiedConfig`) 가 예외 시 null 반환. Native
 *   `TemplateActivity` 는 early-return + 에러 다이얼로그로 분기하지만, RN 템플릿은
 *   WebView/화면 생성 책임이 JS/TurboModule 쪽이므로 여기서는 DebugTools 활성화
 *   의사결정만 수행하고 null 은 조용히 스킵 (YAML 미로드 시 DebugTools 가 안 뜨는
 *   것은 정상 동작).
 */
class MainActivity : ReactActivity() {

    override fun getMainComponentName(): String = "MatrixRNTemplate"

    override fun onCreate(savedInstanceState: Bundle?) {
        enableEdgeToEdge()

        MatrixMobileData.configEncryptionKey = GeneratedConfigKey.assembleKey()
        MatrixMobileData.configEncryptionIV = GeneratedConfigKey.iv.copyOf()

        super.onCreate(savedInstanceState)

        val matrixMobile = MatrixRNMobileProvider.getInstance(this)
        matrixMobile.nativeLoadUnifiedConfig()
        val engineOptionsList = matrixMobile.getWebViewEngineOptionsFromUnifiedConfig()

        val rootView = findViewById<View>(android.R.id.content)

        if (isDebuggable() && engineOptionsList?.any { it.useDebugTools } == true) {
            // RN 의 ReactActivity 는 `super.onCreate()` 시점에 contentView 가 아직 window 에
            // attach 되지 않아 Compose 기반 DebugTools overlay 측정이 `Cannot locate windowRecomposer`
            // 로 실패한다. `rootView.post` 로 메시지 큐 다음 틱에 실행하면 attach 완료 후 안전하게
            // 호출된다 (Native `AppCompatActivity` 는 `setContentView` 가 즉시 attach 를 보장하여
            // 지연이 불필요하지만 RN delegate 기반 attach 는 그렇지 않음).
            rootView.post {
                initializeDebugTools()
            }
        }
    }

    private fun initializeDebugTools() {
        val debugTools = matrixDebugToolsInstance() ?: return
        runCatching {
            invokeMatrixDebugToolsInitialize(debugTools)
            debugTools.javaClass.getMethod("show").invoke(debugTools)
        }.onFailure { error ->
            Log.e(TAG, "DebugTools bootstrap failed: ${error.message}", error)
        }
    }

    private fun matrixDebugToolsInstance(): Any? {
        return runCatching {
            Class.forName(DEBUG_TOOLS_CLASS).getField("INSTANCE").get(null)
        }.getOrNull()
    }

    private fun invokeMatrixDebugToolsInitialize(debugTools: Any) {
        val debugToolsClass = debugTools.javaClass
        val configClass = Class.forName(DEBUG_TOOLS_CONFIG_CLASS)
        debugToolsClass.getDeclaredMethod(
            "initialize\$default",
            debugToolsClass,
            android.app.Activity::class.java,
            configClass,
            Integer.TYPE,
            Any::class.java,
        ).invoke(null, debugTools, this, null, 2, null)
    }

    /**
     * 디버깅 가능한 빌드인지 판단. `android:debuggable` manifest 플래그 기반이므로
     * 템플릿 모듈 `BuildConfig` 가 없는 환경(프로덕션 릴리즈)에서도 안전하게 false 반환.
     */
    private fun isDebuggable(): Boolean {
        return (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
    }

    override fun createReactActivityDelegate(): ReactActivityDelegate =
        DefaultReactActivityDelegate(this, mainComponentName, fabricEnabled)

    companion object {
        private const val TAG = "MainActivity"
        private const val DEBUG_TOOLS_CLASS = "matrix.mobile.plugin.debugtools.MatrixDebugTools"
        private const val DEBUG_TOOLS_CONFIG_CLASS = "matrix.mobile.plugin.debugtools.core.DebugToolsConfig"
    }
}
