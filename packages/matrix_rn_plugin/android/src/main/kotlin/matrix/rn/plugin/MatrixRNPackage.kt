package matrix.rn.plugin

import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.uimanager.ViewManager

/**
 * React Native 패키지 등록 진입점.
 *
 * TurboModule(MatrixRNModule)과 Fabric ViewManager(MatrixRNWebViewManager)를 등록한다.
 * RN 0.79 New Architecture 호환 구조이며, BaseReactPackage / TurboReactPackage 대신
 * ReactPackage를 구현하여 Old/New Architecture 모두 지원한다.
 */
class MatrixRNPackage : ReactPackage {

    override fun createNativeModules(
        reactContext: ReactApplicationContext
    ): List<NativeModule> {
        val modules = mutableListOf<NativeModule>(MatrixRNModule(reactContext))
        if (BuildConfig.DEBUG) {
            modules.add(matrix.rn.plugin.debugtools.MatrixRNDebugToolsModule(reactContext))
        }
        return modules
    }

    override fun createViewManagers(
        reactContext: ReactApplicationContext
    ): List<ViewManager<*, *>> {
        return listOf(MatrixRNWebViewManager(reactContext))
    }
}
