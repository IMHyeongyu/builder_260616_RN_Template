package matrix.rn.plugin

import androidx.fragment.app.FragmentActivity
import matrix.mobile.MatrixMobile
import matrix.mobile.MatrixMobileCallback
import matrix.mobile.provider.MatrixMobileProvider as CoreProvider

/**
 * MatrixMobile 인스턴스를 RN 측에서 사용하기 위한 facade.
 *
 * Native Core 의 [CoreProvider] 단일 슬롯에 위임하며, RN 측에 필요한
 * Activity-bound 생성과 [MatrixRNCallbackHub] 호스팅만 담당한다.
 *
 * Public API signature 는 호출처 호환을 위해 보존한다 (호출처 8곳 영향 0):
 * `getInstance(activity)`, `getInstanceOrNull()`, `destroy()`,
 * `setListener(tag, listener)`, `removeListener(tag)`.
 */
object MatrixRNMobileProvider {

    private val matrixCallback = MatrixRNCallbackHub()

    fun getInstance(activity: FragmentActivity): MatrixMobile {
        val existing = CoreProvider.getInstanceOrNull()
        if (existing != null) {
            return existing
        }
        // MatrixMobile init 이 CoreProvider.setInstance 를 자동 호출.
        return MatrixMobile(activity, matrixCallback)
    }

    fun getInstanceOrNull(): MatrixMobile? = CoreProvider.getInstanceOrNull()

    /**
     * lifecycle 끝점 (`invalidate()`) 에서 호출.
     *
     * `clearIfMatches` 사용 — duplicate 인스턴스 시나리오 (예: 테스트가 새
     * MatrixMobile 을 만들어 슬롯 갱신 후 RN module invalidate 호출) 에서 두
     * 번째 인스턴스 슬롯을 잘못 지우는 회귀를 방지 (identity-safe, PR #102 R2-M2).
     * Flutter facade `destroy()` 와 1:1 대칭.
     */
    fun destroy() {
        CoreProvider.getInstanceOrNull()?.let { CoreProvider.clearIfMatches(it) }
    }

    fun setListener(tag: String, listener: MatrixMobileCallback) {
        matrixCallback.setListener(tag, listener)
    }

    fun removeListener(tag: String) {
        matrixCallback.removeListener(tag)
    }
}
