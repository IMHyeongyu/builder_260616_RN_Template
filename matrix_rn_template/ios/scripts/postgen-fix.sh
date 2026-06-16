#!/usr/bin/env bash
# postgen-fix.sh — xcodegen 직후 project.pbxproj 후처리
#
# 목적:
# 1. 빌드타임 산출물 (GeneratedConfigKey.swift / MatrixMobileConfig.enc) 의 PBXFileReference
#    를 explicitFileType + includeInIndex=0 으로 마킹.
#    - lastKnownFileType 으로 두면 fresh checkout 시 Xcode Project Navigator 빨강 표시.
#    - includeInIndex=1 이면 부재 파일을 인덱싱 시도 → 자동완성/점프 깨짐.
# 2. 필수 5 항목 검증 후 누락 시 fail-fast.
#    [PBXBuildFile 등록 3건]
#    - GeneratedConfigKey.swift in Sources
#    - MatrixMobileConfig.enc in Resources
#    - PrivacyInfo.xcprivacy in Resources (App Store 제출 필수)
#    [explicitFileType + includeInIndex=0 마킹 2건]
#    - GeneratedConfigKey.swift 마킹
#    - MatrixMobileConfig.enc 마킹
#
# 사용:
#   bash scripts/postgen-fix.sh                         # 기본: ../MatrixRNTemplate.xcodeproj/project.pbxproj
#   bash scripts/postgen-fix.sh /path/to/project.pbxproj
#
# 멱등성: 이미 마킹된 pbxproj 에 재실행해도 sed 매칭 0건 → no-op.

set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEFAULT_PBX="${SCRIPT_DIR}/../MatrixRNTemplate.xcodeproj/project.pbxproj"
PBX_PATH="${1:-$DEFAULT_PBX}"

if [ ! -f "$PBX_PATH" ]; then
    echo "error: project.pbxproj not found at $PBX_PATH" >&2
    exit 1
fi

# BSD/GNU sed 호환 inplace
sed_inplace() {
    if [[ "$OSTYPE" == "darwin"* ]]; then
        sed -i '' "$@"
    else
        sed -i "$@"
    fi
}

# (1) GeneratedConfigKey.swift: lastKnownFileType → explicitFileType + includeInIndex=0
sed_inplace 's|lastKnownFileType = sourcecode\.swift; path = GeneratedConfigKey\.swift|explicitFileType = sourcecode.swift; includeInIndex = 0; path = GeneratedConfigKey.swift|g' "$PBX_PATH"

# (2) MatrixMobileConfig.enc: 타입 미지정 → explicitFileType=file + includeInIndex=0
sed_inplace 's|isa = PBXFileReference; path = MatrixMobileConfig\.enc|isa = PBXFileReference; explicitFileType = file; includeInIndex = 0; path = MatrixMobileConfig.enc|g' "$PBX_PATH"

# --- 검증 (5 항목) ---
# 첫 fail 즉시 종료 대신 모든 결함을 수집한 후 일괄 보고. 사용자가 yaml/sed 결함을
# 한 번의 사이클로 모두 인지할 수 있도록 한다.
errors=()
check() {
    local pattern="$1"
    local message="$2"
    grep -q "$pattern" "$PBX_PATH" || errors+=("$message")
}

# (V1) PBXBuildFile 등록
check 'GeneratedConfigKey\.swift in Sources' \
    "GeneratedConfigKey.swift in Sources 미등록 (project.yml sources 확인)"
check 'MatrixMobileConfig\.enc in Resources' \
    "MatrixMobileConfig.enc in Resources 미등록 (project.yml sources 확인)"
check 'PrivacyInfo\.xcprivacy in Resources' \
    "PrivacyInfo.xcprivacy in Resources 미등록 — project.yml sources 에 PrivacyInfo.xcprivacy 추가 필요 (App Store 제출 차단)"

# (V2) 빌드타임 산출물 마킹
check 'explicitFileType = sourcecode\.swift; includeInIndex = 0; path = GeneratedConfigKey\.swift' \
    "GeneratedConfigKey.swift 마킹 누락 — sed 패턴이 매칭 실패하거나 xcodegen 출력 형식 변경"
check 'explicitFileType = file; includeInIndex = 0; path = MatrixMobileConfig\.enc' \
    "MatrixMobileConfig.enc 마킹 누락 — sed 패턴이 매칭 실패하거나 xcodegen 출력 형식 변경"

if [ ${#errors[@]} -gt 0 ]; then
    echo "error: postgen-fix verification failed (${#errors[@]} 건)" >&2
    echo "  pbxproj: $PBX_PATH" >&2
    for e in "${errors[@]}"; do
        printf '  - %s\n' "$e" >&2
    done
    exit 1
fi

echo "✓ postgen-fix: 5 항목 검증 PASS — $PBX_PATH"
